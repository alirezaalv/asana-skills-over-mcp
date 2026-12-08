---
name: triage-blockers
description: Find what is blocking an Asana project or launch, the root blocker, who owns it and who to chase. Read only. Use for questions like "what is blocking X", "what is at risk", "what is overdue" or "who should I chase".
license: MIT
---

# Triage blockers

This skill only reads. It never changes Asana.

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

`search_objects`, `get_project`, `get_tasks`, `get_task`, `get_task_stories`, `get_status_overview`

## Steps

1. Find the project with `search_objects`. If more than one live project matches the name, list them and ask, or answer for each and say so.
2. List open tasks: `get_tasks` with `project`, `completed_since` set to the current UTC time (like `2026-01-31T09:00:00Z`), `limit: 100`, `opt_fields: name,assignee.name,due_on,dependencies,memberships.section.name`. Follow `offset` if there are more.
3. For every dependency ID, call `get_task` with `opt_fields: name,completed,assignee.name,due_on,projects.name,dependencies`. The task may be in **another project**.
4. Keep following open dependencies until you reach a task with none. That is the **root blocker**.
5. Mark as overdue any open task with `due_on` before today.
6. For context on a root blocker, read its latest comments with `get_task_stories` (`resource_subtype: comment_added`, `sort_ascending: false`, `limit: 3`).

## Traps

- **`get_status_overview` is not enough.** It searches by keyword, so it misses a blocker that sits in another project, and it gives blockers as text without IDs or completion state. Use it for the latest status update only.
- **`completed_since: "now"` is rejected by `get_tasks`.** Send a full UTC timestamp.
- **Dependency names come back as IDs only.** Always do step 3.
- **A completed dependency is not a blocker.** Check `completed`.
- **No owner is a finding.** Report unassigned blockers.

## Answer format

1. Root blockers first: task, owner, due date, which project it is in, what it blocks.
2. Then other overdue tasks, grouped by owner.
3. For "who should I chase": one line per person, most urgent first.
4. Say what you could not see (other workspaces, private projects).

Offer follow-ups (comment on a blocker, post a status) but do not do them unasked.
