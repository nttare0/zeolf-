const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const dbPath = path.join(__dirname, 'sqlite.db');
const db = new Database(dbPath);

console.log('Fixing hero images in database...');

// Get all hero images
const heroImages = db.prepare('SELECT * FROM hero_images').all();

console.log(`Found ${heroImages.length} hero images to fix`);

// Get list of available images in attached_assets
const assetsPath = path.join(__dirname, 'attached_assets');
const availableImages = fs.readdirSync(assetsPath).filter(file =>
  file.endsWith('.jpg') || file.endsWith('.png') || file.endsWith('.jpeg')
);

console.log(`Found ${availableImages.length} available images in attached_assets`);

// Sample image URLs to assign to hero images
const sampleImages = [
  'zeolf_1750447603922.png',
  '025a4e95-1858-4839-82fc-48d488e20b60_1750448166339.jpg',
  'dc8be7ae-6212-4b61-9004-f61f2df54afe_1750448240070.jpg',
  'a3ce910a-f415-49bf-b25b-3be20b43d32f_1756303996858.png',
  'b91e042b-172e-4ced-9626-a21b077ea3cc_1756298561093.png',
  '8654e5b1-b584-4cc0-834b-9cdd0915de5f_1756372490067.png',
  '66794b02-aa98-4176-9c77-0bc849d5cca7_1756723994075.jpg'
];

// Update each hero image with a proper image URL
heroImages.forEach((image, index) => {
  const imageUrl = `/assets/${sampleImages[index % sampleImages.length]}`;
  console.log(`Updating hero image ${image.id} (${image.title}) with URL: ${imageUrl}`);

  db.prepare('UPDATE hero_images SET image_url = ? WHERE id = ?').run(imageUrl, image.id);
});

console.log('All hero images have been updated with proper image URLs');

db.close();
