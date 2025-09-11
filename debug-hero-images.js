const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, 'sqlite.db');
const db = new Database(dbPath);

console.log('Debugging hero images in database...');

// Check raw database data
const rawImages = db.prepare('SELECT id, title, image_url FROM hero_images').all();

console.log('Raw database data:');
rawImages.forEach((image, index) => {
  console.log(`${index + 1}. ID: ${image.id}, Title: ${image.title}, image_url: ${image.image_url}`);
});

// Now test the storage function
const { storage, initDb } = require('./server/storage/sqlite-new');

// Initialize the database connection
initDb();

console.log('\nTesting storage.getHeroImages():');
const heroImages = storage.getHeroImages();
heroImages.forEach((image, index) => {
  console.log(`${index + 1}. ID: ${image.id}, Title: ${image.title}, imageUrl: ${image.imageUrl}`);
});

db.close();
