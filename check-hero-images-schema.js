const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, 'sqlite.db');
const db = new Database(dbPath);

console.log('Checking hero_images table schema...');

// Get table schema
const schema = db.prepare(`
  PRAGMA table_info(hero_images)
`).all();

console.log('hero_images table schema:');
schema.forEach(column => {
  console.log(`- ${column.name}: ${column.type} ${column.notnull ? 'NOT NULL' : ''} ${column.dflt_value ? `DEFAULT ${column.dflt_value}` : ''}`);
});

// Check if imageUrl column exists
const imageUrlColumn = schema.find(col => col.name === 'imageUrl');
if (!imageUrlColumn) {
  console.log('\nERROR: imageUrl column does not exist in hero_images table!');
} else {
  console.log('\nimageUrl column exists');
}

db.close();
