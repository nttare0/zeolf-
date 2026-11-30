export default function handler(_req: any, res: any) {
  res.statusCode = 200;
  res.setHeader("content-type", "text/plain; charset=utf-8");
  res.end(`ts function ok node=${process.version}`);
}
