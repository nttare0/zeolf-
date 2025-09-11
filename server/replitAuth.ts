import session from "express-session";
import SQLiteStore from "connect-sqlite3";

// In-memory session for local development
// (Removed duplicate getSession and isAuthenticated)
import * as client from "openid-client";
import { Strategy, type VerifyFunction } from "openid-client/passport";

import passport from "passport";
import type { Express, RequestHandler } from "express";
import { storage } from "./storage";

// For local development: use persistent sqlite session store
export function getSession() {
  return session({
    store: new (SQLiteStore(session))({ db: 'sessions.sqlite', dir: './' }),
    secret: "dev-secret", // Use a strong secret in production!
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: false, // false for local dev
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