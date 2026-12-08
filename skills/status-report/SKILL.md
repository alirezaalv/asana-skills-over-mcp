---
name: status-report
description: Write a weekly status report for an Asana project or portfolio from real task data, and post it as a status update after the user approves. Use for "status report", "weekly update", "how is X going" or "post a status".
license: MIT
---

# Status report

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

`search_objects`, `get_status_overview`, `get_project`, `get_tasks`, `get_task`, `get_portfolios`, `get_portfolio`, `get_items_for_portfolio`, `create_project_status_update`

## Steps

1. Find the project or portfolio with `search_objects`. For a portfolio, list its projects with `get_items_for_portfolio` and repeat steps 2 to 4 for each.
2. Last status: `get_status_overview` with the project name as `keywords`.
3. Done this week: `get_tasks` with `project`, `completed_since` set to 7 days ago, `opt_fields: name,completed,completed_at,assignee.name`. Keep only completed ones.
4. Open work: `get_tasks` with `completed_since` set to the current UTC time (like `2026-01-31T09:00:00Z`; the word "now" is rejected), `opt_fields: name,assignee.name,due_on,dependencies`. Note overdue tasks, tasks due in the next 7 days, and open dependencies. Follow each dependency with `get_task` until you reach a task with none; it may be in another project.
5. Draft the report: a title, a colour, and three short parts: **Done**, **Next**, **Risks**.
6. **Show the draft and wait for a yes.** The one exception: the user gave you the words and said to post. Then post those words and add nothing.
7. Post with `create_project_status_update`: `parent`, `title`, `color`, and `text`.
8. Read back with `get_project` and `opt_fields: current_status_update.title,current_status_update.status_type`.

## Choosing the colour

| Colour | When |
|---|---|
| `red` | A blocker is overdue, or the end date will be missed |
| `yellow` | Some tasks are overdue or blocked, end date still possible |
| `green` | Nothing overdue or blocked |
| `complete` | All work is done |

Tell the user which rule you used. They can override it.

## Traps

- **Use numbers from `get_tasks`,** not from the overview text.
- **Null task counts mean "could not read",** not zero.
- **Send `text` or `html_text`, not both.** `html_text` allows only simple tags; no headings.
- **Only the current status is readable.** There is no status history.

## Check the result

Confirm the posted title and colour match the approved draft, and give the link from the reply.
