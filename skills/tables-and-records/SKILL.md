---
name: tables-and-records
description: Work with Asana tables and their records, such as a vendor or customer list. Use when the user asks to list, find, create, update, comment on or delete records, or to create or change a table.
license: MIT
---

# Tables and records

<!-- core-rules:start -->
## Rules for every Asana job

1. **Find the ID first.** Use `search_objects`. Never guess a GID. If two objects match, ask which one.
2. **Send only fields the tool lists.** Unknown fields are dropped with no error.
3. **Read back after every write** and compare with the request.
4. **Say "done" only for what the read-back confirms.** List anything that did not apply.
5. **Ask first** before deleting, changing who has access, or posting words the user has not seen.
6. **If no tool does the job, say so.** Offer the closest safe option and ask. Do not do something else quietly.
<!-- core-rules:end -->

## Tools

`get_tables`, `get_table`, `create_table`, `update_table`, `get_records`, `search_records`, `get_record`, `create_records`, `update_records`, `delete_record`, `add_record_comment`

## Steps

1. Find the table: `get_tables`. If there are none, tables may not be available in this workspace. Say so and stop.
2. Read its fields: `get_table` with `include_custom_field_settings: true`. You need the field IDs, and option IDs for dropdowns.
3. Find records: `get_records` (needs the table ID) or `search_records` (needs at least one filter).
4. Create: one `create_records` call (up to 50), each with `name` and `table`.
5. Update: one `update_records` call, each with `record` and `name` or `custom_fields`.
6. Read back with `get_record` or `get_records` and compare.

## Traps

- **Duplicates:** before creating, list existing records by name. Or set `unique_fingerprint` on each new record so a repeat fails instead of duplicating.
- **`delete_record` is permanent.** Always ask first, even when the user said "delete". Name the exact record you will remove and wait for a yes.
- **A table is created even if some fields fail.** Read `failed` in the reply; do not create the table twice.
- **A field must be on the table before you can set it.** Add it with `update_table` (`add_custom_fields`).
- **`update_table` changes only the fields you name.** It never replaces the whole schema.
- **An update with neither `name` nor `custom_fields` is skipped,** not failed.
- **Dropdown values are option IDs,** not names.

## Check the result

Report created, updated, skipped and failed records by name, from the read-back.
