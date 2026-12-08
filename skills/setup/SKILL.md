---
name: setup
description: Connect Claude Code to the Asana MCP server. Run this once before using the other Asana skills.
disable-model-invocation: true
license: MIT
---

# Connect Claude Code to Asana

Asana does not register clients automatically, so each person creates their own app once. Walk the user through these steps. Never ask them to paste the client secret into the chat.

1. Open https://app.asana.com/0/my-apps and choose **Create new app**. Pick the type **MCP app**.
2. In the app's **OAuth** tab, add this redirect URL: `http://localhost:8080/callback`
3. In **Manage distribution**, choose the workspace to allow, and save.
4. Copy the client ID. In a terminal run:

   ```bash
   claude mcp add --transport http --client-id YOUR_CLIENT_ID --client-secret --callback-port 8080 asana https://mcp.asana.com/v2/mcp
   ```

   Claude Code asks for the client secret with hidden input.
5. A browser opens. Sign in to Asana, pick the workspace, and allow access.
6. Check it: ask "Show my Asana tasks due this week".

## If it fails

| Problem | Cause |
|---|---|
| "This app is not available to your workspace" | Step 3 was skipped |
| Redirect error | The URL in step 2 does not match exactly, or port 8080 is in use |
| An object is not found | It is in another workspace. One connection covers one workspace |
| Admin block | On Enterprise plans an admin can block MCP clients. Ask the admin |

Source: developers.asana.com/docs/connecting-mcp-clients-to-asanas-v2-server
