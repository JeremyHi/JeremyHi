#!/usr/bin/env node
// Deterministic, fail-closed agent PR review policy evaluator.
// Pure Node built-ins, zero dependencies. Never approves anything; it only
// computes a structured decision. The policy must come from the base branch.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";

export const DEFAULT_POLICY_PATH = ".github/agent-review-policy.json";
const TIER_RANK = { T0: 0, T1: 1, T2: 2, T3: 3 };

function globToRegExp(glob) {
  let re = "";
  for (let i = 0; i < glob.length; i++) {
    const c = glob[i];
    if (c === "*") {
      if (glob[i + 1] === "*") {
        // "**/" matches zero or more directories; trailing "**" matches anything.
        if (glob[i + 2] === "/") {
          re += "(?:.*/)?";
          i += 2;
        } else {
          re += ".*";
          i += 1;
        }
      } else {
        re += "[^/]*";
      }
    } else if (c === "?") {
      re += "[^/]";
    } else {
      re += c.replace(/[.+^${}()|[\]\\]/g, "\\$&");
    }
  }
  return new RegExp("^" + re + "$");
}

export function matchesGlob(glob, file) {
  return globToRegExp(glob).test(file);
}

function normalizePath(p) {
  return String(p).trim().replace(/^\.\//, "").replace(/^\/+/, "");
}

export function validatePolicy(policy) {
  const errors = [];
  if (!policy || typeof policy !== "object" || Array.isArray(policy)) return ["policy is not an object"];
  if (policy.mode !== "shadow" && policy.mode !== "enforce") errors.push("mode must be \"shadow\" or \"enforce\"");
  if (!policy.tiers || typeof policy.tiers !== "object") errors.push("tiers missing");
  else {
    for (const tier of ["T0", "T1", "T2", "T3"]) {
      const t = policy.tiers[tier];
      if (!t || !Array.isArray(t.rules)) { errors.push(`tiers.${tier}.rules missing`); continue; }
      for (const r of t.rules) {
        if (!r || typeof r.pattern !== "string" || !r.pattern) errors.push(`tiers.${tier} has a rule without a pattern`);
      }
    }
  }
  const checks = policy.required_checks?.pull_request;
  if (!Array.isArray(checks) || checks.length === 0 || checks.some((c) => typeof c !== "string")) {
    errors.push("required_checks.pull_request must be a non-empty string array");
  }
  const lim = policy.limits;
  if (!lim || !Number.isFinite(lim.max_lines_changed) || !Number.isFinite(lim.max_files_changed)) {
    errors.push("limits.max_lines_changed and limits.max_files_changed must be numbers");
  }
  if (!Array.isArray(policy.auto_approve_eligible_tiers)) errors.push("auto_approve_eligible_tiers missing");
  if (policy.load_policy_from !== "base_branch") errors.push("load_policy_from must be \"base_branch\"");
  return errors;
}

function git(args, cwd) {
  return execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], maxBuffer: 64 * 1024 * 1024 });
}

export function loadPolicy({ policyFile, baseRef, policyPath = DEFAULT_POLICY_PATH, cwd = process.cwd(), fallback = false }) {
  if (policyFile) {
    try {
      const text = fs.readFileSync(path.resolve(cwd, policyFile), "utf8");
      return { policy: JSON.parse(text), source: `file:${policyFile}`, fromBase: false, fallback, error: null };
    } catch (e) {
      return { policy: null, source: `file:${policyFile}`, fromBase: false, fallback, error: `cannot read policy file: ${e.message}` };
    }
  }
  if (baseRef) {
    if (!/^[A-Za-z0-9._\/-]+$/.test(baseRef) || baseRef.startsWith("-")) {
      return { policy: null, source: `base-ref:${baseRef}`, fromBase: true, fallback: false, error: "invalid base ref" };
    }
    try {
      const text = git(["show", `${baseRef}:${policyPath}`], cwd);
      return { policy: JSON.parse(text), source: `base-ref:${baseRef}:${policyPath}`, fromBase: true, fallback: false, error: null };
    } catch (e) {
      const msg = String(e.stderr || e.message).trim().split("\n")[0];
      return { policy: null, source: `base-ref:${baseRef}:${policyPath}`, fromBase: true, fallback: false, error: `cannot load policy from base ref: ${msg}` };
    }
  }
  return { policy: null, source: "none", fromBase: false, fallback: false, error: "no policy source given (use --base-ref or --policy-file)" };
}

