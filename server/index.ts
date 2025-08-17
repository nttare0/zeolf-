// ...existing code...
import 'dotenv/config';
import express, { type Request, Response, NextFunction } from "express";
import cors from "cors";
import { registerRoutes } from "./routes";
import { getSession } from "./replitAuth";
import { setupVite, serveStatic, log } from "./vite";
import { storage } from "./storage";
import { deleteAdminUser, initDb } from "./storage/sqlite";


// Initialize DB schema only (do not reset data or insert sample data on every start)
(async () => {
  await initDb();
  // await deleteAdminUser(); // Do not reset admin user on every start
  // await initializeSampleData(); // Do not insert sample data on every start
})();


const app = express();
app.use(cors({
  origin: ["http://localhost:5173", "http://localhost:3000", "http://localhost:5000"], // Allow multiple origins
  credentials: true,
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Debug: Log every request's cookies and session
app.use((req, res, next) => {
  console.log("[DEBUG] Incoming request:", req.method, req.url);
  console.log("[DEBUG] Cookies:", req.headers.cookie);
  if (req.session) {
    console.log("[DEBUG] Session (pre):", req.session);
  }
  next();
});
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    }
  });

  next();
});

// ...existing code...
async function initializeSampleData() {
  try {
    await storage.createResource({
      title: "The Future of Energy Storage: Quantum Battery Technologies",
      description: "Market outlook and technical analysis of emerging quantum battery technologies, including investment trends and commercial viability assessments."
    });

    log("Sample data initialized successfully");
  } catch (error) {
    console.error("Error initializing sample data:", error);
  }
}


(async () => {
  // Setup authentication middleware before registering routes
  app.use(getSession());
  // Debug: Log session after getSession middleware
  app.use((req, res, next) => {
    if (req.session) {
      console.log("[DEBUG] Session (after getSession):", req.session);
    }
    next();
  });
  const server = await registerRoutes(app);

  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    res.status(status).json({ message });
    throw err;
  });

  // importantly only setup vite in development and after
  // setting up all the other routes so the catch-all route
  // doesn't interfere with the other routes
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  // Serve the app on port 5001 (changed from 5000 to avoid conflict)
  const port = 5001;
  server.listen(port, () => {
    log(`serving on port ${port}`);
  });
})();
