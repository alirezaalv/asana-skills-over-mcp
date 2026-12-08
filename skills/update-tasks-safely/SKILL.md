---
name: update-tasks-safely
description: Change existing Asana tasks without losing data. Use when the user asks to reschedule, reassign, rename, move to a section or project, complete, reopen, link dependencies, comment on, or delete tasks.
license: MIT
---

# Update tasks safely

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

`search_objects`, `get_task`, `get_tasks`, `update_tasks`, `add_comment`, `delete_task`

## Steps

1. Find each task with `search_objects` (`resource_type: task`) or `get_tasks` on the project.
2. Read it first: `get_task` with `opt_fields: name,assignee.name,due_on,due_at,start_on,completed,memberships.section.name,memberships.project.name,dependencies`.
3. Make all changes in **one** `update_tasks` call (up to 50 tasks).
4. Read the reply. "Updated 0 of 1" means **nothing changed**, even when `failed` is empty.
5. Read back with the same `get_task` call and compare.

## How to do each change

| Change | Field |
|---|---|
| Due date | `due_on: "YYYY-MM-DD"`, `null` to clear |
| Start date | `start_on`, with `due_on` in the same call |
| Owner | `assignee`: `"me"`, email or user ID; `null` to unassign |
| Move to a section | `add_projects: [{project_id, section_id}]` |
| Move to another project | `add_projects` for the new one, `remove_projects` for the old |
| Complete or reopen | `completed: true` or `false` |
| Blocked by | `add_dependencies: [task IDs]` |
| Make a subtask | `parent: task ID`; `null` to make it top level |
| Custom field (priority, status) | `custom_fields: {field ID: value}`; option ID for a dropdown |

## Traps

- **Due time is lost.** `update_tasks` cannot set a time, and changing `due_on` erases an existing `due_at`. If step 2 shows a `due_at`, stop and tell the user before changing the date. Options: keep the date as is, accept losing the time, or recreate the task with `due_at` using `create_tasks` (ask first).
- **No tags, no ordering inside a section.** Say so.
- **A section, person or task that does not exist:** say so. Never pick the closest one instead.
- **A custom field must already be on the project.** Find its ID with `get_task` (`opt_fields: custom_fields.name,custom_fields.enum_options.name`). If it is not there, say it cannot be set.
- **A failed task may be half changed.** Read it back before retrying.
- **`delete_task` also deletes subtasks** and is hard to undo. Ask first.
- **Comments:** use `add_comment` for notes from the user, not to log a change Asana already records.

## Check the result

For each task, state what changed and what did not. Never report a change the read-back does not show.
