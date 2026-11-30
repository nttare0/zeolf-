const fs = require("fs");
const path = require("path");
module.exports = function handler(req, res) {
  const out = ["assetdiag=v1", `url=${req.url}`];
  const root = path.join(process.cwd(), "attached_assets");
  try {
    out.push(`root=${root} exists=${fs.existsSync(root)}`);
    if (fs.existsSync(root)) {
      const files = fs.readdirSync(root);
      out.push(`count=${files.length}`);
      out.push(`files=${files.slice(0, 20).join(",")}`);
      const target = path.join(root, "025a4e95-1858-4839-82fc-48d488e20b60_1750448166339.jpg");
      out.push(`target exists=${fs.existsSync(target)}`);
      if (fs.existsSync(target)) out.push(`size=${fs.statSync(target).size}`);
    }
  } catch (error) {
    out.push(`ERROR ${error.message}`);
  }
  res.statusCode = 200;
  res.setHeader("content-type", "text/plain; charset=utf-8");
  res.end(out.join("\n"));
};
