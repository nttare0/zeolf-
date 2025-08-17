

import { appointments, resources, socialPosts } from "@shared/schema";
import type { InsertAppointment, Appointment, Resource, InsertResource, SocialPost, InsertSocialPost } from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, gte, lte } from "drizzle-orm";

export interface IStorage {
  getAppointments(): Promise<Appointment[]>;
  getAppointmentsByDate(date: Date): Promise<Appointment[]>;
  getAppointment(id: number): Promise<Appointment | undefined>;
  createAppointment(appointment: InsertAppointment): Promise<Appointment>;
  updateAppointment(id: number, appointment: Partial<InsertAppointment>): Promise<Appointment>;
  deleteAppointment(id: number): Promise<void>;
  confirmAppointment(id: number): Promise<void>;
  cancelAppointment(id: number): Promise<void>;

  // Resource CRUD
  getResources(): Promise<Resource[]>;
  createResource(resource: InsertResource): Promise<Resource>;

  // Social Post CRUD
  getSocialPosts(): Promise<SocialPost[]>;
  createSocialPost(post: InsertSocialPost): Promise<SocialPost>;
}

export class DatabaseStorage implements IStorage {
  async getResources(): Promise<Resource[]> {
    return await db.select().from(resources).orderBy(resources.id);
  }

  async createResource(resource: InsertResource): Promise<Resource> {
    const now = Date.now();
    console.log('Creating resource:', { ...resource, createdAt: now, updatedAt: now });
    try {
      const [newResource] = await db.insert(resources).values({ ...resource, createdAt: now, updatedAt: now }).returning();
      console.log('Resource created successfully:', newResource);
      return newResource;
    } catch (error) {
      console.error('Error creating resource:', error);
      throw error;
    }
  }

  async getSocialPosts(): Promise<SocialPost[]> {
    return await db.select().from(socialPosts).orderBy(socialPosts.id);
  }

  async createSocialPost(post: InsertSocialPost): Promise<SocialPost> {
    const now = Date.now();
    const [newPost] = await db.insert(socialPosts).values({ ...post, createdAt: now, updatedAt: now }).returning();
    return newPost;
  }

  async getAppointments(): Promise<Appointment[]> {
    return await db.select().from(appointments).orderBy(desc(appointments.date));
  }

  async getAppointmentsByDate(date: Date): Promise<Appointment[]> {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);
    return await db
      .select()
      .from(appointments)
      .where(
        and(
          gte(appointments.date, startOfDay.toISOString()),
          lte(appointments.date, endOfDay.toISOString())
        )
      )
      .orderBy(appointments.date);
  }

  async getAppointment(id: number): Promise<Appointment | undefined> {
    const [appointment] = await db.select().from(appointments).where(eq(appointments.id, id));
    return appointment;
  }

  async createAppointment(appointment: InsertAppointment): Promise<Appointment> {
    const [newAppointment] = await db.insert(appointments).values(appointment).returning();
    return newAppointment;
  }

  async updateAppointment(id: number, appointment: Partial<InsertAppointment>): Promise<Appointment> {
    const [updatedAppointment] = await db
      .update(appointments)
      .set({ ...appointment, updatedAt: Date.now() })
      .where(eq(appointments.id, id))
      .returning();
    return updatedAppointment;
  }

  async deleteAppointment(id: number): Promise<void> {
    await db.delete(appointments).where(eq(appointments.id, id));
  }

  async confirmAppointment(id: number): Promise<void> {
    await db
      .update(appointments)
      .set({ status: "confirmed", updatedAt: Date.now() })
      .where(eq(appointments.id, id));
  }

  async cancelAppointment(id: number): Promise<void> {
    await db
      .update(appointments)
      .set({ status: "cancelled", updatedAt: Date.now() })
      .where(eq(appointments.id, id));
  }
}

export const storage = new DatabaseStorage();
