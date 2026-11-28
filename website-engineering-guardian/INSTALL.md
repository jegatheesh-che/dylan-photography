# Installation

The skill is a folder named `website-engineering-guardian` containing `SKILL.md`. Claude and Antigravity both read the Agent Skills format, but they install differently.

## Google Antigravity (IDE)

Antigravity loads skills from folders. Per Antigravity's official documentation:

| Scope | Location |
|---|---|
| This project only (recommended to start) | `<project-root>/.agents/skills/website-engineering-guardian/` |
| All projects | `~/.gemini/config/skills/website-engineering-guardian/` |

The docs say `.agents/skills` is the current default and `.agent/skills` is still supported for backward compatibility. Some third-party guides cite `~/.gemini/antigravity/skills/` for the global location, which may apply to older versions. If a global install is not detected, use the project-level install or check Antigravity's current docs for your version.

Steps (project install):

1. Unzip the download so the folder `website-engineering-guardian` (with `SKILL.md` directly inside it) exists.
2. Copy that folder into `<project-root>/.agents/skills/`.
3. Restart or reload the Antigravity agent session.
4. Test: ask "Which skills do you have available?" or start a task with "Use website-engineering-guardian. Set up project memory for this website."

Notes:
- Do not leave an extra wrapper folder: the path must be `.../skills/website-engineering-guardian/SKILL.md`.
- Add `.agents/` to version control if you want the skill shared with your team; otherwise leave it out.
- Antigravity does not need the skill's `README.md` or `INSTALL.md`; they are harmless.

## Claude

Method depends on which Claude product you use. Check the current Claude documentation for the latest steps, since the interface changes.

**Claude.ai / Claude desktop (Skills in Settings):**
1. Open Settings and find the Skills (Capabilities) section; make sure skills / code execution are enabled for your plan.
2. Upload the ZIP (`website-engineering-guardian.zip`). The ZIP must contain the skill folder at its top level with `SKILL.md` inside it.
3. Turn the skill on and start a new chat.

**Claude Code (terminal / desktop Code tab):**
- Personal (all projects): copy the folder to `~/.claude/skills/website-engineering-guardian/`
- Project only: copy it to `<project-root>/.claude/skills/website-engineering-guardian/`
- Start a new session; Claude loads the skill automatically when a task matches its description.

**Claude API:** upload through the Skills API per Anthropic's documentation; the folder structure is the same.

## Using one skill folder with both

Keep a single master copy and copy it into each tool's location. Do not symlink across tools unless you have confirmed your setup follows links.

## Verify it is working

Ask the agent to start a task, e.g. "Change the footer phone number to 555-0100." A correct run will: read `docs/project-memory/` (or offer to create it), search for every occurrence of the number, show a minimal plan, change only the needed places, verify, and update memory.
