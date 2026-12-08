---
name: asana-basics
description: General rules for Asana work over the Asana MCP server. Use for finding projects, tasks, people or teams, for one-off lookups, and for any Asana request that no other Asana skill covers.
license: MIT
---

# Asana basics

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

`search_objects`, `get_me`, `get_user`, `get_users`, `get_teams`, `get_projects`, `get_project`, `search_tasks`, `search_tasks_preview`, `get_attachments`, `get_workspace_agents`, `get_agent`

## Steps

1. Find the object: `search_objects` with a `resource_type` (`project`, `task`, `user`, `team`, `tag`, `portfolio`, `goal`, `project_template`, `agent`).
2. Read it: `get_project` (set `include_sections: true` for sections) or `get_task`.
3. For the current user pass `"me"`. Call `get_me` only when you need their name, email or workspace.
4. To list tasks use `get_tasks` with a project or section. For open tasks only, set `completed_since` to the current UTC time (like `2026-01-31T09:00:00Z`). `search_tasks` may be unavailable on some plans; fall back to `get_tasks`.

## Traps

- **One workspace per connection.** If an object is not found, it may be in another workspace. Say so.
- **An empty search can return nothing.** To list everything use `get_teams`, `get_users` or `get_projects`.
- **`opt_fields` needs exact names.** Write `assignee.name`, not `assignee.*`.
- **A null task count or null sections means "could not read",** not zero.
- **`dependencies.name` returns only IDs.** Call `get_task` on each ID.
- **A field that does not exist is ignored**, and the tool still reports success. Check the field is in the tool's schema, or tell the user it cannot be set.

## What the tools cannot do

Tell the user plainly; do not work around it silently. See [missing-tools.md](references/missing-tools.md) for the list and the closest safe option for each: attach a file, add or create tags, set a due time on an existing task, reorder tasks, delete a project, write to portfolios or goals.

## Check the result

For a lookup, name the object and its ID so the user can confirm it is the right one.
