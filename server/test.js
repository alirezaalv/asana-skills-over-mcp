#!/usr/bin/env node
// Starts the example server as a real process and checks what a client would see.
const { spawn } = require("child_process");
const crypto = require("crypto");
const path = require("path");
const assert = require("assert");
const { loadSkills } = require("./load-skills");

const child = spawn(process.execPath, [path.join(__dirname, "index.js")]);
let buf = ""; const waiting = new Map(); let id = 0;
child.stdout.on("data", (d) => {
  buf += d; let i;
  while ((i = buf.indexOf("\n")) >= 0) { const m = JSON.parse(buf.slice(0, i)); buf = buf.slice(i + 1); waiting.get(m.id)(m); }
});
const call = (method, params) => new Promise((res) => { waiting.set(++id, res); child.stdin.write(JSON.stringify({ jsonrpc: "2.0", id, method, params }) + "\n"); });

(async () => {
  const init = (await call("initialize", {})).result;
  assert(init.capabilities.extensions["io.modelcontextprotocol/skills"], "extension declared");
  assert(init.capabilities.resources, "resources declared");

  const list = (await call("skills/list")).result.skills;
  const onDisk = loadSkills();
  assert.strictEqual(list.length, onDisk.length, "every skill is listed");

  let files = 0;
  for (const s of list) {
    assert(s.uri.endsWith(`/${s.frontmatter.name}/SKILL.md`), "last path segment equals the name");
    assert(s.frontmatter.description, "has a description");
    const got = (await call("skills/get", { uri: s.uri })).result.skill;
    assert.strictEqual(got.uri, s.uri);
    for (const r of s.resources) {
      const text = (await call("resources/read", { uri: r.uri })).result.contents[0].text;
      const b = Buffer.from(text);
      assert.strictEqual(b.length, r.size, `size matches for ${r.uri}`);
      assert.strictEqual("sha256:" + crypto.createHash("sha256").update(b).digest("hex"), r.digest, `hash matches for ${r.uri}`);
      files++;
    }
  }
  assert.strictEqual((await call("skills/get", { uri: "skill://nope/SKILL.md" })).error.code, -32602, "unknown skill is an error");
  console.log(`server ok: ${list.length} skills, ${files} files, sizes and hashes match`);
  child.kill();
})().catch((e) => { console.error(e.message); child.kill(); process.exit(1); });
