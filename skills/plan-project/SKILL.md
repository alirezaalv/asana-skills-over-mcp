---
name: plan-project
description: Turn a brief, spec or plan into an Asana project with sections and tasks, or create a project from a template. Use when the user asks to set up, create, plan or scaffold a project, add sections, or archive a project.
license: MIT
---

# Plan a project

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

`search_objects`, `get_teams`, `create_project`, `create_project_preview`, `create_project_from_template`, `update_project`, `get_project`, `get_tasks`

## Steps: from a brief

1. Read the brief. List sections, tasks, owners and dates. Ask only if the project name or team is unclear.
2. If the user names a team, find it with `get_teams` or `search_objects`.
3. Create it in **one** `create_project` call: `name`, `team`, `sections` (each with `sectionName` and `tasks`).
4. Read back: `get_project` with `include_sections: true`, then `get_tasks` on the project with `opt_fields: name,assignee.name,due_on,memberships.section.name`.

If the user wants to review first, use `create_project_preview` instead of step 3.

## Steps: from a template

1. Find it: `search_objects` with `resource_type: project_template` and `opt_fields: name,team.gid`.
2. Call `create_project_from_template` with `project_template_id`, `name`, and **`team`**.
3. It finishes later. Say it has started, then check with `get_project` on the returned project ID.

## Changing a project

Use `update_project`: `add_sections`, `rename_sections`, `remove_sections` (empty sections only), `archived`, dates, owner.

## Traps

- **Team is not inherited from a template.** Without `team` the project may have no team.
- **An extra "Untitled section" may appear** in a new project. Report it; remove it with `update_project` only if it is empty.
- **Access changes need a yes.** Adding members, making a project public or changing default access: call `update_project` without `confirm_sensitive_changes`, show the user the effects it returns, and set it to `true` only after they agree.
- **Sections may come back in a different order** than you sent. There is no tool to reorder them; report it.
- **A project cannot be deleted.** Offer to archive it (`archived: true`) and ask first.
- **Tags cannot be set** on the tasks. Say so.
- **Some tasks may fail while the project is created.** Read the reply and do not create the project twice.

## Check the result

Report the project link, the sections, and the count of tasks per section from the read-back, plus anything not applied.
