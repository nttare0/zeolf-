import express, { Request, Response, NextFunction } from "express";
import { createServer } from "http";
import { storage } from "./storage/sqlite-new";
import { insertAppointmentSchema } from "../shared/schema";
import { counterRoutes } from './counter-routes';
import { Session, SessionData } from 'express-session';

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

// Cache middleware
const cache = new Map();
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

const cacheMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const key = req.originalUrl;
  const cached = cache.get(key);
  
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return res.json(cached.data);
  }
  
  next();
};

// Admin password from environment variable.
// In production no guessable fallback is used: the database password list is
// the only way in unless ADMIN_PASSWORD is configured.
const ADMIN_PASSWORD =
  process.env.ADMIN_PASSWORD ||
  (process.env.NODE_ENV === 'production' ? '' : 'zeolf-secure-password-change-me');

if (process.env.NODE_ENV === 'production' && !process.env.ADMIN_PASSWORD) {
  console.warn('ADMIN_PASSWORD is not set; the env-var login fallback is disabled.');
}

// Import isAuthenticated middleware from replitAuth
import { isAuthenticated } from './replitAuth';

// Alias isAuthenticated as isAdmin for backward compatibility
const isAdmin = isAuthenticated;

router.use('/api', (req: Request, _res: Response, next: NextFunction): void => {
  if (req.session?.user) {
    req.user = req.session.user;
  }
  next();
});

// New route to reset admin password to a known value for testing
router.post("/api/admin/reset-password", isAdmin, async (req: Request, res: Response) => {
  try {
    const { newPassword } = req.body;
    if (!newPassword || typeof newPassword !== "string") {
      return res.status(400).json({ message: "New password is required and must be a string" });
    }
    storage.resetAdminPassword(newPassword);
    res.json({ message: "Admin password reset successfully" });
  } catch (error) {
    console.error("Error resetting admin password:", error);
    res.status(500).json({ message: "Failed to reset admin password" });
  }
});

// Auth check endpoint for client-side session verification
router.get("/api/auth/check", (req: Request, res: Response) => {
  console.log('Auth check request received');
  console.log('Session ID:', req.session?.id);
  console.log('Session cookie:', req.headers.cookie);
  console.log('Session user:', req.session?.user);
  
  if (req.session?.user?.role === "admin") {
    console.log('User authenticated as admin');
    res.status(200).json({ user: req.session.user });
  } else {
    console.log('User not authenticated as admin');
    res.status(200).json({ user: null });
  }
});

// Admin login route
router.post("/api/login", async (req: Request, res: Response) => {
  const { password } = req.body;
  
  if (!password) {
    return res.status(400).json({ error: "Password required" });
  }
  
  try {
    console.log("[LOGIN] Attempting login with password");
    
    let user = null;
    
    // First try the database check
    try {
      user = storage.checkAdminPassword(password);
      console.log("[LOGIN] Database check result:", user ? "Success" : "Failed");
    } catch (dbError) {
      console.error("[LOGIN] Database check failed:", dbError);
    }

    // Fallback: accept admin password from environment variable if DB check fails
    if (!user && password === ADMIN_PASSWORD) {
      console.log("[LOGIN] Using environment variable password");
      user = { role: "admin" };
    }
    
    if (user) {
      // Ensure session exists
      if (!req.session) {
        return res.status(500).json({ success: false, message: "Session creation failed" });
      }

      // Set user in session with timestamp to track session age
      req.session.user = { 
        role: "admin", 
        loginTime: Date.now() 
      };
      
      // Set a flag to regenerate the session on next request if needed
      req.session.touch();
      
      // Save session explicitly with retry mechanism
      let retries = 3;
      let saved = false;
      
      while (retries > 0 && !saved) {
        try {
          await new Promise<void>((resolve, reject) => {
            req.session.save((err) => {
              if (err) {
                console.error("Session save error:", err);
                reject(err);
              } else {
                console.log("[LOGIN] Session saved successfully, ID:", req.session.id);
                console.log("[LOGIN] Session cookie set:", !!req.headers.cookie);
                resolve();
              }
            });
          });
          saved = true;
        } catch (err) {
          console.error(`[LOGIN] Session save attempt failed (${retries} retries left):`, err);
          retries--;
          // Wait before retrying
          await new Promise(resolve => setTimeout(resolve, 500));
        }
      }
      
      if (!saved) {
        return res.status(500).json({ success: false, message: "Failed to save session after multiple attempts" });
      }

      // Log successful login action
      storage.logAdminAction({
        username: "admin",
        action: "Admin Login",
        status: "success",
        details: "Administrator logged in successfully"
      });

      // Return success response
      return res.json({ 
        success: true, 
        role: "admin",
        sessionId: req.session.id, // Return session ID for debugging
        loginTime: req.session.user?.loginTime
      });
    } else {
      // Log failed login attempt
      storage.logAdminAction({
        username: "unknown",
        action: "Admin Login",
        status: "failure",
        details: "Invalid password attempt"
      });
      
      return res.status(401).json({ 
        success: false, 
        message: "Incorrect admin password." 
      });
    }
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({ 
      success: false, 
      message: "Internal server error during login" 
    });
  }
});

