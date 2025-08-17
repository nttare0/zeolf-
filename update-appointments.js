-- Run the new migration
const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3');
const { open } = require('sqlite');

async function runMigration() {
  const db = await open({
    filename: './sqlite.db',
    driver: sqlite3.Database
  });

  console.log('Running appointment table update migration...');
  
  try {
    // Begin transaction
    await db.run('BEGIN TRANSACTION');

    // Drop the existing appointments table
    await db.run('DROP TABLE IF EXISTS appointments');

    // Create new appointments table with correct schema
    await db.run(`
      CREATE TABLE appointments (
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
      )
    `);

    // Commit transaction
    await db.run('COMMIT');
    console.log('Migration completed successfully!');

  } catch (error) {
    // Rollback on error
    await db.run('ROLLBACK');
    console.error('Error during migration:', error);
    process.exit(1);
  }

  await db.close();
}

runMigration();
