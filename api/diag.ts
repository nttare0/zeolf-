/** Diagnoses native SQLite loading inside the Vercel runtime. */
export default async function handler(_req: any, res: any) {
  const lines: string[] = [];
  res.statusCode = 200;
  res.setHeader("content-type", "text/plain; charset=utf-8");
  try {
    const mod = await import("better-sqlite3");
    const Database = (mod as any).default ?? (mod as any);
    lines.push("better-sqlite3 imported");
    const fs = await import("fs");
    const os = await import("os");
    const path = await import("path");
    lines.push(`files: ${fs.readdirSync(path.join(process.cwd(), "node_modules/better-sqlite3")).join(",")}`);
    const dbPath = path.join(os.tmpdir(), "diag.db");
    const db = new Database(dbPath);
    db.exec("CREATE TABLE IF NOT EXISTS t (a INTEGER)");
    db.prepare("INSERT INTO t (a) VALUES (1)").run();
    lines.push(`sqlite works: ${JSON.stringify(db.prepare("SELECT COUNT(*) AS c FROM t").get())}`);
    db.close();
  } catch (error: any) {
    lines.push(`ERROR: ${error?.message || String(error)}`);
    lines.push(String(error?.stack || "").split("\n").slice(0, 8).join("\n"));
  }
  lines.push(`node=${process.version}`);
  lines.push(`cwd=${process.cwd()}`);
  res.end(lines.join("\n"));
}
