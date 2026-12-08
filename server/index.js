#!/usr/bin/env node
// Example: serve the skills in ../skills through the MCP Skills extension (io.modelcontextprotocol/skills).
// It has no Asana tools and never sees an Asana token. It only hands out the playbooks.
// Transport: stdio, one JSON-RPC message per line. No dependencies.
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const readline = require("readline");
const { loadSkills } = require("./load-skills");

const EXT = "io.modelcontextprotocol/skills";
const MIME = { ".md": "text/markdown", ".json": "application/json", ".txt": "text/plain" };

function catalogue() {
  const files = new Map(); // uri -> absolute path
  const skills = loadSkills().map((s) => {
    const resources = s.files.map((f) => {
      const abs = path.join(s.root, f);
      const buf = fs.readFileSync(abs);
      const uri = `skill://${s.dir}/${f}`;
      files.set(uri, abs);
      return { uri, digest: "sha256:" + crypto.createHash("sha256").update(buf).digest("hex"), size: buf.length };
    });
    return { uri: `skill://${s.dir}/SKILL.md`, frontmatter: s.frontmatter, resources };
  });
  return { skills, files };
}

const capabilities = { resources: {}, extensions: { [EXT]: {} } };
const serverInfo = { name: "asana-skills", version: "0.1.0" };

const VERSION = "2026-07-28"; // MCP revision that carries server/discover and the stateless model
const INSTRUCTIONS = "Playbooks for the Asana MCP server. Connect the Asana server separately; this server has no tools.";

// 2026-07-28 results all carry resultType, a cache hint and the server's identity.
const modern = (result) => ({ resultType: "complete", ...result, ttlMs: 60000, cacheScope: "public",
  _meta: { "io.modelcontextprotocol/serverInfo": serverInfo } });

function handle(method, params = {}) {
  const { skills, files } = catalogue();
  switch (method) {
    case "server/discover":
      return modern({ supportedVersions: [VERSION], capabilities, instructions: INSTRUCTIONS });
    case "initialize": // older clients only; skills need the 2026-07-28 route above
      return { protocolVersion: params.protocolVersion || VERSION, capabilities, serverInfo, instructions: INSTRUCTIONS };
    case "ping":
      return {};
    case "skills/list":
      return modern({ skills });
    case "skills/get": {
      const skill = skills.find((s) => s.uri === params.uri);
      if (!skill) throw { code: -32602, message: `Unknown skill: ${params.uri}` };
      return modern({ skill });
    }
    case "resources/list":
      return modern({ resources: [...files.keys()].map((uri) => ({ uri, name: uri.replace("skill://", ""), mimeType: MIME[path.extname(uri)] || "text/plain" })) });
    case "resources/read": {
      const abs = files.get(params.uri);
      if (!abs) throw { code: -32602, message: `Unknown resource: ${params.uri}` };
      return modern({ contents: [{ uri: params.uri, mimeType: MIME[path.extname(abs)] || "text/plain", text: fs.readFileSync(abs, "utf8") }] });
    }
    default:
      throw { code: -32601, message: `Method not found: ${method}` };
  }
}

if (require.main === module) {
  readline.createInterface({ input: process.stdin }).on("line", (line) => {
    if (!line.trim()) return;
    let msg;
    try { msg = JSON.parse(line); } catch { return; }
    if (msg.id === undefined) return; // a notification: nothing to answer
    let out;
    try { out = { jsonrpc: "2.0", id: msg.id, result: handle(msg.method, msg.params) }; }
    catch (e) { out = { jsonrpc: "2.0", id: msg.id, error: { code: e.code || -32603, message: e.message || "Internal error" } }; }
    process.stdout.write(JSON.stringify(out) + "\n");
  });
}

module.exports = { handle };
