// Node.js script to run all SQLite migrations
const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');

const dbFile = 'sqlite.db';
const migrationsDir = 'server/migrations';

// Get all migration files
const migrationFiles = fs.readdirSync(migrationsDir)
  .filter(file => file.endsWith('.sql'))
  .sort(); // This will ensure migrations run in order by filename

const db = new Database(dbFile);

// Run each migration
migrationFiles.forEach(file => {
  console.log(`Running migration: ${file}`);
  const migrationPath = path.join(migrationsDir, file);
  const sql = fs.readFileSync(migrationPath, 'utf8');
  
  try {
    // Split the SQL into separate statements
    const statements = sql.split(';').filter(stmt => stmt.trim());
    
    // Execute each statement separately
    statements.forEach(statement => {
      try {
        if (statement.trim()) {
          db.exec(statement);
        }
      } catch (error) {
        if (error.message.includes('duplicate column name') || 
            error.message.includes('table already exists')) {
          console.log(`Skipping existing object in ${file}`);
        } else {
          console.error(`Error in ${file}:`, error.message);
        }
      }
    });
    console.log(`Migration complete: ${file}`);
  } catch (error) {
    console.error(`Error processing ${file}:`, error.message);
  }
});

db.close();
console.log('All migrations complete.');
