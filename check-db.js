const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./sqlite.db');

console.log('Checking database structure...');

db.all('SELECT sql FROM sqlite_master WHERE type="table" AND name="resources"', (err, rows) => {
  if (err) {
    console.error('Error:', err);
  } else {
    console.log('Resources table schema:');
    console.log(rows[0]?.sql || 'Table not found');
  }
  
  db.all('PRAGMA table_info(resources)', (err, columns) => {
    if (err) {
      console.error('Error:', err);
    } else {
      console.log('\nResources table columns:');
      columns.forEach(col => {
        console.log(`${col.name}: ${col.type} (${col.notnull ? 'NOT NULL' : 'NULL'})`);
      });
    }
    
    db.all('SELECT * FROM resources LIMIT 5', (err, rows) => {
      if (err) {
        console.error('Error:', err);
      } else {
        console.log('\nSample resources:');
        console.log(JSON.stringify(rows, null, 2));
      }
      db.close();
    });
  });
});
