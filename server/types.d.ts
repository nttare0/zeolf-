// TypeScript declaration merging for Express and express-session
import 'express-session';
import 'express';

declare module 'express-session' {
  interface SessionData {
    user?: { role: string; loginTime?: number };
  }
}

declare global {
  namespace Express {
    interface Request {
      user?: { role: string; loginTime?: number };
    }
  }
}
