import fs from "fs";
import os from "os";
import path from "path";

/**
 * Resolve the SQLite database path.
 *
 * Locally the app uses ./sqlite.db in the project root.
 * On Vercel (and other read-only serverless filesystems) only /tmp is
 * writable, so the committed seed database is copied there on cold start.
 */
export function getDatabasePath(): string {
  const explicit = process.env.SQLITE_DB_PATH;
  if (explicit) return explicit;

  if (process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME) {
    const target = path.join(os.tmpdir(), "zeolf.db");
    if (!fs.existsSync(target)) {
      const seed = path.join(process.cwd(), "sqlite.db");
      if (fs.existsSync(seed)) {
        fs.copyFileSync(seed, target);
        // Copy a WAL sidecar too, if the seed has one, so recent writes exist.
        const wal = `${seed}-wal`;
        if (fs.existsSync(wal)) fs.copyFileSync(wal, `${target}-wal`);
      }
    }
    return target;
  }

  return path.join(process.cwd(), "sqlite.db");
}

/** Directory where the session SQLite store can write. */
export function getSessionStoreDir(): string {
  if (process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME) {
    return fs.mkdtempSync(path.join(os.tmpdir(), "zeolf-sessions-"));
  }
  return process.cwd();
}

/** Directory for uploaded assets (writable on serverless). */
export function getUploadsDir(): string {
  if (process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME) {
    const dir = path.join(os.tmpdir(), "zeolf-uploads");
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    return dir;
  }
  return path.join(process.cwd(), "attached_assets");
}