// Appointments routes
router.get("/api/appointments", (req: Request, res: Response) => {
  try {
    console.log("[GET /api/appointments] Fetching appointments");
    const appointments = storage.getAppointments();
    // Return all appointments regardless of status
    console.log("[GET /api/appointments] Found appointments:", appointments);
    res.json(appointments);
  } catch (error) {
    console.error("[GET /api/appointments] Error:", error);
    res.status(500).json({ message: "Failed to fetch appointments" });
  }
});

router.get("/api/appointments/date/:date", (req: Request, res: Response) => {
  try {
    const date = new Date(req.params.date);
    const appointments = storage.getAppointmentsByDate(date);
    res.json(appointments);
  } catch (error) {
    console.error("Error fetching appointments by date:", error);
    res.status(500).json({ message: "Failed to fetch appointments" });
  }
});

router.get("/api/admin/appointments", isAdmin, (req: Request, res: Response) => {
  try {
    const appointments = storage.getAppointments();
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

router.put("/api/appointments/:id", isAdmin, async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const appointment = await storage.updateAppointment(id, req.body);
    res.json(appointment);
  } catch (error) {
    console.error("Error updating appointment:", error);
    res.status(400).json({ message: "Invalid appointment data" });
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

router.delete("/api/admin/appointments/:id", isAdmin, async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    await storage.deleteAppointment(id);
    res.json({ message: "Appointment deleted successfully" });
  } catch (error) {
    console.error("Error deleting appointment:", error);
    res.status(500).json({ message: "Failed to delete appointment" });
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
    
    // Log social post creation
    storage.logAdminAction({
      username: req.session?.user?.role || "admin",
      action: "Create Social Post",
      status: "success",
      details: `Created social post for ${platform}`
    });
    
    res.status(201).json(post);
  } catch (error) {
    console.error("Error creating social post:", error);
    
    // Log failed social post creation
    storage.logAdminAction({
      username: req.session?.user?.role || "admin",
      action: "Create Social Post",
      status: "failure",
      details: `Failed to create social post: ${error instanceof Error ? error.message : 'Unknown error'}`
    });
    
    res.status(400).json({ message: "Invalid social post data" });
  }
});

// Social posts admin actions
router.delete("/api/admin/social-posts/:id", isAdmin, async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    storage.deleteSocialPost(id);
    
    // Log social post deletion
    storage.logAdminAction({
      username: req.session?.user?.role || "admin",
      action: "Delete Social Post",
      status: "success",
      details: `Deleted social post ID: ${id}`
    });
    
    return res.json({ message: "Social post deleted successfully" });
  } catch (error) {
    console.error("Error deleting social post:", error);
    
    // Log failed social post deletion
    storage.logAdminAction({
      username: req.session?.user?.role || "admin",
      action: "Delete Social Post",
      status: "failure",
      details: `Failed to delete social post ID: ${req.params.id}`
    });
    
    return res.status(500).json({ message: "Failed to delete social post" });
  }
});

router.post("/api/admin/social-posts/:id/publish", isAdmin, async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const updated = storage.setSocialPostStatus(id, 'published');
    if (!updated) return res.status(404).json({ message: "Social post not found" });
    
    // Log social post publishing
    storage.logAdminAction({
      username: req.session?.user?.role || "admin",
      action: "Publish Social Post",
      status: "success",
      details: `Published social post ID: ${id}`
    });
    
    return res.json(updated);
  } catch (error) {
    console.error("Error publishing social post:", error);
    
    // Log failed social post publishing
    storage.logAdminAction({
      username: req.session?.user?.role || "admin",
      action: "Publish Social Post",
      status: "failure",
      details: `Failed to publish social post ID: ${req.params.id}`
    });
    
    return res.status(500).json({ message: "Failed to publish social post" });
  }
});

