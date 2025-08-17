import express, { Request, Response, NextFunction } from "express";
import { createServer } from "http";
import { storage } from "./storage/sqlite";
import { insertAppointmentSchema } from "../shared/schema";
import { counterRoutes } from './counter-routes';
import { Session, SessionData } from 'express-session';
import Database from 'better-sqlite3';
import { db as dbPromise } from './db';
import { resources } from '../shared/schema';
import { eq } from 'drizzle-orm';

// Extend Request type to include user property
declare global {
  namespace Express {
    interface Request {
      user?: {
        role: string;
      };
      session: Session & Partial<SessionData>;
    }
  }
}

// Router setup
const router = express.Router();

// Admin passwords
const ADMIN_PASSWORDS = [
  "zeolf12#8@3!6",
  "zeolf7*4&9^2%", 
  "zeolf!22@88##",
  "zeolf5$5*5$5",
  "zeolf3#7#1@9!",
  "zeolf66!!44@@",
  "zeolf9^0&3*2!",
  "zeolf1@2@3@4@",
  "zeolf888*8",
  "zeolf!!22##44"
];

// Admin middleware
const isAdmin = (req: Request, res: Response, next: NextFunction): void => {
  if (req.user?.role === "admin") {
    next();
  } else {
    res.status(403).json({ message: "Admin access required" });
  }
};

// Auth middleware to copy session user to req.user
router.use('/api', (req: Request, _res: Response, next: NextFunction): void => {
  if (req.session?.user) {
    req.user = req.session.user;
  }
  next();
});

// Auth check endpoint for client-side session verification
router.get("/api/auth/check", (req: Request, res: Response) => {
  if (req.session?.user?.role === "admin") {
    res.json({ user: req.session.user });
  } else {
    res.json({ user: null });
  }
});

// Admin login route
router.post("/api/login", async (req: Request, res: Response) => {
  const { password } = req.body;
  if (!password) {
    return res.status(400).json({ error: "Password required" });
  }
  if (ADMIN_PASSWORDS.includes(password)) {
    if (req.session) {
      req.session.user = { role: "admin" };
    }
    return res.json({ success: true, role: "admin" });
  } else {
    return res.status(401).json({ success: false, message: "Incorrect admin password." });
  }
});

// Appointments routes
router.get("/api/appointments", async (req: Request, res: Response) => {
  try {
    console.log("[GET /api/appointments] Fetching appointments");
    const appointments = await storage.getAppointments();
    console.log("[GET /api/appointments] Found appointments:", appointments);
    res.json(appointments);
  } catch (error) {
    console.error("[GET /api/appointments] Error:", error);
    res.status(500).json({ message: "Failed to fetch appointments" });
  }
});

router.get("/api/appointments/date/:date", async (req: Request, res: Response) => {
  try {
    const date = new Date(req.params.date);
    const appointments = await storage.getAppointmentsByDate(date);
    res.json(appointments);
  } catch (error) {
    console.error("Error fetching appointments by date:", error);
    res.status(500).json({ message: "Failed to fetch appointments" });
  }
});

router.get("/api/admin/appointments", isAdmin, async (req: Request, res: Response) => {
  try {
    const appointments = await storage.getAppointments();
    res.json(appointments);
  } catch (error) {
    console.error("Error fetching appointments:", error);
    res.status(500).json({ message: "Failed to fetch appointments" });
  }
});

router.post("/api/appointments", async (req: Request, res: Response) => {
  try {
    const parsed = insertAppointmentSchema.parse(req.body);
    const appointment = await storage.createAppointment(parsed);
    res.status(201).json(appointment);
  } catch (error) {
    console.error("Error creating appointment:", error);
    res.status(400).json({ 
      message: "Invalid appointment data",
      details: error instanceof Error ? error.message : "Unknown error",
      received: req.body
    });
  }
});

router.put("/api/admin/appointments/:id", isAdmin, async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const parsed = insertAppointmentSchema.partial().parse(req.body);
    const appointment = await storage.updateAppointment(id, parsed);
    res.json(appointment);
  } catch (error) {
    console.error("Error updating appointment:", error);
    res.status(400).json({ message: "Invalid appointment data" });
  }
});

router.post("/api/admin/appointments/:id/confirm", isAdmin, async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    await storage.confirmAppointment(id);
    res.json({ message: "Appointment confirmed" });
  } catch (error) {
    console.error("Error confirming appointment:", error);
    res.status(500).json({ message: "Failed to confirm appointment" });
  }
});

router.post("/api/admin/appointments/:id/cancel", isAdmin, async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    await storage.cancelAppointment(id);
    res.json({ message: "Appointment cancelled" });
  } catch (error) {
    console.error("Error cancelling appointment:", error);
    res.status(500).json({ message: "Failed to cancel appointment" });
  }
});

// Social posts routes
router.get("/api/admin/social-posts", isAdmin, async (req: Request, res: Response) => {
  try {
    const posts = await storage.getSocialPosts();
    res.json(posts);
  } catch (error) {
    console.error("Error fetching social posts:", error);
    res.status(500).json({ message: "Failed to fetch social posts" });
  }
});

