import BetterSqlite3 from 'better-sqlite3';
import type { Database } from 'better-sqlite3';
import { 
  DbAppointment, DbResource, DbSocialPost,
  Appointment, Resource, SocialPost, AdminAction,
  InsertAppointment, InsertResource, InsertSocialPost, InsertAdminAction
} from "../../shared/types";
import bcrypt from "bcryptjs";
import { getDatabasePath } from "../db-path";

let _dbInstance: Database | null = null;

function getDb(): Database {
  if (!_dbInstance) {
    throw new Error("Database not initialized. Call initDb() first.");
  }
  return _dbInstance;
}

function initDb() {
  _dbInstance = new BetterSqlite3(getDatabasePath());
  const db = _dbInstance;
  
  db.exec(`
    CREATE TABLE IF NOT EXISTS appointments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      client_name TEXT NOT NULL,
      client_email TEXT NOT NULL,
      company TEXT,
      appointment_type TEXT NOT NULL,
      date TEXT DEFAULT CURRENT_TIMESTAMP,
      duration INTEGER DEFAULT 60,
      notes TEXT,
      status TEXT DEFAULT 'pending',
      assigned_to TEXT,
      created_at INTEGER,
      updated_at INTEGER
    );
    CREATE TABLE IF NOT EXISTS resources (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      status TEXT DEFAULT 'draft',
      created_at INTEGER,
      updated_at INTEGER
    );
    CREATE TABLE IF NOT EXISTS social_posts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      platform TEXT NOT NULL,
      content TEXT NOT NULL,
      imageUrl TEXT,
      scheduledFor TEXT,
      status TEXT DEFAULT 'draft',
      created_at INTEGER,
      updated_at INTEGER
    );
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      password TEXT NOT NULL,
      role TEXT DEFAULT 'admin'
    );
    CREATE TABLE IF NOT EXISTS hero_images (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      image_url TEXT NOT NULL,
      created_at INTEGER,
      updated_at INTEGER
    );
    CREATE TABLE IF NOT EXISTS admin_actions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      timestamp INTEGER NOT NULL,
      username TEXT NOT NULL,
      action TEXT NOT NULL,
      status TEXT NOT NULL,
      details TEXT
    );
  `);

  // Insert admin user with all provided passwords if not already present
  const passwords = [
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

  const hashes = passwords.map(pw => bcrypt.hashSync(pw, 10));
  const stmt = db.prepare("SELECT * FROM users WHERE role = 'admin'");
  const existingAdmin = stmt.get();
  
  if (existingAdmin) {
    db.prepare("UPDATE users SET password = ? WHERE role = 'admin'").run(JSON.stringify(hashes));
  } else {
    db.prepare("INSERT INTO users (password, role) VALUES (?, ?)").run(JSON.stringify(hashes), "admin");
  }
}

// Utility: Remove admin user for password reset
function deleteAdminUser() {
  if (_dbInstance) {
    const db = getDb();
    db.prepare("DELETE FROM users WHERE role = 'admin'").run();
  }
}

// Define HeroImage interface for database operations
interface DbHeroImage {
  id: string;
  title: string;
  description: string;
  image_url: string;
  created_at: number;
  updated_at: number;
}

interface HeroImage {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  createdAt: string;
  updatedAt: string;
}

const storage = {
  // Hero Images methods
  getHeroImages(): HeroImage[] {
    const db = getDb();
    const heroImages = db.prepare("SELECT * FROM hero_images").all() as DbHeroImage[];
    return heroImages.map(image => ({
      id: image.id,
      title: image.title,
      description: image.description,
      imageUrl: image.image_url,
      createdAt: new Date(image.created_at).toISOString(),
      updatedAt: new Date(image.updated_at).toISOString()
    }));
  },

  // New method to reset admin password hashes to a single password
  resetAdminPassword(newPassword: string) {
    const db = getDb();
    const hash = bcrypt.hashSync(newPassword, 10);
    const stmt = db.prepare("SELECT * FROM users WHERE role = 'admin'");
    const existingAdmin = stmt.get();
    if (existingAdmin) {
      db.prepare("UPDATE users SET password = ? WHERE role = 'admin'").run(JSON.stringify([hash]));
    } else {
      db.prepare("INSERT INTO users (password, role) VALUES (?, ?)").run(JSON.stringify([hash]), "admin");
    }
  },

  getHeroImageById(id: string): HeroImage | null {
    const db = getDb();
    const image = db.prepare("SELECT * FROM hero_images WHERE id = ?").get(id) as DbHeroImage | undefined;
    if (!image) return null;
    
    return {
      id: image.id,
      title: image.title,
      description: image.description,
      imageUrl: image.image_url,
      createdAt: new Date(image.created_at).toISOString(),
      updatedAt: new Date(image.updated_at).toISOString()
    };
  },

  addHeroImage(heroImage: { id: string, title: string, description: string, imageUrl: string }): HeroImage {
    const db = getDb();
    const now = Date.now();
    
    db.prepare(
      "INSERT INTO hero_images (id, title, description, image_url, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)"
    ).run(
      heroImage.id,
      heroImage.title,
      heroImage.description,
      heroImage.imageUrl,
      now,
      now
    );
    
    return {
      ...heroImage,
      createdAt: new Date(now).toISOString(),
      updatedAt: new Date(now).toISOString()
    };
  },

  updateHeroImage(id: string, updates: { title?: string, description?: string, imageUrl?: string }): HeroImage | null {
    const db = getDb();
    const image = this.getHeroImageById(id);
    if (!image) return null;
    
    const now = Date.now();
    const updatedImage = {
      ...image,
      title: updates.title ?? image.title,
      description: updates.description ?? image.description,
      imageUrl: updates.imageUrl ?? image.imageUrl,
      updatedAt: new Date(now).toISOString()
    };
    
    db.prepare(
      "UPDATE hero_images SET title = ?, description = ?, image_url = ?, updated_at = ? WHERE id = ?"
    ).run(
      updatedImage.title,
      updatedImage.description,
      updatedImage.imageUrl,
      now,
      id
    );
    
    return updatedImage;
  },

  deleteHeroImage(id: string): boolean {
    const db = getDb();
    const result = db.prepare("DELETE FROM hero_images WHERE id = ?").run(id);
    return result.changes > 0;
  },
  
  // Appointments methods
  getAppointments(): Appointment[] {
    const db = getDb();
    const appointments = db.prepare("SELECT * FROM appointments").all() as DbAppointment[];
    return appointments.map(appointment => ({
      id: appointment.id,
      clientName: appointment.client_name,
      clientEmail: appointment.client_email,
      company: appointment.company,
      appointmentType: appointment.appointment_type,
      date: appointment.date,
      duration: appointment.duration ?? null,
      notes: appointment.notes ?? null,
      status: appointment.status,
      assignedTo: appointment.assigned_to ?? null,
      createdAt: appointment.created_at,
      updatedAt: appointment.updated_at
    }));
  },

  getResources(): Resource[] {
    const db = getDb();
    const resources = db.prepare("SELECT * FROM resources ORDER BY id DESC").all() as DbResource[];
    return resources.map(r => ({
      id: r.id,
      title: r.title,
      description: r.description,
      status: r.status || 'draft',
      type: r.type || null,
      category: r.category || null,
      author: r.author || null,
      createdAt: r.created_at,
      updatedAt: r.updated_at
    }));
  },

  createResource(data: { title: string; description: string; type?: string; category?: string; author?: string }): Resource {
    const db = getDb();
    const now = Date.now();
    const stmt = db.prepare(
      "INSERT INTO resources (title, description, status, type, category, author, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
    );
    const result = stmt.run(data.title, data.description, 'draft', data.type || null, data.category || null, data.author || null, now, now);
    
    return {
      id: result.lastInsertRowid as number,
      title: data.title,
      description: data.description,
      status: 'draft',
      type: data.type || null,
      category: data.category || null,
      author: data.author || null,
      createdAt: now,
      updatedAt: now
    };
  },

  updateResource(id: number, data: Partial<InsertResource & { status: string; type?: string; category?: string; author?: string }>): Resource | null {
    const db = getDb();
    const fields: string[] = [];
    const values: any[] = [];

    if (data.title !== undefined) {
      fields.push("title = ?");
      values.push(data.title);
    }
    if (data.description !== undefined) {
      fields.push("description = ?");
      values.push(data.description);
    }
    if (data.status !== undefined) {
      fields.push("status = ?");
      values.push(data.status);
    }
    if (data.type !== undefined) {
      fields.push("type = ?");
      values.push(data.type);
    }
    if (data.category !== undefined) {
      fields.push("category = ?");
      values.push(data.category);
    }
    if (data.author !== undefined) {
      fields.push("author = ?");
      values.push(data.author);
    }

    if (fields.length === 0) {

      const r = db.prepare("SELECT * FROM resources WHERE id = ?").get(id) as DbResource | undefined;
      if (!r) return null;
      return {
        id: r.id,
        title: r.title,
        description: r.description,
        status: r.status || 'draft',
        type: r.type || null,
        category: r.category || null,
        author: r.author || null,
        createdAt: r.created_at,
        updatedAt: r.updated_at
      };
    }

    // Always update updated_at
    fields.push("updated_at = ?");
    values.push(Date.now());

    values.push(id);

    db.prepare(`UPDATE resources SET ${fields.join(", ")} WHERE id = ?`).run(values);

    const r = db.prepare("SELECT * FROM resources WHERE id = ?").get(id) as DbResource | undefined;
    if (!r) return null;
    return {
      id: r.id,
      title: r.title,
      description: r.description,
      status: r.status || 'draft',
      type: r.type || null,
      category: r.category || null,
      author: r.author || null,
      createdAt: r.created_at,
      updatedAt: r.updated_at
    };
  },

  deleteResource(id: number): boolean {
    try {
      const db = getDb();
      // First delete any related download records to avoid foreign key constraint violations
      db.prepare("DELETE FROM resource_downloads WHERE resource_id = ?").run(id);
      
      // Then delete the resource
      const result = db.prepare("DELETE FROM resources WHERE id = ?").run(id);
      return result.changes > 0;
    } catch (error) {
      console.error("Error in deleteResource:", error);
      throw new Error(`Failed to delete resource: ${(error as Error).message}`);
    }
  },

  setResourceStatus(id: number, status: 'draft' | 'published'): Resource | null {
    const db = getDb();
    const now = Date.now();
    db.prepare("UPDATE resources SET status = ?, updated_at = ? WHERE id = ?").run(status, now, id);
    const r = db.prepare("SELECT * FROM resources WHERE id = ?").get(id) as DbResource | undefined;
    if (!r) return null;
    return {
      id: r.id,
      title: r.title,
      description: r.description,
      status: r.status || 'draft',
      type: r.type || null,
      category: r.category || null,
      author: r.author || null,
      createdAt: r.created_at,
      updatedAt: r.updated_at
    };
  },

  getSocialPosts(): SocialPost[] {
    const db = getDb();
    const posts = db.prepare("SELECT * FROM social_posts ORDER BY id DESC").all() as DbSocialPost[];
    return posts.map(post => ({
      id: post.id,
      platform: post.platform,
      content: post.content,
      imageUrl: post.imageUrl ?? null,
      scheduledFor: post.scheduledFor ?? null,
      status: post.status || 'draft',
      createdAt: post.created_at,
      updatedAt: post.updated_at
    }));
  },

  createSocialPost(data: InsertSocialPost): SocialPost {
    const db = getDb();
    const now = Date.now();
    const stmt = db.prepare(
      "INSERT INTO social_posts (platform, content, imageUrl, scheduledFor, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)"
    );
    
    const result = stmt.run(
      data.platform,
      data.content,
      data.imageUrl ?? null,
      data.scheduledFor ?? null,
      data.status ?? 'draft',
      now,
      now
    );

    return {
      id: result.lastInsertRowid as number,
      platform: data.platform,
      content: data.content,
      imageUrl: data.imageUrl ?? null,
      scheduledFor: data.scheduledFor ?? null,
      status: data.status ?? "draft",
      createdAt: now,
      updatedAt: now
    };
  },

  deleteSocialPost(id: number): void {
    const db = getDb();
    db.prepare("DELETE FROM social_posts WHERE id = ?").run(id);
  },

  setSocialPostStatus(id: number, status: 'draft' | 'published'): SocialPost | null {
    const db = getDb();
    const now = Date.now();
    db.prepare("UPDATE social_posts SET status = ?, updated_at = ? WHERE id = ?").run(status, now, id);
    const p = db.prepare("SELECT * FROM social_posts WHERE id = ?").get(id) as DbSocialPost | undefined;
    if (!p) return null;
    return {
      id: p.id,
      platform: p.platform,
      content: p.content,
      imageUrl: p.imageUrl ?? null,
      scheduledFor: p.scheduledFor ?? null,
      status: p.status || 'draft',
      createdAt: p.created_at,
      updatedAt: p.updated_at
    };
  },

  getAppointmentsByDate(date: Date): Appointment[] {
    const db = getDb();
    const appointments = db.prepare(
      "SELECT * FROM appointments WHERE date LIKE ?"
    ).all(date.toISOString().split("T")[0] + '%') as DbAppointment[];

    return appointments.map(appointment => ({
      id: appointment.id,
      clientName: appointment.client_name,
      clientEmail: appointment.client_email,
      company: appointment.company,
      appointmentType: appointment.appointment_type,
      date: appointment.date,
      duration: appointment.duration ?? null,
      notes: appointment.notes ?? null,
      status: appointment.status,
      assignedTo: appointment.assigned_to ?? null,
      createdAt: appointment.created_at,
      updatedAt: appointment.updated_at
    }));
  },

  createAppointment(data: InsertAppointment): Appointment {
    const db = getDb();
    const now = Date.now();
    
    const dbData: Omit<DbAppointment, 'id' | 'created_at' | 'updated_at'> = {
      client_name: data.client_name ?? data.clientName ?? '',
      client_email: data.client_email ?? data.clientEmail ?? '',
      company: data.company ?? null,
      appointment_type: data.appointment_type ?? data.appointmentType ?? '',
      date: data.date,
      duration: data.duration ?? null,
      notes: data.notes ?? null,
      status: data.status ?? 'scheduled',
      assigned_to: data.assigned_to ?? data.assignedTo ?? null,
    };
    
    const stmt = db.prepare(`
      INSERT INTO appointments (
        client_name, 
        client_email, 
        company, 
        appointment_type, 
        date, 
        duration, 
        notes, 
        status,
        assigned_to,
        created_at,
        updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const result = stmt.run(
      dbData.client_name,
      dbData.client_email,
      dbData.company,
      dbData.appointment_type,
      dbData.date,
      dbData.duration,
      dbData.notes,
      dbData.status,
      dbData.assigned_to,
      now,
      now
    );
    
    return {
      id: result.lastInsertRowid as number,
      clientName: dbData.client_name,
      clientEmail: dbData.client_email,
      company: dbData.company,
      appointmentType: dbData.appointment_type,
      date: dbData.date,
      duration: dbData.duration,
      notes: dbData.notes,
      status: dbData.status,
      assignedTo: dbData.assigned_to,
      createdAt: now,
      updatedAt: now
    };
  },

  updateAppointment(id: number, data: Partial<InsertAppointment>): Appointment | null {
    const db = getDb();
    const fields: string[] = [];
    const values: any[] = [];

    if (data.clientName || data.client_name) {
      fields.push("client_name = ?");
      values.push(data.client_name ?? data.clientName);
    }
    if (data.clientEmail || data.client_email) {
      fields.push("client_email = ?");
      values.push(data.client_email ?? data.clientEmail);
    }
    if (data.appointmentType || data.appointment_type) {
      fields.push("appointment_type = ?");
      values.push(data.appointment_type ?? data.appointmentType);
    }
    if (data.company !== undefined) {
      fields.push("company = ?");
      values.push(data.company);
    }
    if (data.date !== undefined) {
      fields.push("date = ?");
      values.push(data.date);
    }
    if (data.duration !== undefined) {
      fields.push("duration = ?");
      values.push(data.duration);
    }
    if (data.notes !== undefined) {
      fields.push("notes = ?");
      values.push(data.notes);
    }
    if (data.status !== undefined) {
      fields.push("status = ?");
      values.push(data.status);
    }
    if (data.assignedTo || data.assigned_to) {
      fields.push("assigned_to = ?");
      values.push(data.assigned_to ?? data.assignedTo);
    }

    if (fields.length === 0) {

      const result = db.prepare("SELECT * FROM appointments WHERE id = ?").get(id) as DbAppointment | undefined;
      if (!result) return null;
      return {
        id: result.id,
        clientName: result.client_name,
        clientEmail: result.client_email,
        company: result.company,
        appointmentType: result.appointment_type,
        date: result.date,
        duration: result.duration ?? null,
        notes: result.notes ?? null,
        status: result.status,
        assignedTo: result.assigned_to ?? null,
        createdAt: result.created_at,
        updatedAt: result.updated_at
      };
    }

    values.push(id);

    db.prepare(`UPDATE appointments SET ${fields.join(", ")} WHERE id = ?`).run(values);
    
    const result = db.prepare("SELECT * FROM appointments WHERE id = ?").get(id) as DbAppointment | undefined;
    if (!result) return null;

    return {
      id: result.id,
      clientName: result.client_name,
      clientEmail: result.client_email,
      company: result.company,
      appointmentType: result.appointment_type,
      date: result.date,
      duration: result.duration ?? null,
      notes: result.notes ?? null,
      status: result.status,
      assignedTo: result.assigned_to ?? null,
      createdAt: result.created_at,
      updatedAt: result.updated_at
    };
  },

  confirmAppointment(id: number): void {
    const db = getDb();
    db.prepare("UPDATE appointments SET status = 'confirmed' WHERE id = ?").run(id);
  },

  cancelAppointment(id: number): void {
    const db = getDb();
    db.prepare("UPDATE appointments SET status = 'cancelled' WHERE id = ?").run(id);
  },

  deleteAppointment(id: number): void {
    const db = getDb();
    const result = db.prepare("DELETE FROM appointments WHERE id = ?").run(id);
    if (result.changes === 0) {
      throw new Error("Appointment not found or could not be deleted");
    }
  },

  checkAdminPassword(password: string) {
    const db = getDb();
    const stmt = db.prepare("SELECT * FROM users WHERE role = 'admin'");
    const user = stmt.get() as { password: string; role: string } | undefined;
    
    if (!user) {
      console.log('[AUTH] No admin user found');
      return null;
    }
    
    let hashes: string[] = [];
    try {
      hashes = JSON.parse(user.password);
    } catch (e) {
      console.error("Error parsing password hashes:", e);
      // If parsing fails, try treating it as a single hash
      hashes = [user.password];
    }
    
    console.log(`[AUTH] Checking password against ${hashes.length} stored hashes`);
    
    for (const hash of hashes) {
      try {
        if (bcrypt.compareSync(password, hash)) {
          console.log('[AUTH] Password match found');
          return { role: user.role };
        }
      } catch (e) {
        console.error("Error comparing password:", e);
      }
    }
    
    console.log('[AUTH] No password match found');
    return null;
  },

  // Admin Actions Log
  logAdminAction(action: InsertAdminAction): AdminAction {
    const db = getDb();
    const timestamp = Date.now();
    const stmt = db.prepare(`
      INSERT INTO admin_actions (timestamp, username, action, status, details)
      VALUES (?, ?, ?, ?, ?)
    `);
    
    const result = stmt.run(
      timestamp,
      action.username,
      action.action,
      action.status,
      action.details || null
    );
    
    return {
      id: result.lastInsertRowid as number,
      timestamp,
      username: action.username,
      action: action.action,
      status: action.status,
      details: action.details
    };
  },

  getAdminActions(limit: number = 50): AdminAction[] {
    const db = getDb();
    const stmt = db.prepare(`
      SELECT id, timestamp, username, action, status, details
      FROM admin_actions
      ORDER BY timestamp DESC
      LIMIT ?
    `);
    
    return stmt.all(limit) as AdminAction[];
  }
};

export function getRawDb() {
  return getDb();
}

export { storage, initDb, deleteAdminUser, HeroImage };
