# What the Asana MCP tools cannot do (checked December 2026)

| Request | Why it fails | Closest safe option |
|---|---|---|
| Attach a file to a task | No upload tool. `get_attachments` only reads | Put a link in a comment with `add_comment`, or attach in the Asana app |
| Add a tag to a task, or create a tag | `create_tasks` and `update_tasks` have no tag field; a `tags` field is dropped silently | Say it was not applied. The user can tag in the app |
| Set or keep a due **time** on an existing task | `update_tasks` has `due_on` only. Changing `due_on` erases an existing time | Warn first. Set the time in the app, or offer to recreate the task with `due_at` in `create_tasks` |
| Set a start **time** on an existing task | Same as above | Same as above |
| Put a task at an exact position in a section | No ordering field | Move it to the section; the user orders it in the app |
| Delete a project | No delete tool | Offer to archive with `update_project` (`archived: true`) and ask first |
| Add a project to a portfolio, edit a goal | Portfolio and goal tools are read only | Do it in the app |
| Make a task recurring | No recurrence field | Do it in the app |
| Read a project's status history | Only the current status is returned | Read the latest with `get_project` |

Always tell the user which part was not done.
