# Audit Protocol

Read when the user asks for an audit, review, risk analysis, or "what could go wrong". Then read `report-a-analysis.md` and `report-b-risk.md`.

## Contents
- Ground rules
- Method
- Evidence standards
- Status labels
- Severity rubric
- Handling secrets and personal data
- Limits of what can be claimed

## Ground rules

- **Read-only on the website.** Do not edit, delete, reformat, or install anything in the site's source, data, or configuration. Allowed writes: the two reports in `founder/`, and memory updates (if the user wants them). Do not run commands that change state (installs, migrations, builds that write into the repo, form submissions against real endpoints, database writes). Reading, listing, searching, and running non-mutating checks is fine.
- **No tool assumptions.** Verify that any scanner, linter, browser, or test runner exists before using it, and use it only in a non-mutating way. If a check cannot be run, record it as Unverified with what would be needed.
- **Don't fix during the audit.** If the user then authorizes remediation, switch to Task mode and handle findings one at a time.
- Check `founder/` for existing reports. Do not overwrite them silently: if they exist, keep the old ones as `website-analysis-<YYYY-MM-DD>.html` only with user approval, or ask whether to replace.
- Check whether `founder/` would be publicly served (see SKILL.md) and warn the user, since the risk report lists weaknesses.

## Method

1. **Read memory** (if present) for context, then verify it against the code.
2. **Inventory:** pages, templates, components, scripts, styles, assets, forms, endpoints, DB schema/queries, integrations, config, deployment files, dependency manifests, robots.txt, sitemap, `.htaccess`/server config.
3. **Trace key flows:** forms and submissions, authentication/admin areas, data reads/writes, file uploads, emails, payments, third-party scripts.
4. **Assess by area** (use these checklists, adapted to the stack found):
   - **Security:** injection (SQL, XSS, command, path traversal, include), CSRF, authentication and session handling, authorization, input validation and output escaping, file upload handling, exposed secrets or config/backup/VCS files, debug mode and verbose errors, security headers, HTTPS/mixed content, CORS, dependency and CMS versions, third-party script trust, rate limiting and spam protection on forms
   - **Data integrity:** duplicated sources of truth, hard-coded copies of business data, missing validation, unsafe write paths, missing backups, race conditions, inconsistent formats
   - **UI/UX and responsiveness:** broken or fragile layouts, fixed dimensions, breakpoint gaps, overflow, tap targets, navigation clarity, consistency
   - **Accessibility:** semantic structure, headings order, alt text, labels, keyboard and focus, contrast, ARIA misuse, motion preferences (reference WCAG 2.2 criteria where relevant)
   - **Performance:** image sizes and formats, render-blocking resources, unused CSS/JS, caching headers, font loading, layout shift sources, third-party cost
   - **SEO / AEO / GEO:** titles, meta descriptions, canonicals, headings, internal links, indexability (robots, noindex, sitemap), structured data validity, Open Graph, hreflang if relevant, clear entity and answer-oriented content (AEO), content that is attributable and machine-readable for generative engines (GEO). Treat these as readiness assessments, not ranking predictions
   - **Maintainability and scalability:** duplication, structure, naming, documentation, dependency age, build/deploy process, single points of failure, test coverage
   - **Future risks:** what will fail as content, traffic, data, or team grows; dependency end-of-life; browser or PHP/runtime version changes; expiring certificates or domains where evidence exists
5. **Record each finding** with evidence as you go (see formats in the report specs).
6. **Write the reports** from `assets/report-template.html`. Validate that every finding has all required fields and the right status label.
7. **Self-check** before finishing: no secrets or private data in the output, no unverified claim stated as fact, counts in summaries match the findings, severity assigned per the rubric, HTML is well-formed with no external resources.

## Evidence standards

Every finding cites evidence: file path and line or selector, a quoted short snippet (mask secrets), a command and its observed output, or a page/URL inspected. A finding without evidence is Unverified at best. Describe how to reproduce or verify when possible.

## Status labels (use exactly these three)

- **Confirmed:** you observed the problem in code, config, output, or behavior.
- **Plausible risk:** the code pattern or setup makes the problem likely under stated conditions, but you did not observe it occurring.
- **Unverified concern:** something worth checking that you could not inspect (e.g. server config not in the repo, production behavior). State exactly what is needed to verify.

## Severity rubric

Severity = impact x likelihood, judged for this site's context.

- **Critical:** Exploitable now or near-certain to cause serious harm: remote code execution, SQL injection on a live endpoint, exposed credentials, publicly readable customer data, site-wide outage, irreversible data loss.
- **High:** Likely to cause significant harm or loss: stored XSS, missing authorization on sensitive actions, broken core conversion path (contact/checkout), no backups for critical data, major accessibility blocker, indexing blocked.
- **Medium:** Real but limited or conditional harm: missing security headers, weak validation, noticeable performance or SEO weaknesses, fragile responsive layouts, duplicated data likely to drift.
- **Low:** Minor, cosmetic, or best-practice gaps with little direct harm.

Give impact and likelihood (Low/Medium/High) separately, and explain the severity in one sentence. Do not inflate severity for emphasis.

## Handling secrets and personal data

Never print passwords, API keys, tokens, private keys, or customer personal data in reports, memory files, or chat. If you find an exposed secret, report the file and line, the type of secret, and recommend rotation, with the value fully masked. Mask personal data (names, emails, phones, addresses) in evidence.

## Limits of what can be claimed

- Do not guarantee search rankings, traffic, AI-engine citations, or security. Use wording like "improves readiness" or "reduces risk".
- Do not state future behavior as certain; give conditions and likelihood.
- A static review does not prove absence of vulnerabilities. Say what was and was not examined (scope and limitations section in both reports).
- Do not make legal or regulatory compliance determinations. Note areas the owner may want qualified review (privacy, cookies, accessibility law).
