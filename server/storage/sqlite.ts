import type { Database } from "better-sqlite3";
import { 
  DbAppointment, DbResource, DbSocialPost,
  Appointment, Resource, SocialPost,
  InsertAppointment, InsertResource, InsertSocialPost
} from "../../shared/types";

// Utility: Remove admin user for password reset
async function deleteAdminUser() {
  const db = await dbPromise;
  await db.run("DELETE FROM users WHERE role = 'admin'");
}

const sqlite3 = require("sqlite3");
const { open } = require("sqlite");
const bcrypt = require("bcryptjs");

const dbPromise = open({
  filename: "./sqlite.db",
  driver: (sqlite3 as any).default?.Database || sqlite3.Database
});

async function initDb() {
  return dbPromise.then(async db => {
    await db.exec(`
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
  `);

  // Insert admin user with all provided passwords if not already present
  // Always update admin user with correct password hashes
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
  const hashes = await Promise.all(passwords.map(pw => bcrypt.hash(pw, 10)));
  const existingAdmin = await db.get("SELECT * FROM users WHERE role = 'admin'");
  if (existingAdmin) {
    await db.run("UPDATE users SET password = ? WHERE role = 'admin'", JSON.stringify(hashes));
  } else {
    await db.run("INSERT INTO users (password, role) VALUES (?, ?)", JSON.stringify(hashes), "admin");
  }
  });
}

const storage = {
  async getAppointments(): Promise<Appointment[]> {
    const db = await dbPromise;
    const appointments = await db.all("SELECT * FROM appointments") as DbAppointment[];
    // Map snake_case to camelCase for frontend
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
  async getResources(): Promise<Resource[]> {
    const db = await dbPromise;
    const resources = await db.all("SELECT * FROM resources ORDER BY id DESC") as DbResource[];
    // Map snake_case to camelCase for frontend
    return resources.map(r => ({
      id: r.id,
      title: r.title,
      description: r.description,
      status: r.status || 'draft',
      createdAt: r.created_at,
      updatedAt: r.updated_at
    }));
  },
  async createResource(data: { title: string; description: string }) {
    const db = await dbPromise;
    const now = Date.now();
    const result = await db.run(
      "INSERT INTO resources (title, description, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?)",
      data.title, data.description, 'draft', now, now
    );
    const created = { id: result.lastID, title: data.title, description: data.description, status: 'draft', createdAt: now, updatedAt: now };
    return created;
  },
  async getSocialPosts(): Promise<SocialPost[]> {
    const db = await dbPromise;
    const posts = await db.all("SELECT * FROM social_posts ORDER BY id DESC") as DbSocialPost[];
    // Map snake_case to camelCase for frontend
    const mapped = posts.map(post => ({
      id: post.id,
      platform: post.platform,
      content: post.content,
      imageUrl: post.imageUrl ?? null,
      scheduledFor: post.scheduledFor ?? null,
      status: post.status || 'draft',
      createdAt: post.created_at,
      updatedAt: post.updated_at
    }));
    console.log("[storage.getSocialPosts] Returning:", mapped);
    return mapped;
  },
  async createSocialPost(data: InsertSocialPost): Promise<SocialPost> {
    const db = await dbPromise;
    const now = Date.now();
    
    const result = await db.run(
      "INSERT INTO social_posts (platform, content, imageUrl, scheduledFor, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
      data.platform,
      data.content,
      data.imageUrl ?? null,
      data.scheduledFor ?? null,
      data.status ?? 'draft',
      now,
      now
    );

    const created: SocialPost = {
      id: result.lastID,
      platform: data.platform,
      content: data.content,
      imageUrl: data.imageUrl ?? null,
      scheduledFor: data.scheduledFor ?? null,
      status: data.status ?? "draft",
      createdAt: now,
      updatedAt: now
    };
    console.log("[storage.createSocialPost] Created:", created);
    return created;
  },
  async getAppointmentsByDate(date: Date): Promise<Appointment[]> {
    const db = await dbPromise;
    const appointments = await db.all(
      "SELECT * FROM appointments WHERE date = ?", 
      [date.toISOString().split("T")[0]]
    ) as DbAppointment[];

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
  async createAppointment(data: InsertAppointment): Promise<Appointment> {
    const db = await dbPromise;
    const now = Date.now();
    
    // Convert from mixed case to snake_case for database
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
    
    const result = await db.run(
      `INSERT INTO appointments (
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
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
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
    
    // Return in camelCase format for frontend
    return {
      id: result.lastID,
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
  async updateAppointment(id: number, data: Partial<InsertAppointment>): Promise<Appointment | null> {
    const db = await dbPromise;
    const fields = [];
    const values = [];

    // Map fields from both camelCase and snake_case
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
      const result = await db.get("SELECT * FROM appointments WHERE id = ?", id) as DbAppointment | undefined;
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
    await db.run(`UPDATE appointments SET ${fields.join(", ")} WHERE id = ?`, values);
    
    const result = await db.get("SELECT * FROM appointments WHERE id = ?", id) as DbAppointment | undefined;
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
  async confirmAppointment(id: number): Promise<void> {
    const db = await dbPromise;
    await db.run("UPDATE appointments SET status = 'confirmed' WHERE id = ?", id);
  },

  async cancelAppointment(id: number): Promise<void> {
    const db = await dbPromise;
    await db.run("UPDATE appointments SET status = 'cancelled' WHERE id = ?", id);
  },
  async checkAdminPassword(password: string) {
    const db = await dbPromise;
    const user = await db.get("SELECT * FROM users WHERE role = 'admin'");
    if (!user) return null;
    let hashes = [];
    try {
      hashes = JSON.parse(user.password);
    } catch {
      hashes = [user.password];
    }
    for (const hash of hashes) {
      if (await bcrypt.compare(password, hash)) {
        return { role: user.role };
      }
    }
    return null;
  }
};
// Named export for direct import
// No duplicate declaration
// No duplicate declaration
export { deleteAdminUser, dbPromise, storage, initDb };