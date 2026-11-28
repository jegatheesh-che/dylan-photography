# Website Engineering Guardian

A reusable skill for AI coding agents (Claude, Google Antigravity, and other tools that read the Agent Skills `SKILL.md` format) working on existing website projects. It targets four recurring problems:

| Problem | How the skill addresses it |
|---|---|
| The agent forgets earlier work and decisions | Per-project Markdown memory (`docs/project-memory/`) read before and updated after every task |
| Data edits cause unintended changes | Source-of-truth tracing, minimal edits, backups, before/after verification |
| UI fixes break other sections or breakpoints | Dependency inspection, root-cause fixes, side-effect prediction, responsive regression checklist |
| Hidden and future problems | Read-only audit producing `founder/website-analysis.html` and `founder/website-risk-report.html` |

## How it works

1. The agent sees the skill's name and description and activates it for website tasks or audit requests.
2. `SKILL.md` (about 70 lines) holds the principles, mode selection, and the 11-step task workflow.
3. Detailed procedures are loaded only when needed from `references/`; report styling is in `assets/`.
4. Project knowledge is written to the **project's own folder**, never to the skill folder, so independent projects stay separate.

## Folder structure

```
website-engineering-guardian/
├── SKILL.md                    Entry point: principles, modes, workflow
├── README.md                   This file
├── INSTALL.md                  Installation for Claude and Antigravity
├── references/
│   ├── project-memory.md       Memory file set, templates, init procedure
│   ├── data-integrity.md       Safe data edits, backups, verification
│   ├── ui-regression.md        UI stability and regression checks
│   ├── audit-protocol.md       Audit method, evidence, severity rubric
│   ├── report-a-analysis.md    Spec for website-analysis.html
│   └── report-b-risk.md        Spec for website-risk-report.html
└── assets/
    └── report-template.html    Self-contained HTML/CSS shell for both reports
```

## Using it

- Normal tasks: just describe the change ("update the phone number on the contact page"). The skill activates and runs the workflow. You can also name it: "use website-engineering-guardian".
- First time on a project: the agent creates the memory files from what it verifies and asks you about anything it cannot infer.
- Audits: ask for "a full website audit" or "a risk report". The agent changes no site files and writes only the two reports into `founder/`.
- Fixing audit findings requires your explicit go-ahead, and then happens one finding at a time.

## Customizing

- **Memory location:** change `docs/project-memory/` in `SKILL.md` and `references/project-memory.md` (keep them consistent).
- **Report folder or names:** edit `SKILL.md`, `audit-protocol.md`, and both report specs.
- **Report look:** edit CSS variables at the top of `assets/report-template.html` (add a logo as an inline data URI to stay self-contained).
- **Breakpoints and checks:** edit the width list in `references/ui-regression.md` to match your design system.
- **Stack-specific checks:** add a file such as `references/php.md` or `references/wordpress.md` and add one line to the "Reference index" in `SKILL.md` saying when to read it.
- Keep `SKILL.md` short; put detail in `references/`.

## Safety notes

- Reports can describe vulnerabilities. If your `founder/` folder sits in a publicly served directory, exclude it from deployment or block access.
- The skill never writes secrets or private customer data into memory files or reports.
- No testing or visual verification is claimed unless the agent actually performed it; when it cannot, it says so and lists manual checks.
