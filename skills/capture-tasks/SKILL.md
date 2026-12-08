---
name: capture-tasks
description: Turn meeting notes, a chat, a list or code TODOs into Asana tasks in the right project and section, with owners and dates. Use when the user asks to create, add, log or file one or more Asana tasks or subtasks.
license: MIT
---

# Capture tasks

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

`search_objects`, `get_project`, `get_tasks`, `create_tasks`, `create_task_from_template`, `create_task_preview`

## Steps

1. Find the project with `search_objects` (`resource_type: project`).
2. Get its sections: `get_project` with `include_sections: true`.
3. Check for duplicates: `get_tasks` on the project with `opt_fields: name,completed`. Skip a task that already exists, or has nearly the same name ("Setup" and "Set up"), and say so.
4. Owners: pass `"me"`, an email, or a user ID from `search_objects`. If a name matches two people, ask.
5. Create everything in **one** `create_tasks` call (up to 50). Set `default_project`, and per task `section_id`, `assignee`, `notes`, and a date.
6. Read the `failed` list in the reply. Do not retry tasks that succeeded.
7. Read back: `get_tasks` on the project with `opt_fields: name,assignee.name,due_on,due_at,memberships.section.name`.

If the user wants to review first, use `create_task_preview` instead of step 5.

## Traps

- **Tags cannot be set.** There is no tag field; one you send is dropped silently. Create the task and tell the user the tags were not applied.
- **Dates:** send `due_on` (date) **or** `due_at` (date and time, UTC), never both. A start date needs a due date.
- **Subtask:** set `parent` to the parent task ID. Never send an empty `parent`; leave it out.
- **`custom_fields` here is a JSON string**, keyed by field ID. Use option IDs for dropdowns, not names.
- **`followers` is a comma-separated string.**
- **From a template:** `create_task_from_template` needs the project ID and the exact template name. It finishes later; tell the user it has started.

## Check the result

Compare the read-back with the request task by task: name, section, owner, date. Report as: created, skipped as duplicate, failed, and parts not applied (such as tags).
