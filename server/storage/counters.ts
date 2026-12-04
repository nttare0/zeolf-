import Database from 'better-sqlite3';
import { getDatabasePath } from '../db-path';

// Simple counter storage implementation
export const counterStorage = {
  async trackDownload(resourceId: number) {
    try {
      const db = new Database(getDatabasePath());
      
      // Begin transaction
      const transaction = db.transaction(() => {
        // 1. Increment the downloads counter in the resources table
        const updateResource = db.prepare('UPDATE resources SET downloads = downloads + 1 WHERE id = ?');
        const updateResult = updateResource.run(resourceId);
        
        // 2. Add a record to the resource_downloads table
        const insertDownload = db.prepare('INSERT INTO resource_downloads (resource_id, downloaded_at) VALUES (?, ?)');
        const now = Date.now();
        const insertResult = insertDownload.run(resourceId, now);
        
        return { updateResult, insertResult };
      });
      
      // Execute the transaction
      const result = transaction();
      db.close();
      
      console.log(`Tracked download for resource ${resourceId}`);
      return { success: true };
    } catch (error) {
      console.error(`Error tracking download for resource ${resourceId}:`, error);
      return { success: false, error: (error as Error).message };
    }
  },

  async registerForEvent(eventId: number, email: string) {
    console.log(`Registering ${email} for event ${eventId}`);
    return { success: true };
  },

  async subscribeToNewsletter(newsletterId: number, email: string) {
    console.log(`Subscribing ${email} to newsletter ${newsletterId}`);
    return { success: true };
  },

  async getResourceDownloads(resourceId: number) {
    try {
      const db = new Database(getDatabasePath());
      
      // Get the download count from the resources table
      const getDownloads = db.prepare('SELECT downloads FROM resources WHERE id = ?');
      const result = getDownloads.get(resourceId) as { downloads?: number } | undefined;
      db.close();
      
      console.log(`Retrieved download count for resource ${resourceId}: ${result?.downloads || 0}`);
      return result?.downloads || 0;
    } catch (error) {
      console.error(`Error getting download count for resource ${resourceId}:`, error);
      return 0;
    }
  },

  async getEventRegistrations(eventId: number) {
    console.log(`Getting registration count for event ${eventId}`);
    return 0;
  },

  async getNewsletterSubscribers(newsletterId: number) {
    console.log(`Getting subscriber count for newsletter ${newsletterId}`);
    return 0;
  }
};