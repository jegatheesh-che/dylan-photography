# Project Memory System

Read this at the start of every task. It defines the Markdown files that let future sessions continue accurately.

## Contents
- Verification labels
- File set and location
- Init procedure
- Templates
- Update rules

## Verification labels

Tag every non-trivial fact so future sessions know how much to trust it:

- **[V]** Verified: you inspected the code/data/page this session. Add how, e.g. `[V: read css/main.css]`.
- **[R]** Reported: the user told you. Add the date if known.
- **[A]** Assumed: inference not yet checked. Say what would confirm it.

Never upgrade an [A] to [V] without checking. If memory contradicts the code, trust the code, then correct memory and note the discrepancy in `known-issues.md`.

## File set and location

Default directory `docs/project-memory/` (or the project's existing docs location; see SKILL.md). Create only missing files; never overwrite.

| File | Purpose |
|---|---|
| `00-index.md` | Read order, last-updated date, one-paragraph project summary |
| `project-overview.md` | Purpose, audience, features, business positioning |
| `architecture.md` | Stack, directory map, integrations, build/deploy, how to run and test |
| `design-system.md` | Colors, typography, spacing, breakpoints, component conventions, animations |
| `data-map.md` | Each data type: source of truth, where displayed, how it flows |
| `decisions.md` | Dated decisions with reasons and rejected alternatives |
| `tasks.md` | Done, in progress, pending |
| `known-issues.md` | Open bugs, fragile areas, discrepancies |
| `session-log.md` | Append-only log of each session's work |

Keep each file short and scannable. Prefer tables and bullets. Split a file only when it exceeds roughly 300 lines.

## Init procedure (no memory exists)

1. Check for existing docs (README, `docs/`, CLAUDE.md, AGENTS.md, notes files). Read them; treat their claims as [R] or [A] until verified.
2. Map the project: list directories; identify entry points, pages, shared includes/templates, CSS/JS bundles, backend scripts, DB schema or migrations, config files, and third-party integrations (forms, analytics, payments, maps, email). Use directory listing and search, not guesses.
3. Identify the stack from evidence (package.json, composer.json, file extensions, config files). Do not assume a framework.
4. Read enough code to fill `data-map.md`: where customer, contact, and product data is stored and which files render or modify it. If a full mapping is too large for this session, record it as partial and note what remains unmapped.
5. Create the missing memory files from the templates below with only what you verified, marking gaps `Unknown: not yet inspected`.
6. Tell the user what was created and what is still unknown. Ask about purpose, audience, and decisions you cannot infer from the code.

## Templates

### 00-index.md
```markdown
# Project Memory Index
Project: <name> | Last updated: <YYYY-MM-DD> | Stack: <verified stack>

## Read order
1. tasks.md  2. decisions.md  3. known-issues.md  4. others as relevant

## Summary
<2-4 sentences. Tag facts [V]/[R]/[A].>
```

### project-overview.md
```markdown
# Project Overview
- Purpose:
- Target audience:
- Key features / pages:
- Business positioning / tone:
- Stakeholders (roles only, no private data):
```

### architecture.md
```markdown
# Architecture
## Stack
| Layer | Technology | Evidence |
## Directory map
## Entry points and routing
## Integrations (name, purpose, where configured; no secrets)
## Run, build, test, deploy (only commands verified to exist)
```

### design-system.md
```markdown
# Design System
## Tokens: colors, fonts, spacing, radii, shadows (with the file where defined)
## Breakpoints (value and file)
## Components and where they are used
## Animations and interactions that must be preserved
## Do-not-break list
```

### data-map.md
```markdown
# Data Map
| Data type | Source of truth | Also displayed in | Written by | Validation | Notes |
|---|---|---|---|---|---|
| e.g. Business phone | config/site.php [V] | header.php, footer.php, contact.html, JSON-LD in index.html | manual edit | none | 4 places must stay in sync |
## Flows (form -> handler -> storage -> display)
## Backups (where, how created, last verified restore)
```

### decisions.md
```markdown
# Decisions
## <YYYY-MM-DD> <Title>
- Context:
- Decision:
- Why:
- Rejected alternatives:
- Affects: <files/components>
```

### tasks.md
```markdown
# Tasks
## In progress
## Pending
## Done
- <YYYY-MM-DD> <task> | files: <list> | verified by: <how>
```

### known-issues.md
```markdown
# Known Issues and Fragile Areas
| ID | Issue / fragility | Where | Status [V]/[A] | Date found | Notes |
|---|---|---|---|---|---|
```

### session-log.md
```markdown
# Session Log
## <YYYY-MM-DD> <short title>
- Request:
- Changed: <files>
- Tested: <what, how, result>
- Not verified:
- Follow-ups:
```

## Update rules

After every task: append to `session-log.md`; move items in `tasks.md`; update `data-map.md` if data locations changed; update `design-system.md` if tokens or components changed; record decisions with reasons; add newly discovered fragilities to `known-issues.md`; bump the date in `00-index.md`.

Edit entries in place instead of duplicating them. Never delete history from `session-log.md` or `decisions.md`; mark superseded decisions as superseded.

Never store secrets, passwords, API keys, or private customer data in memory files.
