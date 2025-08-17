import { dbPromise } from './sqlite';

export const counterStorage = {
  async trackDownload(resourceId: number) {
    const db = await dbPromise;
    const now = Date.now();
    
    // Record the download
    await db.run(
      "INSERT INTO resource_downloads (resource_id, downloaded_at) VALUES (?, ?)",
      resourceId, now
    );
    
    // Update the download count
    await db.run(
      "UPDATE resources SET downloads = (SELECT COUNT(*) FROM resource_downloads WHERE resource_id = ?) WHERE id = ?",
      resourceId, resourceId
    );
    
    return { success: true };
  },

  async registerForEvent(eventId: number, email: string) {
    const db = await dbPromise;
    const now = Date.now();
    
    // Check if already registered
    const existing = await db.get(
      "SELECT * FROM event_registrations WHERE event_id = ? AND email = ?",
      eventId, email
    );
    
    if (existing) {
      return { success: false, message: "Already registered" };
    }
    
    // Record the registration
    await db.run(
      "INSERT INTO event_registrations (event_id, email, created_at) VALUES (?, ?, ?)",
      eventId, email, now
    );
    
    // Update the registration count
    await db.run(
      "UPDATE events SET registrations = (SELECT COUNT(*) FROM event_registrations WHERE event_id = ?) WHERE id = ?",
      eventId, eventId
    );
    
    return { success: true };
  },

  async subscribeToNewsletter(newsletterId: number, email: string) {
    const db = await dbPromise;
    const now = Date.now();
    
    // Check if already subscribed
    const existing = await db.get(
      "SELECT * FROM newsletter_subscriptions WHERE newsletter_id = ? AND email = ?",
      newsletterId, email
    );
    
    if (existing) {
      return { success: false, message: "Already subscribed" };
    }
    
    // Record the subscription
    await db.run(
      "INSERT INTO newsletter_subscriptions (newsletter_id, email, created_at) VALUES (?, ?, ?)",
      newsletterId, email, now
    );
    
    // Update the subscriber count
    await db.run(
      "UPDATE newsletters SET subscribers = (SELECT COUNT(*) FROM newsletter_subscriptions WHERE newsletter_id = ?) WHERE id = ?",
      newsletterId, newsletterId
    );
    
    return { success: true };
  },

  // Get resource download count
  async getResourceDownloads(resourceId: number) {
    const db = await dbPromise;
    const result = await db.get(
      "SELECT COUNT(*) as count FROM resource_downloads WHERE resource_id = ?",
      resourceId
    );
    return result.count;
  },

  // Get event registration count
  async getEventRegistrations(eventId: number) {
    const db = await dbPromise;
    const result = await db.get(
      "SELECT COUNT(*) as count FROM event_registrations WHERE event_id = ?",
      eventId
    );
    return result.count;
  },

  // Get newsletter subscriber count
  async getNewsletterSubscribers(newsletterId: number) {
    const db = await dbPromise;
    const result = await db.get(
      "SELECT COUNT(*) as count FROM newsletter_subscriptions WHERE newsletter_id = ?",
      newsletterId
    );
    return result.count;
  }
};
