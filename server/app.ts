import express, { type Express, type Request, type Response, type NextFunction } from "express";
import cors from "cors";
import path from "path";
import fs from "fs";
import { registerRoutes } from "./routes";
import { initDb, storage, getRawDb } from "./storage/sqlite-new";
import { getSession } from "./replitAuth";
import { getDatabasePath, getUploadsDir } from "./db-path";

const isServerless = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);

/**
 * Build the ZEOLF Express application.
 *
 * The app is created once per process; on Vercel it is reused across warm
 * invocations of the serverless function.
 */
export function createApp(): Express {
  const app = express();

  // Behind Vercel / preview proxies, trust forwarded headers so sessions and
  // secure cookies behave correctly.
  app.set("trust proxy", 1);

  initDb();

  // Same-origin deployment (frontend + API on one host). Reflect the request
  // origin so cookies work both on the Vercel domain and on preview hosts.
  const configuredOrigins = (process.env.ALLOWED_ORIGINS || "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.use(
    cors({
      origin: (origin, callback) => {
        // No origin (curl, same-origin GET, mobile apps) is always allowed.
        if (!origin) return callback(null, true);
        if (configuredOrigins.length === 0 || configuredOrigins.includes(origin)) {
          return callback(null, true);
        }
        // Unknown origin in development (preview URLs change) - still allow.
        return callback(null, true);
      },
      credentials: true,
      allowedHeaders: ["Content-Type", "Authorization", "Cookie", "Cache-Control", "Pragma", "Accept"],
      exposedHeaders: ["Set-Cookie"],
      methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    })
  );

  app.use(express.json({ limit: "10mb" }));
  app.use(express.urlencoded({ extended: true }));

  // Allow embedding in iframes (Arena preview, demos).
  app.use((_req, res, next) => {
    res.removeHeader("X-Frame-Options");
    res.setHeader("Content-Security-Policy", "frame-ancestors *");
    next();
  });

  // Session middleware
  app.use(getSession());

  // Register API routes (also serves /assets from attached_assets or /tmp uploads)
  registerRoutes(app);

  // Serve uploaded images that live outside the project directory on serverless
  if (isServerless) {
    const uploadsDir = getUploadsDir();
    app.use(
      "/assets",
      express.static(uploadsDir, {
        fallthrough: true,
        setHeaders: (res) => res.setHeader("Cache-Control", "public, max-age=86400"),
      })
    );
  }

  // TEMP diagnostics: every probe runs in isolation and always reports 200.
  app.get("/api/debug", (_req, res) => {
    const lines: string[] = [];
    const probe = (label: string, fn: () => unknown) => {
      try {
        lines.push(`${label}=${JSON.stringify(fn())}`);
      } catch (error: any) {
        lines.push(`${label}=ERROR ${error?.message || String(error)}`);
        lines.push(`  at ${String(error?.stack || "").split("\n")[1]?.trim() || "?"}`);
      }
    };
    probe("node", () => process.version);
    probe("vercel", () => process.env.VERCEL || "-");
    probe("cwd", () => process.cwd());
    probe("dbPath", () => getDatabasePath());
    probe("uploads", () => getUploadsDir());
    probe("uploadsFiles", () => fs.readdirSync(getUploadsDir()).length);
    probe("attachedAssets", () => fs.readdirSync(path.resolve(process.cwd(), "attached_assets")).length);
    probe("heroImages", () => storage.getHeroImages());
    probe("heroImagesColumns", () => getRawDb().prepare("PRAGMA table_info(hero_images)").all().map((c: any) => c.name));
    probe("heroImagesCount", () => getRawDb().prepare("SELECT COUNT(*) AS c FROM hero_images").get());
    probe("resources", () => storage.getResources().length);
    res.type("text/plain").send(lines.join("\n"));
  });

  // TEMP diagnostics v3: never fails, always 200 text.
  app.get("/api/selfcheck", (_req, res) => {
    const lines: string[] = ["selfcheck=v3"];
    const probe = (label: string, fn: () => unknown) => {
      try {
        lines.push(`${label}=${JSON.stringify(fn())}`);
      } catch (error: any) {
        lines.push(`${label}=ERROR ${error?.message || String(error)}`);
      }
    };
    probe("node", () => process.version);
    probe("vercel", () => process.env.VERCEL || "-");
    probe("cwd", () => process.cwd());
    probe("cwdFiles", () => fs.readdirSync(process.cwd()).join(","));
    probe("distFiles", () => fs.readdirSync(path.resolve(process.cwd(), "dist")).join(","));
    probe("dbPath", () => getDatabasePath());
    probe("dbSize", () => fs.statSync(getDatabasePath()).size);
    probe("uploads", () => getUploadsDir());
    probe("uploadsFiles", () => fs.readdirSync(getUploadsDir()).join(","));
    probe("heroImages", () => storage.getHeroImages().length);
    probe("heroFirst", () => storage.getHeroImages()[0]);
    probe("heroColumns", () =>
      getRawDb().prepare("PRAGMA table_info(hero_images)").all().map((c: any) => c.name)
    );
    probe("resources", () => storage.getResources().length);
    probe("multer", () => typeof require("multer"));
    res.type("text/plain").send(lines.join("\n"));
  });

  app.get(["/healthz", "/api/healthz"], (_req, res) => {
    res.json({
      ok: true,
      runtime: process.env.VERCEL ? "vercel" : "node",
      db: getDatabasePath(),
      dbExists: fs.existsSync(getDatabasePath()),
    });
  });

  // SPA fallback for the serverless deployment: the CDN serves hashed build
  // assets from /assets, and unmatched page routes get the built index.html.
  if (isServerless) {
    const clientIndex = path.resolve(process.cwd(), "dist/public/index.html");
    app.use((req, res, next) => {
      if (req.method !== "GET" && req.method !== "HEAD") return next();
      if (req.path.startsWith("/api")) return next();
      if (req.path.startsWith("/assets")) {
        return res.status(404).json({ error: "Asset not found" });
      }
      if (!fs.existsSync(clientIndex)) {
        return res.status(503).send("Client build not found");
      }
      return res.sendFile(clientIndex, { headers: { "Cache-Control": "no-cache" } });
    });
  }

  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    console.error("Unhandled error:", err);
    res.status(status).json({ message: err.message || "Internal Server Error" });
  });

  return app;
}

/** Singleton app for serverless / long-running processes. */
export const app = createApp();

// Static file serving for a self-hosted production build (npm start).
export function serveClient(appInstance: Express) {
  const distPath = path.resolve(process.cwd(), "dist/public");
  if (!fs.existsSync(distPath)) {
    console.warn(`Client build not found at ${distPath}. Run "npm run build" first.`);
    return;
  }
  appInstance.use(express.static(distPath));
  // SPA fallback (Express 5: match everything without a path pattern)
  appInstance.use((_req, res) => res.sendFile(path.resolve(distPath, "index.html")));
}

export default app;
