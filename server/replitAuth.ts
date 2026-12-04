import session from "express-session";
import crypto from "crypto";
import SQLiteStore from "connect-sqlite3";

import type { RequestHandler } from "express";
import { getSessionStoreDir } from "./db-path";

// For local development: use persistent sqlite session store
export function getSession() {
  return session({
    store: new (SQLiteStore(session))({ db: 'sessions.sqlite', dir: getSessionStoreDir() }),
    secret: process.env.SESSION_SECRET || crypto.randomBytes(32).toString("hex"), // Set SESSION_SECRET in production!
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: process.env.COOKIE_SECURE === "true",
      sameSite: "lax",
      maxAge: 24 * 60 * 60 * 1000, // 24 hours in milliseconds
    },
  });
// End of getSession
}

export const isAuthenticated: RequestHandler = (req, res, next) => {
  // For local dev, just check req.session.user (cast session as any)
  const sessionAny = req.session as any;
  if (sessionAny && sessionAny.user && sessionAny.user.role === "admin") {
    return next();
  }
  return res.status(401).json({ message: "Unauthorized" });
}