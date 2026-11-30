const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const zlib = require("node:zlib");

const root = path.resolve(process.env.SITE_ROOT || process.cwd());
const port = Number(process.env.PORT || 4173);
const compressible = new Set([
  "text/html", "text/css", "text/plain", "text/xml", "application/javascript",
  "text/javascript", "application/json", "application/manifest+json",
  "image/svg+xml", "application/xml"
]);
const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".otf": "font/otf",
  ".pdf": "application/pdf"
};

function sendFile(req, res, filePath, fallback = false) {
  fs.readFile(filePath, (error, raw) => {
    if (error) {
      res.writeHead(404, { "Cache-Control": "no-store" });
      res.end("Not found");
      return;
    }

    const contentType = fallback
      ? "text/html; charset=utf-8"
      : (mime[path.extname(filePath).toLowerCase()] || "application/octet-stream");
    const etag = 'W/"' + crypto.createHash("sha256").update(raw).digest("hex") + '"';
    const headers = {
      "Content-Type": contentType,
      "Cache-Control": "public, max-age=0, must-revalidate",
      "ETag": etag,
      "Vary": "Accept-Encoding"
    };

    if (req.headers["if-none-match"] === etag) {
      res.writeHead(304, headers);
      res.end();
      return;
    }

    const acceptsBrotli = /\bbr\b/.test(req.headers["accept-encoding"] || "");
    const shouldCompress = acceptsBrotli && raw.length >= 256 && compressible.has(contentType.split(";")[0]);
    const body = shouldCompress ? zlib.brotliCompressSync(raw) : raw;
    if (shouldCompress) headers["Content-Encoding"] = "br";
    headers["Content-Length"] = body.length;

    res.writeHead(200, headers);
    if (req.method === "HEAD") res.end();
    else res.end(body);
  });
}

const server = http.createServer((req, res) => {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, { Allow: "GET, HEAD", "Cache-Control": "no-store" });
    res.end();
    return;
  }

  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
  } catch {
    res.writeHead(400, { "Cache-Control": "no-store" });
    res.end("Bad request");
    return;
  }

  const candidate = path.resolve(root, "." + pathname);
  if (candidate !== root && !candidate.startsWith(root + path.sep)) {
    res.writeHead(403, { "Cache-Control": "no-store" });
    res.end("Forbidden");
    return;
  }

  fs.stat(candidate, (statError, stat) => {
    if (!statError && stat.isDirectory()) {
      sendFile(req, res, path.join(candidate, "index.html"));
      return;
    }
    if (!statError && stat.isFile()) {
      sendFile(req, res, candidate);
      return;
    }

    // Match the current Pages fallback behaviour observed for the missing favicon path.
    sendFile(req, res, path.join(root, "index.html"), true);
  });
});

server.listen(port, "127.0.0.1", () => {
  process.stdout.write("SwiftDictionary local Brotli preview server on 127.0.0.1:" + port + "\n");
});
