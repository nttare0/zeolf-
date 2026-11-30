/**
 * Serves uploaded / seed media from attached_assets.
 *
 * Hashed build assets are served by the CDN (filesystem handle runs first), so
 * this function only sees files that live outside dist/public - the images
 * referenced by the database rows.
 */
const fs = require("fs");
const path = require("path");

const MIME = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".avif": "image/avif",
  ".ico": "image/x-icon",
  ".pdf": "application/pdf",
  ".txt": "text/plain; charset=utf-8",
};

function assetRoots() {
  const roots = [path.join(process.cwd(), "attached_assets")];
  const uploads = process.env.UPLOADS_DIR;
  if (uploads) roots.unshift(uploads);
  try {
    roots.push(path.join(require("os").tmpdir(), "zeolf-uploads"));
  } catch (_) {
    /* ignore */
  }
  return roots;
}

module.exports = function handler(req, res) {
  const fullUrl = String(req.url || "");
  const url = fullUrl.split("?")[0];
  const wantsInfo = /(^|[?&])info=1(&|$)/.test(fullUrl);
  const relative = decodeURIComponent(url.replace(/^\/assets\/?/, "")).replace(/^(\.\.[/\\])+/, "");
  const tried = [];

  for (const root of assetRoots()) {
    const filePath = path.join(root, relative);
    try {
      if (!filePath.startsWith(root)) continue;
      if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
        tried.push(`${root}: missing`);
        continue;
      }
      const body = fs.readFileSync(filePath);
      if (wantsInfo) {
        res.statusCode = 200;
        res.setHeader("content-type", "text/plain; charset=utf-8");
        res.end(`found=${filePath}\nsize=${body.length}\ntype=${MIME[path.extname(filePath).toLowerCase()] || "application/octet-stream"}`);
        return;
      }
      res.statusCode = 200;
      res.setHeader("content-type", MIME[path.extname(filePath).toLowerCase()] || "application/octet-stream");
      res.setHeader("cache-control", "public, max-age=86400");
      res.setHeader("content-length", String(body.length));
      res.end(req.method === "HEAD" ? undefined : body);
      return;
    } catch (error) {
      tried.push(`${root}: ${(error && error.message) || error}`);
    }
  }

  res.statusCode = 404;
  res.setHeader("content-type", "text/plain; charset=utf-8");
  res.end(`asset not found: ${relative}\n${tried.join("\n")}`);
};
