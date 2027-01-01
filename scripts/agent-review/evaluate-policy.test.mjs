import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { evaluate, loadPolicy, matchesGlob } from "./evaluate-policy.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const policyPath = path.resolve(here, "../../.github/agent-review-policy.json");
const script = path.resolve(here, "evaluate-policy.mjs");
const policy = JSON.parse(fs.readFileSync(policyPath, "utf8"));

const greenChecks = policy.required_checks.pull_request.map((name) => ({ name, status: "completed", conclusion: "success" }));

function base(overrides = {}) {
  return {
    loaded: { policy, source: "base-ref:origin/main:.github/agent-review-policy.json", fromBase: true, fallback: false, error: null },
    files: ["docs/benchmark.md"],
    linesChanged: 12,
    isFork: false,
    authorTrusted: true,
    checks: greenChecks,
    reviewer: { findings: [], confidence: 0.95, complete: true },
    ...overrides,
  };
}
const codes = (d) => d.escalation_reasons.map((r) => r.code);

test("policy is shadow mode, loaded from base branch, and names the real Validate site PR jobs", () => {
  assert.equal(policy.mode, "shadow");
  assert.equal(policy.base_branch, "main");
  assert.equal(policy.load_policy_from, "base_branch");
  assert.deepEqual(policy.required_checks.pull_request, [
    "build", "test-pages", "test-motion",
    "test-river (rise)", "test-river (landing)", "test-river (return)", "test-river (rail)",
    "test-river (history)", "test-river (resilience)", "test-river (roam)", "test-river (home)",
    "test-work-motion", "test-mobile", "test-touch", "test-touch-day", "build-and-preview",
  ]);
});

test("T0 docs-only clean PR would auto-approve", () => {
  const d = evaluate(base({ files: ["README.md", "docs/deployment.md", "docs/skyline-review/realism/README.md"] }));
  assert.equal(d.tier, "T0");
  assert.equal(d.mode, "shadow");
  assert.equal(d.would_auto_approve, true);
  assert.equal(d.requires_human, false);
  assert.deepEqual(d.escalation_reasons, []);
  assert.equal(d.policy_source, "base-ref:origin/main:.github/agent-review-policy.json");
});

test("T1 test-only clean PR would auto-approve", () => {
  const d = evaluate(base({ files: ["scripts/test-site.mjs", "scripts/scenes/test-pier.mjs"] }));
  assert.equal(d.tier, "T1");
  assert.equal(d.would_auto_approve, true);
});

test("T2 frontend/Three.js PR requires a human", () => {
  const d = evaluate(base({ files: ["src/river.ts", "assets/css/style.css", "DESIGN.md"] }));
  assert.equal(d.tier, "T2");
  assert.equal(d.requires_human, true);
  assert.equal(d.would_auto_approve, false);
  assert.ok(codes(d).includes("tier_requires_human"));
});

test("test file plus site code takes the higher tier", () => {
  const d = evaluate(base({ files: ["scripts/test-site.mjs", "src/pier.ts"] }));
  assert.equal(d.tier, "T2");
  assert.equal(d.requires_human, true);
});

for (const file of [
  ".github/workflows/ci.yml",
  ".github/workflows/agent-policy-shadow.yml",
  ".github/agent-review-policy.json",
  ".github/actions/setup-browser-job/action.yml",
  "deploy/Caddyfile",
  "deploy/publish.py",
  "_generator/src/main.rs",
  "_generator/Cargo.lock",
  "package.json",
  "package-lock.json",
  "AGENTS.md",
  "CLAUDE.md",
  "vite.config.js",
  "scripts/agent-review/evaluate-policy.mjs",
]) {
  test(`T3 or protected change ${file} always requires a human`, () => {
    const d = evaluate(base({ files: ["README.md", file] }));
    assert.equal(d.requires_human, true);
    assert.equal(d.would_auto_approve, false);
    assert.equal(d.tier, "T3");
    assert.ok(codes(d).includes("protected_path_t3"));
  });
}

test("skipped required CI check fails closed", () => {
  const checks = greenChecks.map((c) => (c.name === "test-river (home)" ? { ...c, conclusion: "skipped" } : c));
  const d = evaluate(base({ checks }));
  assert.equal(d.would_auto_approve, false);
  assert.ok(d.escalation_reasons.some((r) => r.code === "required_check_skipped" && r.detail === "test-river (home)"));
});

test("missing required CI check fails closed", () => {
  const d = evaluate(base({ checks: greenChecks.filter((c) => c.name !== "build-and-preview") }));
  assert.equal(d.requires_human, true);
  assert.ok(d.escalation_reasons.some((r) => r.code === "required_check_missing" && r.detail === "build-and-preview"));
});

test("no check results at all fails closed", () => {
  const d = evaluate(base({ checks: undefined }));
  assert.equal(d.would_auto_approve, false);
  assert.equal(codes(d).filter((c) => c === "required_check_missing").length, greenChecks.length);
});

test("failed required CI check fails closed", () => {
  const checks = greenChecks.map((c) => (c.name === "build" ? { ...c, conclusion: "failure" } : c));
  const d = evaluate(base({ checks }));
  assert.ok(codes(d).includes("required_check_failed"));
});

test("checks given as a name-to-conclusion map are accepted", () => {
  const map = Object.fromEntries(greenChecks.map((c) => [c.name, "success"]));
  assert.equal(evaluate(base({ checks: map })).would_auto_approve, true);
  assert.equal(evaluate(base({ checks: { check_runs: greenChecks } })).would_auto_approve, true);
});

