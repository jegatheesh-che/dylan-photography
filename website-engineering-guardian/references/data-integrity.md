# Data Integrity and Consistency

Read when a task touches customer or business information, records, forms, APIs, or databases.

## Contents
- Trace the source of truth
- Safe-edit procedure
- Backups
- Database operations
- Verification
- Example

## Trace the source of truth

Before editing any value, find every place it exists:

1. Search the whole project for the exact value and for common variants (formatting, spacing, URL-encoded, `tel:` and `mailto:` links, JSON-LD, meta tags, images with text, emails, PDFs, JS constants, DB seed files).
2. Classify each hit: **source** (the one place it is authored), **derived** (generated or included from the source), or **duplicate** (hard-coded copy).
3. Check `data-map.md`. If your findings differ, trust the code and fix the map.
4. If there are multiple independent copies with no single source, do not silently pick one. Tell the user, and apply the change to each copy the request covers.

## Safe-edit procedure

- Change only what was requested. One phone number means that number in the places that represent it, never nearby fields, formatting, or other contacts.
- Prefer editing the source of truth so derived places update automatically. Update duplicates only when no source exists, and list each one in the report.
- If the request is ambiguous (which phone number? all locations?), ask before editing.
- Do not reformat, re-sort, re-encode, or "tidy" surrounding data. Preserve encoding, line endings, quoting, and key order.
- Before editing structured data (JSON, CSV, SQL dumps), keep the original for diffing.
- Treat user-submitted data (forms, orders, accounts) as production data. Never test with real records; use copies or clearly marked test rows you remove afterwards.

## Backups

Create a backup before any operation that is destructive, bulk, schema-altering, or hard to reverse (DELETE/UPDATE without narrow WHERE, DROP/ALTER, bulk find-and-replace, file moves, migrations, rewriting data files).

- File data: copy to a timestamped location outside the web root when possible, or a clearly named `*.bak-YYYYMMDD-HHMM` beside it only if the user accepts that. Backups of data files can contain private data, so keep them out of public directories and out of version control.
- Database: use the project's own tooling if verified (e.g. `mysqldump`, `sqlite3 .backup`, framework command). Verify the tool exists first. If none is available, tell the user and ask how to proceed.
- Record where the backup is in `data-map.md` or `session-log.md`. Check the backup is non-empty and readable.
- Never claim a backup is restorable unless a restore was tested.

## Database operations

- Run a `SELECT` with the same WHERE clause first and confirm the row count matches expectation.
- Use parameterized queries in code; never build SQL by string concatenation with user input.
- Prefer transactions for multi-step changes; roll back on mismatch.
- Check constraints, foreign keys, triggers, cascades, and unique indexes that could affect other rows.
- Do not run destructive statements on a production database without explicit user authorization naming the target.

## Verification

After the change, show evidence, not assurance:

1. The requested value is correct everywhere it should be (re-run the project-wide search for old and new values).
2. Nothing else changed: compare against the original (diff for files; row counts and checksums or sampled rows for DB).
3. Related behavior still works: forms still submit, validation still passes, API responses and displays render the value, links (`tel:`, `mailto:`) match the visible text, structured data and metadata agree.
4. State what you could not verify (e.g. no database access, form not submittable locally).

## Example

Request: "Change the shop phone number to 555-0142."
- Search finds the old number in `config.php` (source), `footer.php` (derived, via include), `contact.html` (hard-coded duplicate), and JSON-LD in `index.html`, plus a different support number in `contact.html`.
- Edit `config.php`, `contact.html`, and the JSON-LD; leave the support number untouched; preserve the visible format convention used in each place and keep `tel:` links consistent with the displayed text.
- Re-search: old number gone, support number intact, diff shows only those edits. Log it and update `data-map.md`.
