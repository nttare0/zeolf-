/**
 * Vercel serverless entry point.
 *
 * Requests to /api/* and page routes are rewritten here by vercel.json and
 * handled by the same Express app that runs locally.
 */
import type { IncomingMessage, ServerResponse } from "http";

type ExpressHandler = (req: any, res: any) => void;

let appPromise: Promise<ExpressHandler> | null = null;

async function getApp(): Promise<ExpressHandler> {
  if (!appPromise) {
    appPromise = import("../server/app").then(
      (mod) => mod.app as unknown as ExpressHandler
    );
  }
  return appPromise;
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  try {
    const app = await getApp();

    // @vercel/node may have already parsed the body; tell body-parser to skip it.
    const anyReq = req as any;
    if (anyReq.body !== undefined) {
      anyReq._body = true;
    }

    return app(req, res);
  } catch (error: any) {
    console.error("Serverless initialization failed:", error);
    // TEMP: 200 so the diagnostics are readable through the browser/curl.
    res.statusCode = 200;
    res.setHeader("content-type", "text/plain; charset=utf-8");
    res.end(
      JSON.stringify({
        error: "function_initialization_failed",
        message: error?.message || String(error),
        code: error?.code,
        stack: String(error?.stack || "").split("\n").slice(0, 10),
        node: process.version,
        cwd: process.cwd(),
      })
    );
  }
}
