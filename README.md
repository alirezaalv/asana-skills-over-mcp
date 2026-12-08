# Asana skills for the Asana MCP server

Nine short playbooks that teach Claude Code how to do common Asana jobs with the Asana MCP server (V2, 44 tools), plus a small example of serving those playbooks through "Skills over MCP".

> Unofficial community project. Not made or endorsed by Asana.

## The idea in three lines

- The Asana tools work, but an agent has to guess how to combine them, and some of them drop data with no error.
- A **skill** is a one-page playbook for one job: which tools, in what order, which traps, how to check the result.
- Every playbook shares one rule: **read the result back before saying "done".**

## Quick start

1. **Connect Claude Code to Asana.** Asana needs a one-time app registration. Steps: [skills/setup/SKILL.md](skills/setup/SKILL.md).
2. **Install the skills.** In Claude Code:

   ```
   /plugin marketplace add alirezaalv/asana-skills-over-mcp
   /plugin install asana-skills@asana-skills-over-mcp
   ```

3. **Ask for Asana work as usual.** Claude picks the matching skill by itself. For example: "What is blocking the launch in the Atlas project?"

## The skills

| Skill | Use it for | Main trap it handles |
|---|---|---|
| `asana-basics` | Finding things; any job with no closer skill | An unknown field is ignored silently |
| `capture-tasks` | Notes or code TODOs into tasks | Tags cannot be set; duplicates |
| `update-tasks-safely` | Dates, owner, section, completion | Changing a date erases the due time |
| `triage-blockers` | "What is blocking the launch?" (read only) | A blocker in another project is missed |
| `status-report` | A weekly status, posted after you approve | Posting without showing the text |
| `plan-project` | A brief or a template into a project | Extra section; team not inherited |
| `catch-up` | My tasks and inbox | Completed tasks mixed in |
| `dev-workflow` | Keeping a task in step with a branch and pull request | Marking done before checking |
| `tables-and-records` | Tables and records | Delete is permanent |
| `setup` | Connecting Claude Code to Asana (you run it: `/asana-skills:setup`) | |

Together they cover all 44 tools: [docs/tool-map.md](docs/tool-map.md).

## Two ways to deliver the same skills

```
              skills/   (one folder, the source of truth)
                 |
      +----------+-----------+
      |                      |
   Plugin               Skills over MCP
   (use this)           (example)
      |                      |
      +----------+-----------+
                 |
     Asana MCP server (unchanged)
```

**Plugin.** The quick start above. Works today.

**Skills over MCP.** This is an MCP extension where the *server* hands out the skills, so users install nothing. Only Asana can add that to its own server. [server/](server/) is a small working example of it: about 70 lines, no dependencies, no Asana tools, and it never sees a token. To try it:

```bash
claude mcp add asana-skills -- node /path/to/asana-skills-over-mcp/server/index.js
```

It needs Claude Code 2.1.331 or later and an interactive session (not `claude -p`).

## Does it help?

20 requests, each run twice by a fresh agent in a private Asana sandbox: with the tools only, and with the tools plus skills. Every write was checked by reading Asana back.

| | Tools only | With skills |
|---|---|---|
| Correct | 18 of 20 | 20 of 20 |
| False "done" | 0 | 0 |
| Tokens | 1.0 | 1.05 times |

**The gain is modest.** The model was already honest without skills. Skills made it dig deeper (it found a blocker in another project that the plain run missed), read back what it created, and ask before posting. One model, one run each, graded by the author. Full table and limits: [evals/results.md](evals/results.md).

## Context cost

| What | Loaded when | Size |
|---|---|---|
| The list of skills | Always | About 500 tokens |
| One playbook | Only when its job comes up | 500 to 700 tokens |
| Reference files | Only when a playbook points to one | Rare |

Each playbook is complete on its own, so one job loads one skill. Numbers per skill: [docs/context-budget.md](docs/context-budget.md).

## What has been checked

| Check | Status |
|---|---|
| Format, size limits, tool names, 44 of 44 tools covered (`npm test`) | Passes |
| Claude Code plugin validator | Passes |
| Install from the marketplace file, skills visible in Claude Code | Checked from a local copy |
| Skills against live Asana (20 requests) | Checked, see above |
| Example server: lists every skill, file sizes and hashes match | Passes |
| Example server connects in Claude Code | Checked |
| Skills from the example server showing in the `/` menu | **Not checked yet** |
| Other agents and other skill installers | **Not checked** |

## What is in this repo

| Path | What it is |
|---|---|
| `skills/` | The playbooks. This is the product |
| `server/` | The Skills over MCP example, and its test |
| `evals/` | The 20 test requests and the results |
| `docs/` | Why this exists, the tool map, the context budget |
| `scripts/` | Checks, and the shared rules copied into every skill |
| `.claude-plugin/` | Plugin and marketplace files |

## Changing a skill

```bash
npm test
```

- Shared rules live in `scripts/core-rules.md`. Run `npm run sync` to copy them into every skill.
- `docs/tool-map.md` and `docs/context-budget.md` are generated by the check. Do not edit them by hand.
- A playbook must stay under 75 lines and about 750 tokens. The check fails otherwise.

## Limits

- The skills do not change Asana's server. Missing tools stay missing (attach a file, tags, a due time on an existing task). The skills say so and offer the closest safe option.
- Tool behaviour was observed in December 2026 and can change.
- Background and reasoning: [docs/product-case.md](docs/product-case.md).

## Licence

MIT
