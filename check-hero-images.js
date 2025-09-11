const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, 'sqlite.db');
const db = new Database(dbPath);

console.log('Checking hero images in database...');

// Check if hero_images table exists
const tableExists = db.prepare(`
  SELECT name FROM sqlite_master
  WHERE type='table' AND name='hero_images'
`).get();

if (!tableExists) {
  console.log('hero_images table does not exist');
  db.close();
  return;
}

console.log('hero_images table exists');

// Get all hero images
const heroImages = db.prepare('SELECT * FROM hero_images').all();

console.log(`Found ${heroImages.length} hero images:`);
heroImages.forEach((image, index) => {
  console.log(`${index + 1}. ID: ${image.id}, Title: ${image.title}, Image URL: ${image.image_url}`);
});

db.close();
