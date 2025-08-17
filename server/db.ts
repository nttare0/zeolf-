import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import * as schema from "@shared/schema";

const dbUrl = process.env.DATABASE_URL || 'sqlite.db';
const sqlite = new Database(dbUrl);
export const db = drizzle(sqlite, { schema });