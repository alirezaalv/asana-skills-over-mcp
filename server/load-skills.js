// Reads the skills in ../skills from disk. Used by the example server and by the checks. No dependencies.
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const SKILLS_DIR = path.join(ROOT, "skills");

function parseFrontmatter(text) {
  const m = text.match(/^---\n([\s\S]*?)\n---\n?/);
  if (!m) return { frontmatter: null, body: text };
  const fm = {};
  for (const line of m[1].split("\n")) {
    const i = line.indexOf(":");
    if (i < 1) continue;
    let v = line.slice(i + 1).trim();
    if (v === "true") v = true;
    else if (v === "false") v = false;
    fm[line.slice(0, i).trim()] = v;
  }
  return { frontmatter: fm, body: text.slice(m[0].length) };
}

function walk(dir, base = dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walk(p, base) : [path.relative(base, p).split(path.sep).join("/")];
  }).sort();
}

function loadSkills() {
  return fs.readdirSync(SKILLS_DIR).sort().filter((d) => fs.existsSync(path.join(SKILLS_DIR, d, "SKILL.md"))).map((dir) => {
    const root = path.join(SKILLS_DIR, dir);
    const text = fs.readFileSync(path.join(root, "SKILL.md"), "utf8");
    return { dir, root, text, files: walk(root), ...parseFrontmatter(text) };
  });
}

const tokens = (s) => Math.round(s.length / 4); // rough estimate: 4 characters per token

module.exports = { ROOT, SKILLS_DIR, loadSkills, parseFrontmatter, tokens };
