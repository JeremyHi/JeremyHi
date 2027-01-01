# Agent PR review policy (shadow-mode starter)

This starter kit adds a deterministic, observe-only policy check for pull requests on [JeremyHi/JeremyHi](https://github.com/JeremyHi/JeremyHi). It decides which risk tier a PR falls into and whether it *would* be eligible for agent auto-approval. It never approves, comments on, or blocks a PR.

## Repository facts this kit is built on

Checked read-only against the default branch on December 31, 2026 (commit `78c879a`).

- The default branch is **`main`**. There is no `master` branch; PR #74 (`migration/main-only`) made `main` the CI, deployment, and agent baseline. Pull requests target `main`.
- There is no `rust/` directory. The Rust static generator lives in **`_generator/`** (`Cargo.toml`, `Cargo.lock`, `src/main.rs`), so `_generator/**` is treated as the high-risk generator path. `rust/**` is also mapped in case that directory is added later.
- Site source is `src/*.ts` (Three.js scenes), `assets/css/style.css`, committed bundles in `assets/js/dist/`, scene assets in `assets/scenes/`, templates in `_layouts/` and `_includes/`, `_data/projects.yml`, and root `*.html` pages. `DESIGN.md` holds the design rules.
- Production deploy lives in `deploy/` (Caddyfile, `publish.py`, traffic service) and runs from `.github/workflows/ci.yml` after merge to `main`.
- Node version is pinned in `.node-version` (22.12.0). `package.json` has no YAML parser, so the policy is JSON.

## Files

| Path | Purpose |
| --- | --- |
| `.github/agent-review-policy.json` | Tier rules, required PR checks, diff limits, escalation triggers. |
| `scripts/agent-review/evaluate-policy.mjs` | Deterministic evaluator. Node built-ins only. |
| `scripts/agent-review/evaluate-policy.test.mjs` | `node:test` suite. |
| `.github/workflows/agent-policy-shadow.yml` | Observe-only workflow on `pull_request`. |
| `docs/agent-pr-pipeline.md` | This guide. |

## Risk tiers

The highest applicable tier wins across files. Within one file, any T3 match wins; otherwise the most specific matching rule decides (so `scripts/test-*.mjs` is T1 even though `scripts/**` is T2).

| Tier | Paths | Who can approve |
| --- | --- | --- |
| T0 Trivial | `docs/**/*.md`, `docs/*LICENSE.txt`, `README.md`, `LICENSE`, `CONTACT-AND-OG-PLAN.md`, `og-mockups/*.md` | Approver App alone, only after shadow mode graduates |
| T1 Low risk | `scripts/test-*.mjs`, `scripts/scenes/test-*.mjs`, `scripts/benchmark/**` | Approver App alone, only after graduation, and only if no assertion or guard was weakened |
| T2 Normal site code | `src/**`, `assets/**`, root `*.html`, `_layouts/**`, `_includes/**`, `_data/**`, `_metadata/**`, `DESIGN.md`, other `scripts/**` except `scripts/agent-review/**`, docs review images and HTML | Approver App plus one human, or human-only until calibrated |
| T3 High risk | `.github/**` (workflows, actions, this policy), `deploy/**`, `_generator/**`, `rust/**`, `package.json`, `package-lock.json`, `Cargo.toml`/`Cargo.lock`, `.node-version`, `tsconfig.json`, `vite.config.js`, `_config.yml`, `AGENTS.md`, `CLAUDE.md`, `scripts/agent-review/**` (the evaluator itself), agent config dirs, `CODEOWNERS` | Human always |

A path that matches no rule is treated as at least T2 and escalated (`unmapped_path`).

## Required CI checks

From `.github/workflows/ci.yml` (workflow name **Validate site**), the check-run names on pull requests are:

`build`, `test-pages`, `test-motion`, `test-river (rise)`, `test-river (landing)`, `test-river (return)`, `test-river (rail)`, `test-river (history)`, `test-river (resilience)`, `test-river (roam)`, `test-river (home)`, `test-work-motion`, `test-mobile`, `test-touch`, `test-touch-day`, `build-and-preview`.

`build-and-preview` fails unless every validation job succeeded, so it is the natural single gate, but the policy lists every job so a skipped shard is visible. `deploy` and `verify-production` run only on pushes to `main`, so they are not PR gates.

Classic branch protection on `main` reported `protected: false` with no required status checks when this was written. If you rely on GitHub to block merges, configure the ruleset below; the policy itself does not enforce anything while in shadow mode.

Every required check must be present with conclusion `success`. Failed, skipped, missing, cancelled, or still-running checks escalate.

## Run it locally

```bash
node --test scripts/agent-review/evaluate-policy.test.mjs

# Compare the current branch with main, loading the policy from main.
git fetch origin main
node scripts/agent-review/evaluate-policy.mjs --base-ref origin/main \
  --checks-json '[{"name":"build","conclusion":"success"}, ...]'

# Or describe a hypothetical PR explicitly.
node scripts/agent-review/evaluate-policy.mjs --base-ref origin/main \
  --files docs/benchmark.md,README.md --lines-changed 12 \
  --checks-json @checks.json --reviewer-json @review.json
```

Options:

- `--base-ref <ref>`: load `.github/agent-review-policy.json` with `git show <ref>:<path>`, and, unless `--files` is given, compute changed files and lines from `git diff <ref>...HEAD`.
- `--policy-file <path>`: read a local policy file. The decision records `policy_not_loaded_from_base_branch` and requires a human, because a local or PR-head copy could have been edited by the change under review.
- `--policy-fallback`: marks a `--policy-file` read as the bootstrap fallback used only while the policy is not yet on `main`.
- `--files a,b,c`, `--diff-base <ref>`, `--lines-changed N`.
- `--is-fork`, `--author-trusted true|false`, `--stale-approval`, `--suspected-prompt-injection`.
- `--checks-json`: inline JSON or `@file`. Accepts an array of check runs, a GitHub `{ "check_runs": [...] }` response, or a `{ "name": "success" }` map.
- `--reviewer-json`: inline JSON or `@file`, for example `{ "findings": [{ "severity": "blocking", "title": "..." }], "confidence": 0.9, "complete": true, "suspected_prompt_injection": false }`.

Output fields: `tier`, `mode`, `would_auto_approve`, `requires_human`, `escalation_reasons`, `matched_rules`, `policy_source`, plus `files` and `shadow_action`. The process exits 0 even when it escalates, so the shadow workflow cannot fail a PR; read `requires_human`.

`would_auto_approve: true` only means the policy would allow it once shadow mode graduates. In `shadow` mode nothing is approved.

## Hard escalation triggers

Any of these forces `requires_human: true`:

- Policy missing, unreadable, or invalid, or not loaded from the base branch.
- Any required check failed, missing, skipped, or not successful.
- Any T3 path touched, including workflows, the policy file, deploy, the generator, lockfiles, and agent instructions.
- Any unmapped path.
- More than 400 changed lines or more than 25 files, or an unknown diff size.
- Fork PR or untrusted author.
- Reviewer blocking finding, confidence below 0.8, incomplete review, or reviewer disagreement.
- Suspected prompt injection.
- New commits after an approval (`--stale-approval`).
- Tier T2, which always needs a human.

## Shadow workflow

`.github/workflows/agent-policy-shadow.yml`:

- Triggers on `pull_request` targeting `main`. It never uses `pull_request_target`.
- `permissions: contents: read`.
- Fetches `main` and loads the policy from `origin/main`.
- **Bootstrap fallback:** on the first PR that introduces this kit, the policy is not on `main` yet. The workflow then reads the PR copy, passes `--policy-fallback`, and the decision is forced to require a human. After the kit is merged, every run loads the base-branch policy.
- Detects forks by comparing head and base repositories, and treats `OWNER`, `MEMBER`, and `COLLABORATOR` author associations as trusted.
- Writes the JSON decision to the job summary.

The shadow job has `contents: read` only and starts alongside Validate site, so it normally has no CI results and reports `required_check_missing`. That is intentional fail-closed behavior. The hosted reviewer service described below runs after CI finishes and passes the real check results with `--checks-json`. Do not add this workflow as a required check.

## Two GitHub Apps

GitHub does not let a pull request's author approve it, so one bot cannot both open and approve agent PRs.

1. **Author App.** Opens agent PRs and pushes fixes. Permissions: contents read/write, pull requests read/write. No ability to approve in a way that counts, and no bypass.
2. **Approver App.** Runs the independent review service. Permissions: contents read, checks read, pull requests read/write (to submit reviews), commit statuses write (to publish `agent-policy/decision`). It never pushes code.

Keep the reviewer separate from the agent that wrote the code, and keep the approval decision in deterministic code that reads the reviewer's structured findings.

## Ruleset for `main`

In Settings → Rules → Rulesets, target `main`:

- Require a pull request before merging.
- Dismiss stale pull request approvals when new commits are pushed.
- Require status checks to pass: `build-and-preview` (or every Validate site job). Later, when leaving shadow mode, add `agent-policy/decision` and set its expected source to the **Approver App**, so no other workflow or token can publish a passing result.
- Block force pushes and deletion.
- Bypass list: empty for both agent apps. Only a human owner, if anyone.
- Optional merge queue. If enabled, make sure required workflows also run on the `merge_group` event, so the combined result of queued PRs is tested. `ci.yml` currently triggers on `pull_request` and pushes to `main` only, so it would need a `merge_group` trigger before a merge queue is turned on.

GitHub Apps cannot be listed in `CODEOWNERS`. Use `CODEOWNERS` plus required human review for T3 paths: workflows, policy, `deploy/`, `_generator/`, dependency manifests, and agent instructions. Until a ruleset requires reviews, tier decisions are advisory.

## Reviewer sandbox

Treat every byte of a PR (title, body, diff, comments, commit messages) as untrusted input.

- Fresh, ephemeral environment per review; destroy it afterwards.
- Read-only checkout of the PR head. No write token.
- Zero secrets in the sandbox. The Approver App key stays in the decision service, outside the sandbox.
- Egress denied by default, with an allowlist only if a tool truly needs it.
- The model returns structured findings only. It cannot call approve, merge, or comment APIs.
- Spend and time caps per review, plus a kill switch that returns the pipeline to shadow mode.
- Flag instructions inside the PR that try to steer the reviewer, and escalate them as suspected prompt injection.

## Rollout checklist

1. **Land the kit in shadow mode.** Review this PR as T3 (it changes `.github/**`). Confirm the shadow summary appears and Validate site is unchanged.
2. **Collect decisions.** Log each shadow decision with the eventual human outcome. Build a replay set from past PRs, reverts, and deliberately planted bugs.
3. **Measure.** Track how often "would auto-approve" PRs were later changed by review, reverted, or caused a regression, and how many real problems the reviewer missed.
4. **Assisted review.** Post findings and the suggested tier as comments while humans still approve everything.
5. **Graduate T0, then T1.** Only with a ruleset in place, the Approver App pinned, and sampled human audits of auto-approved PRs.
6. **Keep T2 human-reviewed and T3 human-only.** Any revert, incident, or injection alert on an auto-approved PR flips the kill switch back to shadow mode.
7. Re-run the evaluation whenever the model, prompt, policy, or CI job names change.
