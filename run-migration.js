// Node.js script to run SQLite migration for resources table
const fs = require('fs');
const Database = require('better-sqlite3');

const dbFile = 'sqlite.db';
const migrationFile = 'server/migrations/001_create_resources.sql';

const sql = fs.readFileSync(migrationFile, 'utf8');
const db = new Database(dbFile);

db.exec(sql);
console.log('Migration complete: resources table created (if not exists).');
db.close();
