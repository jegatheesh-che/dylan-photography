# Report B: founder/website-risk-report.html

Purpose: a findings register covering existing bugs and predicted future problems, with a remediation roadmap. Build it from `../assets/report-template.html`. Severity and status definitions are in `audit-protocol.md`.

## Contents
- Required sections
- Finding format
- Finding categories
- Roadmap
- Writing rules

## Required sections (in this order)

1. **Cover and metadata:** project name, date, scope, method, read-only statement, and a note that this report lists weaknesses and should not be publicly accessible.
2. **Summary dashboard:** counts by severity (Critical/High/Medium/Low) and by status (Confirmed/Plausible risk/Unverified concern); a short list of the most urgent findings with IDs; overall risk narrative in a few sentences.
3. **Confirmed issues:** all findings with status Confirmed, grouped by category, highest severity first.
4. **Potential future problems and failure scenarios:** Plausible risks, each with the conditions under which it would occur (e.g. "when the customer list exceeds N rows", "when PHP version X is retired").
5. **Unverified concerns:** items needing access or further checks, with exactly what would verify them.
6. **Remediation roadmap:** phases (see below).
7. **Scope, limitations, and method notes.**

## Finding format

Render every finding as a card using the template's `.finding` component with these fields, all required:

- **ID:** category prefix plus number (SEC-01, DATA-02, UI-03, PERF-01, A11Y-01, SEO-01, AEO-01, GEO-01, SCALE-01, MAINT-01, DEP-01, DEPLOY-01)
- **Title**
- **Status:** Confirmed / Plausible risk / Unverified concern
- **Severity:** Critical / High / Medium / Low, with a one-sentence justification
- **Impact** and **Likelihood:** Low / Medium / High
- **Location:** file and line, selector, URL, or component
- **Evidence:** short masked snippet or observation, and how to reproduce or verify
- **Root cause:** why it exists, not only what it is
- **Consequence:** what happens if unaddressed (for future risks, under which conditions)
- **Recommended mitigation:** concrete steps; avoid vague advice like "improve security"
- **Effort:** S / M / L

## Finding categories

Security vulnerabilities and risky implementation patterns; data integrity and integration risks; UI regressions and responsive layout risks; performance; accessibility; SEO, AEO, and GEO; scalability; maintainability; dependency risks; deployment and operational risks (backups, monitoring, certificates, environment separation).

## Roadmap

Group findings into phases and list IDs with a brief rationale for each phase:
- **Immediate (do first):** Critical items and anything actively harming users or data
- **Short term:** High items and quick wins
- **Medium term:** Medium items and structural improvements
- **Ongoing:** Low items, monitoring, maintenance practices

Note dependencies between fixes (e.g. "consolidate phone number to a single source before redesigning the footer") and recommend taking backups before any remediation that touches data.

## Writing rules

- Distinguish clearly between confirmed findings, plausible risks, and unverified concerns; never blur them.
- No guarantees about rankings, security, or future behavior.
- Mask all secrets and personal data. For exposed secrets, give location and type only and recommend rotation.
- Be specific and fair: do not pad the report with trivia, and do not omit unpleasant findings.
- Cross-reference Report A recommendations by finding ID.
