const Database = require('better-sqlite3');

async function migrate() {
  try {
    const db = new Database('sqlite.db');
    
    // Add new columns
    const migrations = [
      'ALTER TABLE resources ADD COLUMN type TEXT;',
      'ALTER TABLE resources ADD COLUMN category TEXT;',
      'ALTER TABLE resources ADD COLUMN author TEXT;'
    ];

    // Execute each migration statement separately
    for (const migration of migrations) {
      try {
        db.exec(migration);
        console.log('Successfully executed:', migration);
      } catch (err) {
        // If column already exists, that's fine - continue with next migration
        if (!err.message.includes('duplicate column name')) {
          throw err;
        }
        console.log('Column might already exist, continuing...');
      }
    }

    console.log('Migration completed successfully');
    db.close();
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

migrate();
