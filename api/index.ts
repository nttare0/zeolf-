/**
 * Vercel serverless entry point.
 *
 * Requests to /api/*, /assets/* and /healthz are rewritten here by vercel.json
 * and handled by the same Express app that runs locally.
 */
import type { IncomingMessage, ServerResponse } from "http";
import { app } from "../server/app";

export default function handler(req: IncomingMessage, res: ServerResponse) {
  // @vercel/node may have already parsed the body; tell body-parser to skip it.
  const anyReq = req as any;
  if (anyReq.body !== undefined) {
    anyReq._body = true;
  }

  return (app as unknown as (req: IncomingMessage, res: ServerResponse) => void)(req, res);
}
