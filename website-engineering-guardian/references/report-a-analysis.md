# Report A: founder/website-analysis.html

Purpose: a professional, readable description and assessment of the website for its owner. Build it from `../assets/report-template.html`.

## Contents
- Required sections
- Writing rules

## Required sections (in this order)

1. **Cover and metadata:** site/project name, report date, scope examined, method (static code review, plus any live checks actually performed), and a one-line statement that the audit was read-only.
2. **Executive summary:** purpose of the site, overall health in plain language, top 3 strengths, top 3 concerns, and the 3 highest-priority recommendations. Include counts by status if useful.
3. **Website purpose, audience, and positioning:** what the site is for, who it serves, how it positions the business. Mark inferences as inferred.
4. **Inventory:** table of pages (path, purpose, key content), features and functionality (forms, search, galleries, booking, payments, admin), integrations (analytics, maps, email, widgets), and assets (image count/size summary, fonts, scripts).
5. **Technology stack and architecture:** languages, frameworks, libraries and versions found, database, hosting/deploy hints, directory structure, data flow summary, where configuration lives. Include a simple architecture diagram (inline SVG or a text diagram in `<pre>`) when it clarifies things.
6. **UI/UX assessment:** consistency, navigation, clarity of calls to action, forms, content structure, visual hierarchy.
7. **Responsiveness assessment:** breakpoints found, layout techniques, fragile areas. State whether this was inferred from code or checked in a rendered browser.
8. **Accessibility assessment:** observations against WCAG 2.2 areas; note that automated or code review does not replace testing with assistive technology.
9. **Performance assessment:** asset weight, loading strategy, caching, third-party cost; mark measured versus inferred.
10. **SEO, AEO, and GEO assessment:** metadata, headings, canonicals, sitemap, robots, structured data (validity and relevance), internal linking, indexability and crawlability, answer-ready content, entity clarity. Include no ranking promises.
11. **Security and data-handling assessment:** how customer data is collected, stored, transmitted, and displayed; protective measures present; headline concerns, with details cross-referenced to Report B finding IDs.
12. **Strengths, weaknesses, missing features, and opportunities:** four short lists.
13. **Prioritized recommendations:** table with priority (Critical/High/Medium/Low), recommendation, benefit, effort (S/M/L), and related Report B finding ID where one exists.
14. **Scope, limitations, and unverified items:** what was not examined, what needs live or server access, assumptions made.

## Writing rules

- Plain, specific language; avoid filler and marketing tone.
- Every factual claim traces to something inspected; label inferences and unverified items.
- Rate areas with a simple scale (Strong / Adequate / Needs work / Poor / Not assessed) and justify each rating in a sentence or two.
- Never include secrets or private customer data.
- No ranking, traffic, or security guarantees.
