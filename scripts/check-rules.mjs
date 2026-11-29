import { execFileSync } from "node:child_process";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

// Source-level rules that need no build. RULES_ROOT lets the checks run
// against another tree to prove they fail on a known-bad input.
const root = path.resolve(process.env.RULES_ROOT ?? ".");
const errors = [];

const ACCENT = "#39ff88";
const sourceFiles = [];
async function walk(directory) {
  let entries;
  try {
    entries = await readdir(directory, { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) await walk(file);
    else if (/\.(css|astro|ts|mjs)$/.test(entry.name)) sourceFiles.push(file);
  }
}
await walk(path.join(root, "src"));

// The accent is the original green. Any other value needs an owner decision.
let accentDeclarations = 0;
for (const file of sourceFiles) {
  const text = await readFile(file, "utf8");
  for (const match of text.matchAll(/--accent\s*:\s*([^;}\n]+)/g)) {
    accentDeclarations += 1;
    if (match[1].trim().toLowerCase() !== ACCENT)
      errors.push(
        `${path.relative(root, file)}: --accent is ${match[1].trim()}; keep ${ACCENT} (changing the accent needs the owner's decision)`,
      );
  }
}
if (accentDeclarations === 0)
  errors.push(`src: no --accent declaration found; expected ${ACCENT}`);

// One deployment path: the existing GitHub Pages workflow.
const workflowDirectory = path.join(root, ".github", "workflows");
let workflows = [];
try {
  workflows = (await readdir(workflowDirectory)).sort();
} catch {
  errors.push(".github/workflows: missing");
}
if (workflows.join() !== "deploy.yml")
  errors.push(
    `.github/workflows holds [${workflows.join(", ")}]; expected only deploy.yml (a second deployment path needs an architecture decision)`,
  );
if (workflows.includes("deploy.yml")) {
  const deploy = await readFile(path.join(workflowDirectory, "deploy.yml"), "utf8");
  if (!deploy.includes("actions/deploy-pages"))
    errors.push("deploy.yml: must publish with actions/deploy-pages");
  if (/gh-pages|peaceiris|JamesIves/.test(deploy))
    errors.push("deploy.yml: gh-pages style publishing is not allowed");
}
for (const stray of ["_config.yml", path.join("public", "_config.yml")]) {
  try {
    await readFile(path.join(root, stray));
    errors.push(`${stray}: Jekyll configuration is not allowed`);
  } catch {}
}
try {
  const tracked = execFileSync("git", ["-C", root, "ls-files", "dist"], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"],
  }).trim();
  if (tracked) errors.push("dist: build output must not be tracked (no manual dist publication)");
} catch {}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(`rules ok: accent ${ACCENT} (${accentDeclarations} declaration), single deploy workflow`);
