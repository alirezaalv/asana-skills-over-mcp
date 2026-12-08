---
name: dev-workflow
description: Keep an Asana task in step with coding work in this repository. Use when the user starts work on an Asana task, wants progress, a branch or a pull request noted on it, closes it after a merge, or wants follow-up tasks from TODOs in the code.
license: MIT
---

# Dev workflow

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

`search_objects`, `get_task`, `get_project`, `add_comment`, `update_tasks`, `create_tasks`, `get_attachments`

## Start work

1. Find the task. An Asana link ends with the task ID; otherwise use `search_objects`.
2. Read it with `get_task` (`opt_fields: name,notes,assignee.name,completed,memberships.project.gid,memberships.section.name`). Use the description and comments as the brief. Read linked files with `get_attachments`.
3. If it has no owner, assign it to `"me"`. If someone else owns it, ask before changing.
4. If the project has an "In progress" section (`get_project`, `include_sections: true`), move the task there: `update_tasks` with `add_projects: [{project_id, section_id}]`.
5. Add one comment with the branch name (`git branch --show-current`).

## During work

Add a short comment at real milestones: pull request opened (with its link), a decision, a blocker. Not for every commit.

## Close

1. Confirm the work is merged (`gh pr view --json state`, or ask). Do not close on an open pull request.
2. Comment with the pull request link, then `update_tasks` with `completed: true`. If the project has a "Done" section, move the task there in the same call.
3. Read back with `get_task` and confirm `completed` is true.

## Follow-ups from TODOs

1. Collect the TODOs (file and line).
2. Check the project for existing tasks with the same name (`get_tasks`).
3. Create them in one `create_tasks` call in the same project. Put the file path, line and a link to the original task in `notes`.

## Traps

- **Files cannot be attached.** Paste a link in a comment.
- **There is no "status" field** unless the project has a custom one. Use the section.
- **Tags cannot be set.**
- **Never mark complete before the read-back.**

## Check the result

Report the comment added, the section, the completion state, and the new task links.
