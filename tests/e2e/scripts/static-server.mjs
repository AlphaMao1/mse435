/* Dependency-free static file server for QA over apps/web/dist */
import { createServer } from "node:http";
import { statSync, createReadStream, existsSync } from "node:fs";
import { join, extname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = process.argv[2] ?? "dist-web";
const port = Number(process.argv[3] ?? 4321);
const mountPath = (process.argv[4] ?? "").replace(/\/$/, "");
const distDir = resolve(process.cwd(), root);

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".txt": "text/plain; charset=utf-8",
};

createServer((req, res) => {
  try {
    let urlPath = decodeURIComponent((req.url ?? "/").split("?")[0]);
    if (mountPath) {
      if (urlPath === mountPath) urlPath = "/";
      else if (urlPath.startsWith(`${mountPath}/`)) urlPath = urlPath.slice(mountPath.length);
      else {
        res.writeHead(404, { "content-type": "text/plain; charset=utf-8" }).end("not found");
        return;
      }
    }
    let filePath = join(distDir, urlPath);
    if (!filePath.startsWith(distDir)) {
      res.writeHead(403).end();
      return;
    }
    if (!existsSync(filePath) || statSync(filePath).isDirectory()) {
      const idx = join(filePath, "index.html");
      if (existsSync(idx)) filePath = idx;
      else {
        // pagefind assets & data without extension fallback
        res.writeHead(404, { "content-type": "text/plain" }).end("not found");
        return;
      }
    }
    const type = MIME[extname(filePath).toLowerCase()] ?? "application/octet-stream";
    res.writeHead(200, { "content-type": type });
    createReadStream(filePath).pipe(res);
  } catch {
    res.writeHead(500).end();
  }
}).listen(port, "127.0.0.1", () => {
  console.log(`[static] serving ${distDir} at http://127.0.0.1:${port}${mountPath || "/"}`);
});