export function changedFilesFromGit(baseRef, cwd = process.cwd()) {
  // --no-renames lists both sides of a rename, so moving a protected file is seen.
  const out = git(["diff", "--name-only", "--no-renames", "-z", `${baseRef}...HEAD`], cwd);
  return out.split("\0").map(normalizePath).filter(Boolean);
}

export function linesChangedFromGit(baseRef, cwd = process.cwd()) {
  const out = git(["diff", "--numstat", "--no-renames", "-z", `${baseRef}...HEAD`], cwd);
  let total = 0;
  for (const rec of out.split("\0")) {
    if (!rec) continue;
    const [add, del] = rec.split("\t");
    // Binary files report "-"; count them as one line each but never fail on them.
    total += add === "-" ? 1 : Number(add) || 0;
    total += del === "-" ? 0 : Number(del) || 0;
  }
  return total;
}

function normalizeChecks(input) {
  if (input == null) return null;
  let list = input;
  if (!Array.isArray(list) && typeof list === "object") {
    if (Array.isArray(list.check_runs)) list = list.check_runs;
    else list = Object.entries(list).map(([name, v]) => (typeof v === "string" ? { name, conclusion: v } : { name, ...v }));
  }
  if (!Array.isArray(list)) return null;
  const map = new Map();
  for (const c of list) {
    if (!c || typeof c.name !== "string") continue;
    const prev = map.get(c.name);
    const entry = { status: c.status ?? "completed", conclusion: c.conclusion ?? null };
    // Keep the worst result if a check name appears more than once.
    if (!prev || (prev.conclusion === "success" && entry.conclusion !== "success")) map.set(c.name, entry);
  }
  return map;
}

function parseBool(v, dflt) {
  if (v === undefined) return dflt;
  if (typeof v === "boolean") return v;
  const s = String(v).toLowerCase();
  if (["true", "1", "yes"].includes(s)) return true;
  if (["false", "0", "no"].includes(s)) return false;
  return dflt;
}

// Specificity = number of literal (non-wildcard) characters, so
// "scripts/test-*.mjs" beats the broader "scripts/**".
function specificity(pattern) {
  return pattern.replace(/[*?]/g, "").length;
}

export function classifyFile(policy, file) {
  const matched = [];
  for (const tier of ["T0", "T1", "T2", "T3"]) {
    for (const rule of policy.tiers[tier].rules) {
      if (matchesGlob(rule.pattern, file)) {
        matched.push({ file, tier, rule: rule.id ?? rule.pattern, pattern: rule.pattern });
      }
    }
  }
  if (matched.length === 0) return { tier: null, matched };
  // Any T3 match wins outright. Otherwise the most specific rule decides, and
  // equally specific rules resolve to the higher tier.
  if (matched.some((m) => m.tier === "T3")) return { tier: "T3", matched };
  let best = matched[0];
  for (const m of matched.slice(1)) {
    const s = specificity(m.pattern);
    const bs = specificity(best.pattern);
    if (s > bs || (s === bs && TIER_RANK[m.tier] > TIER_RANK[best.tier])) best = m;
  }
  return { tier: best.tier, matched };
}

