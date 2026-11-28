# UI Stability and Regression Prevention

Read when a task changes HTML, CSS, JavaScript, layout, components, or visual behavior.

## Contents
- Before editing
- Root-cause patterns
- Making the change
- Regression checklist
- When you cannot see the page
- Test approach

## Before editing

1. Identify the exact element and the styles/scripts that affect it: the selector, where it is defined, specificity, media queries, inherited properties, JS that adds classes or inline styles.
2. Find every consumer: other pages and components using the same class, partial, or stylesheet (search for the selector across HTML, templates, JS, and PHP).
3. Read `design-system.md` for tokens, breakpoints, and the do-not-break list. Reuse existing tokens and patterns rather than inventing new ones.
4. Note the current behavior of neighbors: sibling sections, parent containers, sticky/fixed elements, z-index stacks, animations.
5. Capture a baseline if you can render the page (screenshots or computed layout at the key widths) so you can compare afterwards.

## Root-cause patterns

Look for the real cause before patching. Common culprits:
- Global or overly broad selectors (`div`, `section`, `.container`) changed or overridden elsewhere
- Specificity wars, load-order dependence, duplicate or conflicting rules across files
- Fixed heights/widths, absolute positioning, magic margins that fail at other widths or content lengths
- Missing `box-sizing`, unconstrained images/embeds, long unbroken text, flex/grid items lacking `min-width: 0`
- Unclosed or misnested HTML tags
- JS that sets inline styles or toggles classes shared with other components
- Viewport units on mobile browsers, missing viewport meta tag

Avoid as a first response: stacking `!important`, adding a one-off override that fights the original rule, or duplicating a component to sidestep the problem. If an override is truly the least risky option, explain why and document it in `decisions.md`.

## Making the change

- Scope the fix as narrowly as the root cause allows. Fixing a shared rule is right when the shared rule is wrong, but then every consumer must be re-checked.
- Do not change unrelated content, copy, animation timing, colors, or spacing.
- Do not refactor, rename classes, or reorganize files unless asked.
- Keep accessibility intact: focus states, contrast, alt text, semantic landmarks, keyboard operation.

## Regression checklist

After the change, check each item that applies and say which you actually checked:

- Affected component at mobile (about 360-390px), tablet (about 768px), and desktop (1280px or wider); also an in-between width where layouts commonly break (about 900-1100px)
- Every other page/section that uses the same class, partial, or stylesheet
- Navigation, header/footer, sticky and fixed elements, modals, dropdowns, menus
- Forms: layout, validation messages, focus, submit behavior
- Images, video, embeds, fonts loading and fallback
- Animations and interactions still run, with no new console errors
- Long and short content, empty states, and translated/RTL text if the site uses them
- No horizontal scroll introduced
- Print stylesheet or dark mode if the project has them

## When you cannot see the page

Check what is actually available before claiming any visual verification: a browser tool, a headless browser already installed in the project, or a dev server. Do not install new tooling without asking. If you cannot render the page, say so plainly, do a code-level review (selectors, media queries, consumers), and give the user a short manual check list with the exact widths and sections to look at. Never write "tested visually" without having looked.

## Test approach

Use the project's existing test setup if it has one (verify by reading config and running with the user's approval when it could change state). Add a focused test only when the project already has the framework and the behavior is testable; do not introduce a new framework just for this. A regression you introduce is your responsibility: fix it and re-run the checks before finishing.
