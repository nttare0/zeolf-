/**
 * Entry point for the Vercel serverless function.
 *
 * esbuild bundles this (with dependencies left external) into
 * `dist/serverless.cjs`, which `api/index.js` requires. Keeping the Vercel
 * function itself plain JavaScript avoids the TypeScript compilation issues
 * that broke `api/*.ts` functions on this project.
 */
import { app } from "./app";

export default async function handler(req: any, res: any) {
  // @vercel/node may have already consumed the body stream.
  if (req.body !== undefined) {
    req._body = true;
  }
  return app(req, res);
}