export function evaluate(input) {
  const reasons = [];
  const add = (code, detail) => reasons.push(detail ? { code, detail } : { code });
  const loaded = input.loaded;
  const result = {
    tier: null,
    mode: "shadow",
    would_auto_approve: false,
    requires_human: true,
    escalation_reasons: reasons,
    matched_rules: [],
    policy_source: loaded?.source ?? "none",
    files: [],
  };

  if (!loaded || loaded.error || !loaded.policy) {
    add("policy_missing_or_invalid", loaded?.error ?? "policy unavailable");
    return result;
  }
  const policy = loaded.policy;
  const errs = validatePolicy(policy);
  if (errs.length) {
    add("policy_missing_or_invalid", errs.join("; "));
    return result;
  }
  result.mode = policy.mode;
  if (!loaded.fromBase) {
    add(
      "policy_not_loaded_from_base_branch",
      loaded.fallback
        ? "bootstrap fallback: policy is not yet on the base branch; observation only"
        : "policy was read from a local file, not the base branch",
    );
  }

  const files = [...new Set((input.files ?? []).map(normalizePath).filter(Boolean))];
  result.files = files;
  if (files.length === 0) add("no_changed_files", "no changed files were provided or detected");

  let tier = "T0";
  const raise = (t) => { if (TIER_RANK[t] > TIER_RANK[tier]) tier = t; };
  for (const file of files) {
    const { tier: t, matched } = classifyFile(policy, file);
    if (!t) {
      const def = policy.unmapped?.default_tier ?? "T2";
      raise(TIER_RANK[def] >= TIER_RANK.T2 ? def : "T2");
      result.matched_rules.push({ file, tier: def, rule: "unmapped", pattern: null });
      add("unmapped_path", file);
    } else {
      raise(t);
      result.matched_rules.push(...matched);
      if (t === "T3") add("protected_path_t3", file);
    }
  }
  if (files.length === 0) tier = null;
  result.tier = tier;

  if (tier && !policy.auto_approve_eligible_tiers.includes(tier)) {
    add("tier_requires_human", tier);
  }

  // CI gates: every required check must be present and successful.
  const checks = normalizeChecks(input.checks);
  for (const name of policy.required_checks.pull_request) {
    if (!checks) { add("required_check_missing", `${name} (no check results supplied)`); continue; }
    const c = checks.get(name);
    if (!c) { add("required_check_missing", name); continue; }
    if (c.conclusion === "skipped" || c.status === "skipped") add("required_check_skipped", name);
    else if (c.conclusion === "failure" || c.conclusion === "timed_out" || c.conclusion === "cancelled" || c.conclusion === "action_required") add("required_check_failed", `${name}: ${c.conclusion}`);
    else if (c.status !== "completed" || c.conclusion !== "success") add("required_check_not_successful", `${name}: ${c.status}/${c.conclusion}`);
  }

  // Diff size.
  const lines = input.linesChanged;
  if (lines == null || !Number.isFinite(lines)) add("diff_size_unknown", "lines changed not supplied or not computable");
  else {
    if (lines > policy.limits.max_lines_changed) add("oversized_diff", `${lines} lines > ${policy.limits.max_lines_changed}`);
    if (files.length > policy.limits.max_files_changed) add("oversized_diff", `${files.length} files > ${policy.limits.max_files_changed}`);
  }

  if (input.isFork === true) add("fork_pr", "pull request comes from a fork");
  if (input.authorTrusted === false) add("untrusted_author", "author is not trusted");
  if (input.staleApproval === true) add("stale_approval_new_commits", "new commits landed after approval");
  if (input.suspectedPromptInjection === true) add("suspected_prompt_injection", "flag passed by caller");

  const rv = input.reviewer;
  if (rv != null) {
    if (typeof rv !== "object" || Array.isArray(rv)) add("reviewer_incomplete", "reviewer output is not an object");
    else {
      const blocking = policy.reviewer?.blocking_severities ?? ["blocking", "high", "critical"];
      for (const f of Array.isArray(rv.findings) ? rv.findings : []) {
        const sev = String(f?.severity ?? "").toLowerCase();
        if (f?.blocking === true || blocking.includes(sev)) add("reviewer_blocking_finding", f?.title ?? f?.message ?? sev);
      }
      const min = policy.reviewer?.min_confidence ?? 0.8;
      if (rv.confidence !== undefined) {
        const c = rv.confidence;
        if (typeof c === "number" ? c < min : ["low"].includes(String(c).toLowerCase())) add("reviewer_low_confidence", String(c));
      }
      if (rv.complete === false || rv.status === "incomplete" || rv.error) add("reviewer_incomplete", "reviewer did not finish");
      if (rv.disagreement === true) add("reviewer_disagreement", "reviewers disagree");
      if (rv.suspected_prompt_injection === true || rv.prompt_injection === true) add("suspected_prompt_injection", "reviewer flagged prompt injection");
    }
  }

  const clean = reasons.length === 0;
  result.would_auto_approve = clean;
  result.requires_human = !clean;
  // Shadow mode never approves; would_auto_approve is the hypothetical decision.
  result.shadow_action = "observe_only";
  return result;
}

