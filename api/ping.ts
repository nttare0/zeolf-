/** Dependency-free liveness probe for the Vercel runtime. */
export default function handler(_req: any, res: any) {
  res.statusCode = 200;
  res.setHeader("content-type", "text/plain; charset=utf-8");
  res.end(`pong node=${process.version}`);
}
