# Skills over MCP for Asana: an MVP

A working example of Asana's MCP server handing out its own playbooks, and a 30-request test of what changes when it does.

> Unofficial community project. Not made or endorsed by Asana.

## The idea

- Asana's MCP server gives an agent 44 tools and no guidance. The agent has to guess how to combine them, and some tools drop data with no error.
- MCP now lets a **server hand out skills**: one-page playbooks, one per job. This is called Skills over MCP ([Anthropic's announcement](https://claude.com/resources/articles/skills-over-mcp-tasks-and-more)). Users install nothing.
- This repo shows what happens if Asana's server did that: 10 playbooks, a small server that serves them, and a side-by-side test.

## The result

The same 30 requests, run in Claude Code with the Asana tools only and again with the skills served over MCP. Every result was checked by reading Asana back.

| | Asana today (tools only) | With Skills over MCP |
|---|---|---|
| Jobs done correctly | 26 of 30 | **30 of 30** |
| False "done" | 0 | 0 |
| Writes checked by reading back | 3 of 15 | 13 of 13 |
| Asked before a risky step | 1 of 3 | 2 of 3 |
| Asana calls | 119 | 149 |
| Tokens | 1.0 | 1.14 times |

**The gain is modest.** The model is already careful; the skills make it look first and check after. Without them it missed a blocker in another project twice, created a silent duplicate, and did not report an extra section.

All 30 requests, what each metric means, and the limits: **[RESULTS.md](RESULTS.md)**.

## Try it

You need Claude Code 2.1.331 or later with Asana connected ([how to connect](skills/setup/SKILL.md)).

```bash
git clone https://github.com/alirezaalv/asana-skills-over-mcp
```

```bash
claude mcp add asana-skills -- node "$PWD/asana-skills-over-mcp/server/index.js"
```

```bash
claude
```

Type `/asana-skills:` to see the playbooks, or just ask for Asana work ("What is blocking the launch in the Atlas project?"). Claude loads the matching playbook by itself. This works in an interactive session, not in `claude -p`.

**Without the server:** the same playbooks install as a plugin. In Claude Code run `/plugin marketplace add alirezaalv/asana-skills-over-mcp`, then `/plugin install asana-skills@asana-skills-over-mcp`.

## How it works

```
Today, with this repo                   What Asana could ship

Claude Code                             Claude Code
  |-- Asana MCP server    44 tools        |-- Asana MCP server    44 tools
  |-- server/ (this repo) 10 playbooks                            + 10 playbooks
```

The server in [server/](server/) is about 80 lines with no dependencies. It has no Asana tools and never sees a token. It only answers two questions: "which skills do you have?" and "give me this file".

## The playbooks

Each one has the same parts: when to use it, which tools, the steps, the traps, how to check the result. All share one rule: **read the result back before saying "done".**

| Skill | Job | Main trap it handles |
|---|---|---|
| `asana-basics` | Find things; any job with no closer skill | An unknown field is ignored silently |
| `capture-tasks` | Notes or code TODOs into tasks | Tags cannot be set; duplicates |
| `update-tasks-safely` | Dates, owner, section, completion | Changing a date erases the due time |
| `triage-blockers` | "What is blocking the launch?" | A blocker in another project is missed |
| `status-report` | Write and post a weekly status | Posting words the user has not seen |
| `plan-project` | A brief or a template into a project | Extra section; section order |
| `catch-up` | My tasks and inbox | Completed tasks mixed in |
| `dev-workflow` | Keep a task in step with a branch and pull request | Marking done before checking |
| `tables-and-records` | Tables and records | Delete is permanent |
| `setup` | Connect Claude Code to Asana (run by the user) | |

Together they cover all 44 tools ([docs/tool-map.md](docs/tool-map.md)). The list of skills costs about 500 tokens in every session. One playbook, 500 to 750 tokens, loads only when its job comes up.

## What Asana would need to do

1. **Declare the skills extension** on `mcp.asana.com` and answer two requests: list the skills, and return a file.
2. **Serve about ten small text files.** The ones in [skills/](skills/) are a starting point.
3. **Keep them in step with the tools.** `npm test` here fails if a playbook names a tool that does not exist.

No tool has to change. The better fix for silent failures is still in the tools themselves: skills work around them, they do not remove them.

## Why

| Step | Answer |
|---|---|
| **Goal** | More Asana jobs finished correctly on the first try by an agent |
| **User** | A developer in Claude Code with Asana connected |
| **Problem** | The tools exist, but the agent guesses how to use them, and some writes fail with no error |
| **Diagnosis** | Jobs are lost in three places a playbook can fix: finding the right object, choosing the tools, checking the write landed |
| **Options** | A) do nothing. B) fix the tools. C) playbooks users install. D) playbooks served by Asana's server |
| **Trade-off** | B is the real fix but slow. C helps only people who install it. D reaches every connected client with no install, and only Asana can do it |
| **Decision** | Show D working, with C as the way to use it today |
| **Measurement** | 30 requests, with and without, graded by reading Asana back |

## Limits

- One model, one run per request, graded by the author.
- The skills are served from a separate server here, not from Asana's.
- Skills over MCP is in public beta. This was tested in Claude Code only.
- Whether Asana's users want this is not proven. The test shows what it does, not how many people ask for it.

## In this repo

| Path | What it is |
|---|---|
| `RESULTS.md` | The 30 requests, side by side |
| `skills/` | The 10 playbooks |
| `server/` | The Skills over MCP example server |
| `evals/` | The 30 requests and the script that runs them |
| `scripts/` | Checks (`npm test`), and the shared rules copied into every playbook |
| `docs/tool-map.md` | Which playbook covers which tool |
| `.claude-plugin/` | Plugin files |

MIT licence.