router.post("/api/admin/social-posts", isAdmin, async (req: Request, res: Response) => {
  console.log("[DEBUG] Session on POST /api/admin/social-posts:", req.session);
  console.log("[DEBUG] Body on POST /api/admin/social-posts:", req.body);
  try {
    const { platform, content, imageUrl, scheduledFor } = req.body;
    if (!platform || !content) {
      return res.status(400).json({ message: "Platform and content are required" });
    }
    const post = await storage.createSocialPost({ platform, content, imageUrl, scheduledFor });
    console.log("[DEBUG] Inserted social post:", post);
    res.status(201).json(post);
  } catch (error) {
    console.error("Error creating social post:", error);
    res.status(400).json({ message: "Invalid social post data" });
  }
});

// Resource Management API
router.get("/api/resources", isAdmin, async (req: Request, res: Response) => {
  console.log("[DEBUG] /api/resources req.session:", req.session);
  console.log("[DEBUG] /api/resources req.user:", req.user);
  try {
    const resources = await storage.getResources();
    res.json(resources);
  } catch (error) {
    console.error("Error fetching resources:", error);
    res.status(500).json({ message: "Failed to fetch resources" });
  }
});

router.post("/api/resources", async (req: Request, res: Response) => {
  console.log('Received resource creation request:', req.body);
  try {
    const { title, description } = req.body;
    if (!title || !description) {
      return res.status(400).json({ message: "Title and description are required" });
    }
    const resource = await storage.createResource({ title, description });
    res.status(201).json(resource);
  } catch (error) {
    console.error("Error creating resource:", error);
    res.status(400).json({ message: "Invalid resource data" });
  }
});

router.put("/api/admin/resources/:id", isAdmin, async (req: Request, res: Response) => {
  console.log('Received resource update request:', req.body);
  try {
    const id = parseInt(req.params.id);
    const { title, description, status } = req.body;
    
    const updateData: any = {
      updated_at: new Date(),
    };

    if (title !== undefined) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (status !== undefined) updateData.status = status;

    if (Object.keys(updateData).length === 1) {
      return res.status(400).json({ message: "No fields to update" });
    }

    const [updated] = await dbPromise
      .update(resources)
      .set({
        ...updateData,
        updatedAt: Date.now()
      })
      .where(eq(resources.id, id))
      .returning();
    
    if (!updated) {
      return res.status(404).json({ message: "Resource not found" });
    }
    
    res.json({
      id: updated.id,
      title: updated.title,
      description: updated.description,
      status: updated.status || 'draft',
      createdAt: updated.createdAt,
      updatedAt: updated.updatedAt
    });
  } catch (error) {
    console.error("Error updating resource:", error);
    res.status(500).json({ message: "Failed to update resource" });
  }
});

router.delete("/api/admin/resources/:id", isAdmin, async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    
    const resource = await dbPromise
      .select()
      .from(resources)
      .where(eq(resources.id, id))
      .get();

    if (!resource) {
      return res.status(404).json({ message: "Resource not found" });
    }
    
    await dbPromise
      .delete(resources)
      .where(eq(resources.id, id));
    res.json({ message: "Resource deleted successfully" });
  } catch (error) {
    console.error("Error deleting resource:", error);
    res.status(500).json({ message: "Failed to delete resource" });
  }
});

router.post("/api/admin/resources/:id/publish", isAdmin, async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    
    const [updated] = await dbPromise
      .update(resources)
      .set({
        status: 'published',
        updatedAt: Date.now()
      })
      .where(eq(resources.id, id))
      .returning();
    
    if (!updated) {
      return res.status(404).json({ message: "Resource not found" });
    }
    
    res.json({
      id: updated.id,
      title: updated.title,
      description: updated.description,
      status: 'published',
      createdAt: updated.createdAt,
      updatedAt: updated.updatedAt
    });
  } catch (error) {
    console.error("Error publishing resource:", error);
    res.status(500).json({ message: "Failed to publish resource" });
  }
});

router.post("/api/admin/resources/:id/unpublish", isAdmin, async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    
    const [updated] = await dbPromise
      .update(resources)
      .set({
        status: 'draft',
        updatedAt: Date.now()
      })
      .where(eq(resources.id, id))
      .returning();
    
    if (!updated) {
      return res.status(404).json({ message: "Resource not found" });
    }
    
    res.json({
      id: updated.id,
      title: updated.title,
      description: updated.description,
      status: 'draft',
      createdAt: updated.createdAt,
      updatedAt: updated.updatedAt
    });
  } catch (error) {
    console.error("Error unpublishing resource:", error);
    res.status(500).json({ message: "Failed to unpublish resource" });
  }
});

// Register counter routes
counterRoutes(router);

// Export the router setup function
export async function registerRoutes(app: express.Express): Promise<ReturnType<typeof createServer>> {
  // Register all routes
  app.use('/', router);

  // Create and return HTTP server
  const httpServer = createServer(app);
  return httpServer;
}

// Export the router for use in other files
export default router;
