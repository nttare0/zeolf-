// Counter related routes
import { Request, Response } from 'express';
import { counterStorage } from './storage/counters';

export const counterRoutes = (app: any) => {
  // Resource download tracking
  app.post("/api/resources/:id/download", async (req: Request, res: Response) => {
    try {
      const resourceId = parseInt(req.params.id);
      const result = await counterStorage.trackDownload(resourceId);
      res.json(result);
    } catch (error) {
      console.error("Error tracking download:", error);
      res.status(500).json({ message: "Failed to track download" });
    }
  });

  // Event registration
  app.post("/api/events/:id/register", async (req: Request, res: Response) => {
    try {
      const eventId = parseInt(req.params.id);
      const { email } = req.body;
      
      if (!email) {
        return res.status(400).json({ message: "Email is required" });
      }
      
      const result = await counterStorage.registerForEvent(eventId, email);
      
      if (!result.success) {
        return res.status(400).json({ message: (result as any).message || (result as any).error || "Request failed" });
      }
      
      res.json(result);
    } catch (error) {
      console.error("Error registering for event:", error);
      res.status(500).json({ message: "Failed to register for event" });
    }
  });

  // Newsletter subscription
  app.post("/api/newsletters/:id/subscribe", async (req: Request, res: Response) => {
    try {
      const newsletterId = parseInt(req.params.id);
      const { email } = req.body;
      
      if (!email) {
        return res.status(400).json({ message: "Email is required" });
      }
      
      const result = await counterStorage.subscribeToNewsletter(newsletterId, email);
      
      if (!result.success) {
        return res.status(400).json({ message: (result as any).message || (result as any).error || "Request failed" });
      }
      
      res.json(result);
    } catch (error) {
      console.error("Error subscribing to newsletter:", error);
      res.status(500).json({ message: "Failed to subscribe to newsletter" });
    }
  });

  // Get resource download count
  app.get("/api/resources/:id/downloads", async (req: Request, res: Response) => {
    try {
      const resourceId = parseInt(req.params.id);
      const count = await counterStorage.getResourceDownloads(resourceId);
      res.json({ count });
    } catch (error) {
      console.error("Error getting download count:", error);
      res.status(500).json({ message: "Failed to get download count" });
    }
  });

  // Get event registration count
  app.get("/api/events/:id/registrations", async (req: Request, res: Response) => {
    try {
      const eventId = parseInt(req.params.id);
      const count = await counterStorage.getEventRegistrations(eventId);
      res.json({ count });
    } catch (error) {
      console.error("Error getting registration count:", error);
      res.status(500).json({ message: "Failed to get registration count" });
    }
  });

  // Get newsletter subscriber count
  app.get("/api/newsletters/:id/subscribers", async (req: Request, res: Response) => {
    try {
      const newsletterId = parseInt(req.params.id);
      const count = await counterStorage.getNewsletterSubscribers(newsletterId);
      res.json({ count });
    } catch (error) {
      console.error("Error getting subscriber count:", error);
      res.status(500).json({ message: "Failed to get subscriber count" });
    }
  });
};
