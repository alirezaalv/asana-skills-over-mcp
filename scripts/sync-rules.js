#!/usr/bin/env node
// Copies scripts/core-rules.md into every skill, between the core-rules markers.
// Each skill stays complete on its own, so an agent never has to load two.
const fs = require("fs");
const path = require("path");
const { ROOT, loadSkills } = require("../server/load-skills");

const rules = fs.readFileSync(path.join(__dirname, "core-rules.md"), "utf8").trim();
const START = "<!-- core-rules:start -->";
const END = "<!-- core-rules:end -->";
const check = process.argv.includes("--check");
let stale = 0;

for (const s of loadSkills()) {
  const a = s.text.indexOf(START);
  const b = s.text.indexOf(END);
  if (a < 0 || b < 0) continue;
  const next = s.text.slice(0, a + START.length) + "\n" + rules + "\n" + s.text.slice(b);
  if (next !== s.text) {
    stale++;
    if (!check) fs.writeFileSync(path.join(s.root, "SKILL.md"), next);
  }
}
if (check && stale) { console.error(`${stale} skill(s) have stale core rules. Run: npm run sync`); process.exit(1); }
console.log(check ? "core rules in sync" : `core rules written to ${stale} skill(s)`);
