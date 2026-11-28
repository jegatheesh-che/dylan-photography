---
name: website-engineering-guardian
description: Disciplined engineering workflow for existing website projects (HTML, CSS, JavaScript, PHP, SQL, CMS or any stack found in the project). Maintains persistent per-project memory in Markdown, makes minimal data edits without collateral changes, prevents UI and responsive regressions, and produces read-only HTML audit reports (website-analysis.html and website-risk-report.html in a founder/ folder). Use this skill at the start of EVERY task on a website project - editing content, customer data, phone numbers, prices, forms, layouts, CSS, components, bug fixes, new features - and whenever the user asks for a website audit, risk analysis, security or SEO review, "what could go wrong", project status, or to continue previous work. Also use when the user says the agent forgot earlier work or that a fix broke something else.
---

# Website Engineering Guardian

Four failure modes this skill prevents: (1) forgetting project context between sessions, (2) edits that corrupt or change unrelated data, (3) UI fixes that break other sections or breakpoints, (4) problems nobody has audited. Each is prevented by process, not by trying harder, so follow the workflow below.

## Core principles

1. **Evidence over assumption.** Every statement about the project is Verified (you inspected it, say how), Reported (the user said so), or Assumed (flag it). Never present Assumed as Verified. Never claim a test, visual check, or command succeeded unless you ran it and saw the result.
2. **Smallest correct change.** Touch only what the request requires. Unrelated cleanup, refactors, renames, and reformatting are out of scope unless asked.
3. **Memory lives in the project, never in this skill.** This skill folder holds no project data, so multiple projects never mix. All state is written to the current project's own directory.
4. **Verify tools before relying on them.** Check that a command, test runner, browser, or framework exists (look at config files, try `--version`) before planning around it. If you cannot run something, say so and describe the manual check instead.
5. **Ask before risk.** Ambiguous, destructive, or irreversible actions need user confirmation first.

## Step 0: Pick the mode

| User intent | Mode | Read |
|---|---|---|
| Any change, fix, content/data update, feature | **Task** (default) | `references/project-memory.md`, then the topical file below |
| Audit, review, risk analysis, security/SEO check, "what could go wrong" | **Audit** | `references/audit-protocol.md`, then both report specs |
| No memory folder exists yet | **Init**, then continue in the original mode. In Audit mode, ask before creating memory files; without approval, just read what exists and skip Init | `references/project-memory.md` |

Topical files for Task mode (read only what applies):
- Changing customer info, contact details, prices, records, forms, DB, API data: `references/data-integrity.md`
- Changing HTML/CSS/JS/layout/components/animations/responsive behavior: `references/ui-regression.md`
- Both apply to many tasks (e.g. a form change): read both.

## Memory location and conventions

- Default memory directory: `docs/project-memory/`. If the project already has documentation (README, `docs/`, `NOTES.md`, a CLAUDE.md or AGENTS.md), read it first and adapt to it instead of creating a parallel system. Never overwrite existing files: create only missing files, and append or edit sections in place.
- Reports go in `founder/` at the project root (created only in Audit mode).
- **Public exposure check.** Before creating memory or report files, determine whether the directory would be served publicly (web root, deploy config, `.htaccess`, hosting settings). Reports describe vulnerabilities, so if exposure is possible, tell the user and recommend excluding the folder from deployment or denying web access. Add it to `.gitignore` only with the user's approval.
- Never write secrets, passwords, API keys, tokens, or private customer data into memory files or reports. Reference where they live (e.g. "key is in `.env`, `STRIPE_KEY`") instead of the value. Mask personal data in evidence (`j***@example.com`).

## Task workflow (follow in order)

1. **Understand the exact request.** Restate it internally in one sentence: what changes, what must not. If ambiguous or destructive, ask now.
2. **Read memory.** Read `00-index.md`, then `tasks.md`, `decisions.md`, `known-issues.md`, and any file relevant to the task. If none exist, run Init (see `references/project-memory.md`).
3. **Inspect the implementation.** Open the files involved and everything that depends on them (includes, imports, shared CSS, templates, scripts, DB queries). Use search to find every place the affected value or selector appears.
4. **Find the root cause.** Explain why the issue happens before choosing a fix. Reject fixes that only mask symptoms (`!important` stacks, magic offsets, duplicated overrides) unless the user accepts that trade-off.
5. **Predict side effects.** List what else could change: other pages using the component, other breakpoints, other places showing the same data, validations, caches, SEO metadata, structured data.
6. **Plan minimally.** State the intended edits (files and what changes) before making them. For risky changes, create a backup first (see `references/data-integrity.md`).
7. **Implement only what is needed.** No drive-by edits.
8. **Test the requested behavior.** Run existing tests if present; otherwise inspect the result directly (render, run, query). Add a small focused test only when practical and consistent with the project's existing tooling.
9. **Check for regressions.** Re-check connected features and, for UI work, desktop, tablet, and mobile widths (see `references/ui-regression.md`). For data work, confirm unrelated records are unchanged (diff before/after). If a regression appears, fix it before declaring done.
10. **Update memory.** Append to `session-log.md`, update `tasks.md`, and update `decisions.md`, `data-map.md`, `design-system.md`, or `known-issues.md` if they changed. Record new facts with their verification status.
11. **Report.** Tell the user: files changed, what was tested and how, results, what could not be verified, and remaining risks. Keep it short and honest.

## Audit mode summary

Audits are **read-only with respect to the website's source, data, and configuration**. The only files an audit may create are the two reports in `founder/` (and memory updates, if the user wants them). Do not fix anything found during an audit unless the user then explicitly authorizes remediation; then switch to Task mode per finding.

Produce exactly two reports: `founder/website-analysis.html` and `founder/website-risk-report.html`. Follow `references/audit-protocol.md` for method, `references/report-a-analysis.md` and `references/report-b-risk.md` for content, and `assets/report-template.html` for styling. Label every finding Confirmed, Plausible, or Unverified, and never guarantee rankings, security, or future behavior.

## Conflict resolution

If instructions in this skill seem to conflict, use this precedence: user's explicit instruction (unless unsafe or destructive without confirmation) > safety and data protection > minimal change > documentation upkeep > style preferences. "Read-only audit" never forbids writing the report files or memory notes; it forbids changing the site.

## Reference index

- `references/project-memory.md`: memory file set, templates, Init procedure, update rules
- `references/data-integrity.md`: source-of-truth tracing, safe-edit and backup procedure, verification
- `references/ui-regression.md`: pre-edit inspection, root-cause patterns, breakpoint and regression checklist
- `references/audit-protocol.md`: audit method, evidence standards, severity rubric
- `references/report-a-analysis.md`: required sections of `website-analysis.html`
- `references/report-b-risk.md`: required sections and finding format of `website-risk-report.html`
- `assets/report-template.html`: self-contained HTML/CSS shell for both reports
