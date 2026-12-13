import assert from "node:assert/strict";
import { existsSync, statSync } from "node:fs";
import nextConfig from "../next.config.ts";

assert.equal(
  nextConfig.output,
  "export",
  "next.config output must stay 'export' so Cloudflare Pages stays a static site",
);

if (!existsSync("out/index.html")) {
  console.error("static export guard expected out/index.html. Run npm run build first.");
  process.exit(1);
}

const offenders: string[] = [];

function flag(path: string, kind: "dir" | "file") {
  if (!existsSync(path)) return;
  const stat = statSync(path);
  if (kind === "dir" && stat.isDirectory()) offenders.push(path + "/");
  if (kind === "file" && stat.isFile()) offenders.push(path);
}

// `out/functions` and `out/_worker.js` would ship inside the Pages output.
// A root `functions/` or `_worker.js` is compiled by Pages even when the
// output directory is `out`. Either one is a Worker, which this site does not use.
flag("out/functions", "dir");
flag("out/_worker.js", "file");
flag("functions", "dir");
flag("_worker.js", "file");

if (offenders.length > 0) {
  console.error("Pages Functions or a worker are not allowed:");
  for (const path of offenders) console.error(`  ${path}`);
  process.exit(1);
}

console.log("static export guard passed");
