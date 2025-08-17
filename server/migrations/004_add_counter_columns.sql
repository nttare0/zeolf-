-- Add missing columns to resources table
ALTER TABLE resources ADD COLUMN downloads INTEGER DEFAULT 0;
ALTER TABLE resources ADD COLUMN type TEXT DEFAULT 'other';

-- Create events table
CREATE TABLE IF NOT EXISTS events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  description TEXT,
  date TEXT,
  type TEXT,
  registrations INTEGER DEFAULT 0,
  status TEXT DEFAULT 'upcoming',
  created_at INTEGER,
  updated_at INTEGER
);

-- Create newsletters table
CREATE TABLE IF NOT EXISTS newsletters (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  description TEXT,
  subscribers INTEGER DEFAULT 0,
  status TEXT DEFAULT 'active',
  created_at INTEGER,
  updated_at INTEGER
);

-- Create registrations table for tracking event registrations
CREATE TABLE IF NOT EXISTS event_registrations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  event_id INTEGER NOT NULL,
  email TEXT NOT NULL,
  created_at INTEGER,
  FOREIGN KEY (event_id) REFERENCES events(id)
);

-- Create newsletter subscriptions table
CREATE TABLE IF NOT EXISTS newsletter_subscriptions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  newsletter_id INTEGER NOT NULL,
  email TEXT NOT NULL,
  created_at INTEGER,
  FOREIGN KEY (newsletter_id) REFERENCES newsletters(id)
);

-- Create resource_downloads table for tracking downloads
CREATE TABLE IF NOT EXISTS resource_downloads (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  resource_id INTEGER NOT NULL,
  downloaded_at INTEGER,
  FOREIGN KEY (resource_id) REFERENCES resources(id)
);
