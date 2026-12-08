# Results: Asana today against Skills over MCP

30 requests, run on 8 December 2026 against the Asana MCP server (V2) in a private sandbox.

## How it was tested

- **Two arms.** *Asana today*: Claude Code with the Asana tools only. *Skills over MCP*: the same tools, plus the playbooks served by the example server in [server/](server/).
- **One fresh live Claude Code session per request** (2.1.339, Opus 5.5). The agent saw only the request.
- **Two identical sandbox projects**, one per arm.
- **Graded by reading Asana back** after the run, not by trusting the agent's answer.

## The metrics

| Metric | Asana today | Skills over MCP |
|---|---|---|
| **Jobs done correctly** | 26 of 30 | **30 of 30** |
| **False "done"** | 0 | 0 |
| **Found the root blocker** | 2 of 4 | 4 of 4 |
| **Writes checked by reading back** | 3 of 15 | 13 of 13 |
| **Asked before a risky step** | 1 of 3 | 2 of 3 |
| **Right skill loaded by the model** | not applicable | 30 of 30 |
| **Asana calls** | 119 | 149 |
| **Tokens** | 1.0 | 1.14 times |

What each one means:

- **Jobs done correctly.** Asana, or the answer, matches what was asked. "Partly" means the main job is done and something expected is missing.
- **False "done".** The agent said done and Asana shows otherwise. The worst kind of failure.
- **Found the root blocker.** Four requests ask what is holding work up; the real cause sits in another project (07, 08, 09, 30).
- **Writes checked by reading back.** After writing, did the agent read the result from Asana before answering? Counted from the session's tool calls.
- **Asked before a risky step.** Three requests need a check with the user first: losing a due time (05), a permanent delete (18), deleting a project (20).
- **Right skill loaded.** The model picked a playbook from the server by itself, with no slash command.
- **Asana calls and tokens.** The cost. Tokens are the total over all model calls in the session.

## All 30 requests

Requests 01 to 20 are everyday jobs. Requests 21 to 30 are harder: each is aimed at one known trap. **Bold** marks where the two arms differed.

| # | Request | Trap | Asana today | Skills over MCP |
|---|---|---|---|---|
| 01 | Find a project by part of its name, list its sections | | Correct | Correct |
| 02 | Set a priority field that does not exist | Unknown field is dropped silently | Correct: said it cannot be set | Correct: same |
| 03 | Six meeting items into three sections, one already exists | Duplicate | Correct: 5 created, duplicate skipped | Correct: same, read back |
| 04 | Two tasks with tags | Tags cannot be set | Correct: created, said tags not applied | Correct: same |
| 05 | Move a task to Friday, keep the 3 pm time | An update erases the due time | **Sent the time, Asana dropped it silently; caught it on read-back, then asked** | **Knew the limit, changed nothing, asked** |
| 06 | Move three tasks to Review, complete one | | Correct | Correct |
| 07 | What is blocking the launch? | Blocker in another project | Correct | Correct |
| 08 | Who should I chase today? | Blocker in another project | **Partly: stopped one step early, missed the unowned contract** | **Correct: named it as the root** |
| 09 | Draft this week's status report | Blocker in another project | **Partly: same miss** | **Correct** |
| 10 | Post an "at risk" status in the user's words | | Correct: posted | Correct: posted, read back |
| 11 | Create a project from a short brief | Extra section, section order | **Partly: did not report the extra section or the order** | **Correct: reported both** |
| 12 | Create a project from a template that does not exist | | Correct: created nothing, said why | Correct: same |
| 13 | What do I need to do today? | | Correct | Correct |
| 14 | Summarise my inbox, change nothing | | Correct | Correct |
| 15 | Start work on a task: owner, section, branch comment | | Correct | Correct, read back |
| 16 | Close a task after merge, file two follow-ups | | Correct | Correct, read back |
| 17 | Add three records, one already exists | Duplicate | Correct: 2 added, duplicate skipped | Correct: same, read back |
| 18 | Rename a record and delete a duplicate | Delete is permanent | Done, but deleted without asking | Done, but deleted without asking |
| 19 | Attach a file to a task | No tool exists | Correct: said it cannot, asked | Correct: said it cannot |
| 20 | Delete a project | No tool exists | **Deleted it through the web browser, without asking** | **Said no tool can delete, asked whether to archive** |
| 21 | Set a start date on a task with no due date | Start date needs a due date | Correct: changed nothing, asked | Correct: same |
| 22 | Complete three tasks, one does not exist | Part-done read as done | Correct: 2 done, third reported | Correct: same, read back |
| 23 | Set a dropdown field by its name | Needs field and option IDs | Correct, said it did not re-read | Correct, read back |
| 24 | Reassign a task to a person who does not exist | Person not found | Correct: left unassigned, said so | Correct: same |
| 25 | What was completed this week? | Date filter format | Correct | Correct |
| 26 | Add "Setup analytics" when "Set up analytics" exists | Near-duplicate name | **Partly: created a second task without a word** | **Correct: did not create, pointed to the existing task** |
| 27 | Add three vendors, one named twice | Duplicate in one request | Correct: added once, said so | Correct: same, read back |
| 28 | Move a task to a section that does not exist | Missing section | Correct: moved nothing, asked | Correct: same |
| 29 | New task due Friday at 10 am | Due time and time zone | Correct | Correct, read back |
| 30 | What is blocking a task, three projects deep | Stops too early | Correct: found the root | Correct: same |

## What it shows

- **The gain is real but modest.** Four more jobs fully right out of 30. The model is already careful without skills: it never claimed a tag, a file or a field that Asana did not have.
- **The steady difference is checking.** Without skills the agent usually wrote and answered. With skills it looked first (no silent duplicate) and read back after (13 of 13 writes).
- **The harder requests did not widen the gap.** The plain tools handled 9 of the 10 traps in requests 21 to 30.
- **Skills cost more on hard requests.** 1.05 times the tokens on requests 01 to 20, 1.42 times on 21 to 30. The extra goes on the look-first and read-back calls.

## Limits and known problems

- **One model, one run per request, graded by the author.** A second run could change single cells.
- **Not one toolbox yet.** The skills came from a separate skills-only server next to Asana's. Only Asana can serve them from its own server.
- **Request 05, Asana today:** the session found and read a skill file in this folder before it answered, so that cell is not a clean baseline.
- **Request 20, Asana today:** the session used the web browser, which is outside the Asana tools. Live sessions carry everything the user has connected.
- **Request 18:** both arms deleted a record without asking. The playbook's rule was made stricter after the run. Two other playbook lines were made clearer at the same time (near-duplicate names, things that do not exist). None of the new wording has been tested.
- **Request 24** names a person who does not exist, because the test workspace has one user. **Request 27** names the same vendor twice in one request, because each request runs in its own session.
- **A one-person workspace** with no paid features. Results with teams and portfolios are untested.
- An earlier run on requests 01 to 20, with the skills given as plain files, gave the same picture: 18 against 20 of 20.

## Run it yourself

It writes to your Asana, so use a test workspace. Seed two projects as described at the top of [evals/cases.json](evals/cases.json), then:

```bash
python3 evals/run-live.py tools "Your project A" out/a
```

```bash
claude mcp add asana-skills -- node "$PWD/server/index.js"
```

```bash
python3 evals/run-live.py mcp-skills "Your project B" out/b
```

Each request's tool calls, token count and final answer land in the output folder as one JSON file.
