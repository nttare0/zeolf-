/**
 * Vercel entry point (plain CommonJS on purpose).
 *
 * Every /api/* request and every non-static page is rewritten here by
 * vercel.json and handled by the Express app bundled at build time into
 * dist/serverless.cjs.
 */
function loadBundle() {
  // Literal path so Vercel's file tracing picks the bundle up.
  return require("../dist/serverless.cjs");
}

module.exports = async function handler(req, res) {
  let bundle;
  try {
    bundle = loadBundle();
  } catch (error) {
    res.statusCode = 500;
    res.setHeader("content-type", "application/json; charset=utf-8");
    res.end(
      JSON.stringify({
        error: "bundle_load_failed",
        message: (error && error.message) || String(error),
        stack: String((error && error.stack) || "").split("\n").slice(0, 8),
        node: process.version,
      })
    );
    return;
  }

  const app = bundle.default || bundle.app || bundle;

  try {
    if (req.body !== undefined) {
      req._body = true;
    }
    await app(req, res);
  } catch (error) {
    console.error("Serverless handler failed:", error);
    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader("content-type", "application/json; charset=utf-8");
      res.end(
        JSON.stringify({
          error: "request_failed",
          message: (error && error.message) || String(error),
          stack: String((error && error.stack) || "").split("\n").slice(0, 8),
        })
      );
    }
  }
};
