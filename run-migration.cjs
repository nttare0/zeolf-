// Node.js script to run all SQLite migrations in the migrations folder (CommonJS)
const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');

const dbFile = 'sqlite.db';
const migrationsDir = path.join(__dirname, 'server', 'migrations');
const db = new Database(dbFile);

const migrationFiles = fs.readdirSync(migrationsDir)
  .filter(f => f.endsWith('.sql'))
  .sort();

for (const file of migrationFiles) {
  const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8');
  db.exec(sql);
  console.log(`Migration complete: ${file} applied.`);
}
db.close();
