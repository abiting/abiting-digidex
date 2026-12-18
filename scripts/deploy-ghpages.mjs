// Pushes the built dist/ghpages folder to the "gh-pages" branch as a single fresh commit.
// Requires: SITE_URL=<public url> pnpm build:ghpages  (run first), and push access to origin.
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dir = path.resolve(root, "dist/ghpages");
if (!fs.existsSync(path.join(dir, "index.html"))) {
  console.error("dist/ghpages not found. Run: SITE_URL=<url> pnpm build:ghpages");
  process.exit(1);
}
const sh = cmd => execSync(cmd, { cwd: dir, stdio: "inherit" });
sh("git init -q -b gh-pages");
sh('git -c user.name="Abiting DigiDex deploy" -c user.email="deploy@users.noreply.github.com" add -A');
sh('git -c user.name="Abiting DigiDex deploy" -c user.email="deploy@users.noreply.github.com" commit -qm "deploy: gh-pages build"');
sh("git push -f origin gh-pages");
console.log("\nPushed to origin/gh-pages. In GitHub: Settings -> Pages -> Source = 'Deploy from a branch', Branch = gh-pages / (root).");
