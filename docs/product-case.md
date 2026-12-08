# Why this exists

| Step | Answer |
|---|---|
| **Goal** | More Asana jobs finished correctly on the first try from Claude Code |
| **User** | A developer in Claude Code with Asana connected |
| **Problem** | The tools exist, but the agent guesses how to use them, and some writes fail with no error |
| **Diagnosis** | Jobs are lost in three places a skill can fix: finding the right object, choosing the right tools, checking the write landed. A skill cannot fix connecting or missing tools |
| **Options** | A) do nothing. B) Asana fixes the tools. C) skills in a repo. D) skills served by Asana's own server |
| **Trade-off** | B is the real fix, but only Asana can do it. D reaches everyone, but only Asana can do it. C is cheap and needs no permission, but only helps people who install it |
| **Decision** | Build C. Include a working example of D |
| **Measurement** | The same 20 requests, run with the tools only and with skills, graded by reading Asana back. See [evals/results.md](../evals/results.md) |

## What the skills are built on

Each trap in a playbook was seen in a live test against the Asana MCP server (V2) in December 2026:

- Changing a due date erases an existing due time; the update tool has no time field.
- An unknown field is ignored and the tool still reports success.
- "Updated 0 of 1" is returned with an empty failure list.
- Tags cannot be set on create or update.
- The status overview tool searches by keyword, so it misses a blocker in another project.
- Dependency names come back as IDs only.

## What this does not do

It does not change Asana's server. Missing tools stay missing; the skills say so and give the closest safe option. The real fix for silent failures is on the server.

## Two ways to deliver the same skills

1. **Plugin.** The `skills/` folder, installed into Claude Code. Works today.
2. **Skills over MCP.** `server/` serves the same folder through the MCP Skills extension (`io.modelcontextprotocol/skills`). It is an example of the native route: if Asana added this to its own server, every connected client would get the playbooks with no install.