router.post("/api/admin/social-posts/:id/unpublish", isAdmin, async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const updated = storage.setSocialPostStatus(id, 'draft');
    if (!updated) return res.status(404).json({ message: "Social post not found" });
    
    // Log social post unpublishing
    storage.logAdminAction({
      username: req.session?.user?.role || "admin",
      action: "Unpublish Social Post",
      status: "success",
      details: `Unpublished social post ID: ${id}`
    });
    
    return res.json(updated);
  } catch (error) {
    console.error("Error unpublishing social post:", error);
    
    // Log failed social post unpublishing
    storage.logAdminAction({
      username: req.session?.user?.role || "admin",
      action: "Unpublish Social Post",
      status: "failure",
      details: `Failed to unpublish social post ID: ${req.params.id}`
    });
    
    return res.status(500).json({ message: "Failed to unpublish social post" });
  }
});

// Track resource downloads (no-op for now)
router.post("/api/resources/:id/download", async (_req: Request, res: Response) => {
  return res.json({ success: true });
});

// Resource Management API
router.get("/api/resources", async (req: Request, res: Response) => {
  console.log("[DEBUG] /api/resources req.session:", req.session);
  console.log("[DEBUG] /api/resources req.user:", req.user);
  try {
    const resources = await storage.getResources();
    console.log("[DEBUG] Resources fetched:", resources.length);
    
    // Add pagination support
    const page = parseInt(req.query.page as string) || 0;
    const search = (req.query.search as string) || '';
    const pageSize = 10;
    
    // Filter resources if search parameter is provided
    let filteredResources = resources;
    if (search) {
      filteredResources = resources.filter((resource: any) => 
        resource.title?.toLowerCase().includes(search.toLowerCase()) ||
        resource.description?.toLowerCase().includes(search.toLowerCase()) ||
        resource.category?.toLowerCase().includes(search.toLowerCase()) ||
        resource.author?.toLowerCase().includes(search.toLowerCase())
      );
    }
    
    // Paginate results
    const startIndex = page * pageSize;
    const endIndex = startIndex + pageSize;
    const paginatedResources = filteredResources.slice(startIndex, endIndex);
    
    // Ensure we always return an array, even if empty
    res.json(paginatedResources || []);
  } catch (error) {
    console.error("Error fetching resources:", error);
    res.status(500).json({ message: "Failed to fetch resources" });
  }
});

router.post("/api/resources", isAdmin, async (req: Request, res: Response) => {
  console.log('Received resource creation request:', req.body);
  try {
    const { title, description, type, category, author } = req.body;
    if (!title || !description) {
      return res.status(400).json({ message: "Title and description are required" });
    }
    const resource = await storage.createResource({ title, description, type, category, author });
    
    // Log resource creation
    storage.logAdminAction({
      username: req.session?.user?.role || "admin",
      action: "Create Resource",
      status: "success",
      details: `Created resource: "${title || 'Untitled'}"`
    });
    
    res.status(201).json(resource);
  } catch (error) {
    console.error("Error creating resource:", error);
    
    // Log failed resource creation
    storage.logAdminAction({
      username: req.session?.user?.role || "admin",
      action: "Create Resource",
      status: "failure",
      details: `Failed to create resource: ${error instanceof Error ? error.message : 'Unknown error'}`
    });
    
    res.status(400).json({ message: "Invalid resource data" });
  }
});

router.put("/api/resources/:id", isAdmin, async (req: Request, res: Response) => {
  console.log('Received resource update request:', req.body);
  try {
    const id = parseInt(req.params.id);
    const { title, description, status, type, category, author } = req.body;
    const updated = storage.updateResource(id, { title, description, status, type, category, author });
    if (!updated) {
      return res.status(404).json({ message: "Resource not found" });
    }
    
    // Log resource update
    storage.logAdminAction({
      username: req.session?.user?.role || "admin",
      action: "Update Resource",
      status: "success",
      details: `Updated resource ID: ${id}`
    });
    
    return res.json(updated);
  } catch (error) {
    console.error("Error updating resource:", error);
    
    // Log failed resource update
    storage.logAdminAction({
      username: req.session?.user?.role || "admin",
      action: "Update Resource",
      status: "failure",
      details: `Failed to update resource ID: ${req.params.id}`
    });
    
    return res.status(500).json({ message: "Failed to update resource" });
  }
});

