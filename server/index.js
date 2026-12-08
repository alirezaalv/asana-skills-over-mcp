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

function handle(method, params = {}) {
  const { skills, files } = catalogue();
  switch (method) {
    case "initialize":
      return { protocolVersion: params.protocolVersion || "2026-07-28", capabilities, serverInfo,
        instructions: "Playbooks for the Asana MCP server. Connect the Asana server separately; this server has no tools." };
    case "server/discover":
      return { capabilities, serverInfo };
    case "ping":
      return {};
    case "skills/list":
      return { resultType: "complete", skills, ttlMs: 60000, cacheScope: "server" };
    case "skills/get": {
      const skill = skills.find((s) => s.uri === params.uri);
      if (!skill) throw { code: -32602, message: `Unknown skill: ${params.uri}` };
      return { skill };
    }
    case "resources/list":
      return { resources: [...files.keys()].map((uri) => ({ uri, name: uri.replace("skill://", ""), mimeType: MIME[path.extname(uri)] || "text/plain" })) };
    case "resources/read": {
      const abs = files.get(params.uri);
      if (!abs) throw { code: -32602, message: `Unknown resource: ${params.uri}` };
      return { contents: [{ uri: params.uri, mimeType: MIME[path.extname(abs)] || "text/plain", text: fs.readFileSync(abs, "utf8") }] };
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