export function parseArgs(argv) {
  const opts = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith("--")) throw new Error(`unexpected argument: ${a}`);
    let key = a.slice(2);
    let val;
    const eq = key.indexOf("=");
    if (eq !== -1) { val = key.slice(eq + 1); key = key.slice(0, eq); }
    const booleans = new Set(["is-fork", "stale-approval", "suspected-prompt-injection", "policy-fallback", "help"]);
    if (val === undefined) {
      if (booleans.has(key)) val = "true";
      else {
        val = argv[i + 1];
        if (val === undefined) throw new Error(`--${key} needs a value`);
        i++;
      }
    }
    opts[key] = val;
  }
  return opts;
}

function readJsonArg(v, cwd) {
  if (v === undefined) return undefined;
  const text = v.startsWith("@") ? fs.readFileSync(path.resolve(cwd, v.slice(1)), "utf8") : v;
  return JSON.parse(text);
}

export function runCli(argv, cwd = process.cwd()) {
  const o = parseArgs(argv);
  if (o.help) {
    return { help: true };
  }
  const loaded = loadPolicy({
    policyFile: o["policy-file"],
    baseRef: o["base-ref"],
    policyPath: o["policy-path"] ?? DEFAULT_POLICY_PATH,
    cwd,
    fallback: parseBool(o["policy-fallback"], false),
  });
  let files = [];
  let lines = o["lines-changed"] !== undefined ? Number(o["lines-changed"]) : null;
  let inputError = null;
  try {
    if (o.files !== undefined) files = o.files.split(",").map(normalizePath).filter(Boolean);
    else if (o["base-ref"] || o["diff-base"]) {
      const base = o["diff-base"] ?? o["base-ref"];
      files = changedFilesFromGit(base, cwd);
      if (lines == null) lines = linesChangedFromGit(base, cwd);
    }
  } catch (e) {
    inputError = String(e.stderr || e.message).trim().split("\n")[0];
  }
  let checks;
  let reviewer;
  try {
    checks = readJsonArg(o["checks-json"], cwd);
    reviewer = readJsonArg(o["reviewer-json"], cwd);
  } catch (e) {
    inputError = `invalid JSON input: ${e.message}`;
  }
  if (inputError) {
    return {
      tier: null, mode: "shadow", would_auto_approve: false, requires_human: true,
      escalation_reasons: [{ code: "input_error", detail: inputError }],
      matched_rules: [], policy_source: loaded.source, files: [], shadow_action: "observe_only",
    };
  }
  return evaluate({
    loaded,
    files,
    linesChanged: lines,
    isFork: parseBool(o["is-fork"], false),
    authorTrusted: o["author-trusted"] === undefined ? undefined : parseBool(o["author-trusted"], true),
    staleApproval: parseBool(o["stale-approval"], false),
    suspectedPromptInjection: parseBool(o["suspected-prompt-injection"], false),
    checks,
    reviewer,
  });
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
if (isMain) {
  try {
    const out = runCli(process.argv.slice(2));
    if (out.help) {
      console.log("Usage: node scripts/agent-review/evaluate-policy.mjs (--base-ref <ref> | --policy-file <path> [--policy-fallback]) [--files a,b,c] [--diff-base <ref>] [--lines-changed N] [--is-fork[=bool]] [--author-trusted[=bool]] [--checks-json <json|@file>] [--reviewer-json <json|@file>] [--stale-approval] [--suspected-prompt-injection]");
    } else {
      console.log(JSON.stringify(out, null, 2));
    }
  } catch (e) {
    console.log(JSON.stringify({ tier: null, mode: "shadow", would_auto_approve: false, requires_human: true, escalation_reasons: [{ code: "input_error", detail: e.message }], matched_rules: [], policy_source: "none" }, null, 2));
  }
  // Always exit 0: this evaluator observes. Callers read requires_human from the JSON.
  process.exitCode = 0;
}
