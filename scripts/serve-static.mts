import { createServer, type ServerResponse } from "node:http";
import { existsSync, statSync, createReadStream, openSync, readSync, closeSync } from "node:fs";
import { extname, join, resolve, sep } from "node:path";

const root = resolve("out");

if (!existsSync(join(root, "index.html"))) {
  console.error("The static site is missing. Run npm run build first.");
  process.exit(1);
}

const args = process.argv.slice(2);

function flag(name: string, fallback: string): string {
  const index = args.indexOf(name);
  const value = index === -1 ? undefined : args[index + 1];
  return value && !value.startsWith("--") ? value : fallback;
}

const hostname = flag("--hostname", "127.0.0.1");
const port = Number(flag("--port", process.env.PORT ?? "3000"));

const types: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
  ".avif": "image/avif",
  ".woff2": "font/woff2",
  ".wasm": "application/wasm",
  ".map": "application/json; charset=utf-8",
};

const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function contentType(file: string): string {
  const known = types[extname(file)];
  if (known) return known;
  // The build-time Open Graph image is written as `opengraph-image` with no extension.
  const handle = openSync(file, "r");
  try {
    const header = Buffer.alloc(8);
    const read = readSync(handle, header, 0, 8, 0);
    if (read === 8 && header.equals(PNG)) return "image/png";
  } finally {
    closeSync(handle);
  }
  return "application/octet-stream";
}

function insideRoot(file: string): boolean {
  return file === root || file.startsWith(root + sep);
}

function asFile(file: string): string | null {
  if (!insideRoot(file) || !existsSync(file)) return null;
  const stat = statSync(file);
  if (stat.isFile()) return file;
  if (stat.isDirectory()) {
    const index = join(file, "index.html");
    if (existsSync(index) && statSync(index).isFile()) return index;
  }
  return null;
}

function fileFor(pathname: string): string | null {
  let decoded: string;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return null;
  }
  if (decoded.includes("\0")) return null;

  const relative = decoded.replace(/^\/+/, "").replace(/\/+$/, "");
  const candidate = resolve(root, relative);
  if (!insideRoot(candidate)) return null;

  const direct = asFile(candidate);
  if (direct) return direct;

  if (extname(candidate) === "") {
    const html = asFile(`${candidate}.html`);
    if (html) return html;
  }

  return null;
}

function send(response: ServerResponse, status: number, file: string | null, method: string) {
  if (!file) {
    const missing = fileFor("/404");
    if (missing) {
      response.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
      if (method === "HEAD") {
        response.end();
        return;
      }
      createReadStream(missing).pipe(response);
      return;
    }
    response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    response.end(method === "HEAD" ? undefined : "Not found");
    return;
  }

  const type = contentType(file);
  response.writeHead(status, { "Content-Type": type });
  if (method === "HEAD") {
    response.end();
    return;
  }
  createReadStream(file).pipe(response);
}

const server = createServer((request, response) => {
  const method = request.method ?? "GET";
  if (method !== "GET" && method !== "HEAD") {
    response.writeHead(405, { Allow: "GET, HEAD" });
    response.end();
    return;
  }

  let pathname = "/";
  try {
    pathname = new URL(request.url ?? "/", "http://127.0.0.1").pathname;
  } catch {
    send(response, 400, null, method);
    return;
  }

  const file = fileFor(pathname);
  send(response, file ? 200 : 404, file, method);
});

server.listen(port, hostname, () => {
  console.log(`Serving out at http://${hostname}:${port}`);
});
