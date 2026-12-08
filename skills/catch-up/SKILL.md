---
name: catch-up
description: Show what the user needs to do in Asana today and what happened in their inbox, and mark notifications read on request. Use for "what is on my plate", "my tasks", "what did I miss" or "clear my inbox".
license: MIT
---

# Catch up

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

`get_my_tasks`, `get_notifications`, `update_notifications`, `get_task`

## Steps: my tasks

1. Call `get_my_tasks` with `completed_since: "now"` (open tasks only) and `opt_fields: name,due_on,due_at,projects.name`.
2. Follow `offset` if there are more pages.
3. Sort into: overdue, due today, due this week, no date.

## Steps: inbox

1. Call `get_notifications` with `opt_fields: story.text`.
2. Split into **needs action** (assigned to you, mentioned you, a question) and **for information** (likes, status changes, added to project). Read `story.text`; do not judge by the type name alone.
3. Summarise who wants what, with the task name.

## Marking as read

Only when the user asks. Pass the notification IDs to `update_notifications` with `is_read: true`. Mark only what you summarised. If the user says "clear the rest", leave the needs-action ones unread unless told otherwise.

## Traps

- **Without `completed_since: "now"` you get completed tasks too.** The word "now" works in `get_my_tasks` only; `get_tasks` needs a full timestamp.
- **Notification tools may be off** for this connection. If they are missing, say so and continue with tasks.
- **`priority_classification` is always "unclassified".** Do not use it.
- **This is the user's own list.** For someone else's tasks use `get_tasks` with `assignee`.

## Check the result

After marking as read, call `get_notifications` again and confirm those items show `is_read: true`.