test("oversized diff escalates", () => {
  const d = evaluate(base({ linesChanged: policy.limits.max_lines_changed + 1 }));
  assert.ok(codes(d).includes("oversized_diff"));
  assert.equal(d.requires_human, true);
});

test("unknown diff size escalates", () => {
  const d = evaluate(base({ linesChanged: null }));
  assert.ok(codes(d).includes("diff_size_unknown"));
});

test("fork PR escalates", () => {
  const d = evaluate(base({ isFork: true }));
  assert.ok(codes(d).includes("fork_pr"));
  assert.equal(d.would_auto_approve, false);
});

test("untrusted author escalates", () => {
  assert.ok(codes(evaluate(base({ authorTrusted: false }))).includes("untrusted_author"));
});

test("reviewer blocking finding escalates", () => {
  const d = evaluate(base({ reviewer: { findings: [{ severity: "blocking", title: "broken nav" }], confidence: 0.9 } }));
  assert.ok(codes(d).includes("reviewer_blocking_finding"));
});

test("reviewer low confidence escalates", () => {
  assert.ok(codes(evaluate(base({ reviewer: { findings: [], confidence: 0.4 } }))).includes("reviewer_low_confidence"));
  assert.ok(codes(evaluate(base({ reviewer: { findings: [], confidence: "low" } }))).includes("reviewer_low_confidence"));
});

test("prompt-injection flag escalates", () => {
  assert.ok(codes(evaluate(base({ reviewer: { findings: [], confidence: 0.9, suspected_prompt_injection: true } }))).includes("suspected_prompt_injection"));
  assert.ok(codes(evaluate(base({ suspectedPromptInjection: true }))).includes("suspected_prompt_injection"));
});

test("reviewer disagreement and incomplete review escalate", () => {
  assert.ok(codes(evaluate(base({ reviewer: { findings: [], confidence: 0.9, disagreement: true } }))).includes("reviewer_disagreement"));
  assert.ok(codes(evaluate(base({ reviewer: { findings: [], confidence: 0.9, complete: false } }))).includes("reviewer_incomplete"));
});

test("unmapped path defaults to at least T2 and escalates", () => {
  const d = evaluate(base({ files: ["some-new-dir/thing.xyz"] }));
  assert.ok(["T2", "T3"].includes(d.tier));
  assert.ok(codes(d).includes("unmapped_path"));
  assert.equal(d.would_auto_approve, false);
});

test("policy read from a local file instead of the base branch escalates", () => {
  const loaded = loadPolicy({ policyFile: policyPath });
  const d = evaluate(base({ loaded }));
  assert.ok(codes(d).includes("policy_not_loaded_from_base_branch"));
  assert.equal(d.requires_human, true);
});

test("missing policy fails closed", () => {
  const loaded = loadPolicy({ policyFile: path.join(os.tmpdir(), "does-not-exist-policy.json") });
  const d = evaluate(base({ loaded }));
  assert.equal(d.would_auto_approve, false);
  assert.equal(d.requires_human, true);
  assert.ok(codes(d).includes("policy_missing_or_invalid"));
});

test("invalid policy fails closed", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "policy-"));
  const bad = path.join(dir, "bad.json");
  fs.writeFileSync(bad, "{ not json");
  const d1 = evaluate(base({ loaded: loadPolicy({ policyFile: bad }) }));
  assert.ok(codes(d1).includes("policy_missing_or_invalid"));
  const incomplete = path.join(dir, "incomplete.json");
  fs.writeFileSync(incomplete, JSON.stringify({ mode: "shadow", tiers: {} }));
  const d2 = evaluate(base({ loaded: { ...loadPolicy({ policyFile: incomplete }), fromBase: true } }));
  assert.ok(codes(d2).includes("policy_missing_or_invalid"));
  assert.equal(d2.would_auto_approve, false);
});

test("base ref without the policy on it fails closed", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "repo-"));
  execFileSync("git", ["init", "-q", "-b", "main"], { cwd: dir });
  execFileSync("git", ["-c", "user.email=t@example.com", "-c", "user.name=t", "commit", "-q", "--allow-empty", "-m", "init"], { cwd: dir });
  const loaded = loadPolicy({ baseRef: "main", cwd: dir });
  assert.ok(loaded.error);
  const d = evaluate(base({ loaded }));
  assert.ok(codes(d).includes("policy_missing_or_invalid"));
});

test("CLI dry-run of a docs-only PR prints the decision JSON", () => {
  const checks = JSON.stringify(greenChecks);
  const out = execFileSync("node", [script, "--policy-file", policyPath, "--files", "docs/benchmark.md", "--lines-changed", "10", "--checks-json", checks, "--author-trusted", "true"], { encoding: "utf8" });
  const d = JSON.parse(out);
  assert.equal(d.tier, "T0");
  // Local file is not the base branch, so even a docs PR is escalated.
  assert.equal(d.would_auto_approve, false);
  assert.ok(codes(d).includes("policy_not_loaded_from_base_branch"));
});

test("glob matching stays within path segments", () => {
  assert.equal(matchesGlob("*.html", "work.html"), true);
  assert.equal(matchesGlob("*.html", "docs/skyline-review/index.html"), false);
  assert.equal(matchesGlob("docs/**/*.md", "docs/a.md"), true);
});