router.delete("/api/resources/:id", isAdmin, async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ message: "Invalid resource ID" });
    }
    const deleted = storage.deleteResource(id);
    if (!deleted) {
      return res.status(404).json({ message: "Resource not found or already deleted" });
    }
    
    // Log resource deletion
    storage.logAdminAction({
      username: req.session?.user?.role || "admin",
      action: "Delete Resource",
      status: "success",
      details: `Deleted resource ID: ${id}`
    });
    
    return res.json({ message: "Resource deleted successfully" });
  } catch (error) {
    console.error("Error deleting resource:", error);
    
    // Log failed resource deletion
    storage.logAdminAction({
      username: req.session?.user?.role || "admin",
      action: "Delete Resource",
      status: "failure",
      details: `Failed to delete resource ID: ${req.params.id}`
    });
    
    return res.status(500).json({ message: error instanceof Error ? error.message : "Failed to delete resource" });
  }
});

router.post("/api/resources/:id/publish", isAdmin, async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const updated = storage.setResourceStatus(id, 'published');
    if (!updated) {
      return res.status(404).json({ message: "Resource not found" });
    }
    
    // Log resource publishing
    storage.logAdminAction({
      username: req.session?.user?.role || "admin",
      action: "Publish Resource",
      status: "success",
      details: `Published resource ID: ${id}`
    });
    
    return res.json(updated);
  } catch (error) {
    console.error("Error publishing resource:", error);
    
    // Log failed resource publishing
    storage.logAdminAction({
      username: req.session?.user?.role || "admin",
      action: "Publish Resource",
      status: "failure",
      details: `Failed to publish resource ID: ${req.params.id}`
    });
    
    return res.status(500).json({ message: "Failed to publish resource" });
  }
});

router.post("/api/resources/:id/unpublish", isAdmin, async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const updated = storage.setResourceStatus(id, 'draft');
    if (!updated) {
      return res.status(404).json({ message: "Resource not found" });
    }
    
    // Log resource unpublishing
    storage.logAdminAction({
      username: req.session?.user?.role || "admin",
      action: "Unpublish Resource",
      status: "success",
      details: `Unpublished resource ID: ${id}`
    });
    
    return res.json(updated);
  } catch (error) {
    console.error("Error unpublishing resource:", error);
    
    // Log failed resource unpublishing
    storage.logAdminAction({
      username: req.session?.user?.role || "admin",
      action: "Unpublish Resource",
      status: "failure",
      details: `Failed to unpublish resource ID: ${req.params.id}`
    });
    
    return res.status(500).json({ message: "Failed to unpublish resource" });
  }
});

// Register counter routes
counterRoutes(router);

// Admin actions routes
router.get("/api/admin/actions", isAdmin, (req: Request, res: Response) => {
  try {
    const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;
    const actions = storage.getAdminActions(limit);
    res.json(actions);
  } catch (error) {
    console.error("Error fetching admin actions:", error);
    res.status(500).json({ message: "Failed to fetch admin actions" });
  }
});

router.post("/api/admin/actions", isAdmin, (req: Request, res: Response) => {
  try {
    const { action, status, details } = req.body;
    if (!action || !status) {
      return res.status(400).json({ message: "Action and status are required" });
    }
    
    const username = req.session?.user?.role || "admin";
    const adminAction = storage.logAdminAction({
      username,
      action,
      status: status === "success" ? "success" : "failure",
      details
    });
    
    res.status(201).json(adminAction);
  } catch (error) {
    console.error("Error logging admin action:", error);
    res.status(400).json({ message: "Invalid admin action data" });
  }
});

// Import and use hero-images routes
import heroImagesRoutes from './routes/hero-images';
router.use('/api/hero-images', heroImagesRoutes);

// Export the router setup function
export async function registerRoutes(app: express.Express): Promise<ReturnType<typeof createServer>> {
  // Serve static files from attached_assets directory
  const path = require('path');
  const assetsPath = path.join(__dirname, '../attached_assets');
  
  // Custom error handler for static files
  app.use('/assets', express.static(assetsPath), (req, res, next) => {
    // If file not found, return a default image or 404 with proper error message
    res.status(404).json({
      error: 'Asset not found',
      message: `The requested asset '${req.path}' could not be found.`
    });
  });
  
  console.log('Serving static files from:', assetsPath);
  
  // Register all routes
  app.use('/', router);

  // Create and return HTTP server
  const httpServer = createServer(app);
  return httpServer;
}

// Export the router for use in other files
export default router;
