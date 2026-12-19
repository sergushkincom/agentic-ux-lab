import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

// Fails a pull request if a visit would leave the static export:
// middleware or proxy, a route marked force-dynamic, or image optimization
// left on. Source scan only. No install and no build.
const root = process.cwd();
const errors = [];
const skipDirs = new Set([".git", ".next", "node_modules", "out"]);
const codeExts = new Set([".cjs", ".cts", ".js", ".jsx", ".mjs", ".mts", ".ts", ".tsx"]);
const configNames = ["next.config.ts", "next.config.mts", "next.config.js", "next.config.mjs", "next.config.cjs"];

const middlewareNames = ["middleware", "proxy"];
const middlewareExts = [".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs"];
for (const dir of ["", "src"]) {
  for (const name of middlewareNames) {
    for (const ext of middlewareExts) {
      const file = path.join(root, dir, `${name}${ext}`);
      if (existsSync(file)) {
        errors.push(`${path.relative(root, file)} runs on every visit. Remove it.`);
      }
    }
  }
}

function walk(dir, files = []) {
  if (!existsSync(dir)) return files;
  for (const entry of readdirSync(dir)) {
    if (skipDirs.has(entry)) continue;
    const full = path.join(dir, entry);
    const stat = statSync(full);
    if (stat.isDirectory()) walk(full, files);
    else files.push(full);
  }
  return files;
}

const files = walk(root);
const forceDynamic = /\bforce-dynamic\b/;

for (const file of files) {
  const rel = path.relative(root, file);
  if (rel === path.join("scripts", "cost-guard.mjs")) continue;
  if (!codeExts.has(path.extname(file))) continue;
  const text = readFileSync(file, "utf8");
  if (forceDynamic.test(text)) {
    errors.push(`${rel} sets force-dynamic, which renders on the server.`);
  }
}

const configFile = configNames.map((name) => path.join(root, name)).find((file) => existsSync(file));
if (!configFile) {
  errors.push("No next.config file found. Image optimization cannot be checked.");
} else {
  const config = readFileSync(configFile, "utf8");
  const unoptimized = /unoptimized\s*:\s*true/.test(config);
  if (!unoptimized) {
    errors.push(
      `${path.relative(root, configFile)} must set images.unoptimized to true. Image optimization needs a server.`,
    );
  }
}

if (errors.length > 0) {
  console.error("Cost guard failed:");
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log("Cost guard passed. No middleware, proxy, force-dynamic, or unguarded image optimization.");
