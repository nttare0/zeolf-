const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./sqlite.db');

console.log('Checking appointments table structure...');

db.all('SELECT sql FROM sqlite_master WHERE type="table" AND name="appointments"', (err, rows) => {
  if (err) {
    console.error('Error:', err);
  } else {
    console.log('Appointments table schema:');
    console.log(rows[0]?.sql || 'Table not found');
  }
  
  db.all('PRAGMA table_info(appointments)', (err, columns) => {
    if (err) {
      console.error('Error:', err);
    } else {
      console.log('\nAppointments table columns:');
      columns.forEach(col => {
        console.log(`${col.name}: ${col.type} (${col.notnull ? 'NOT NULL' : 'NULL'})`);
      });
    }
    
    db.all('SELECT * FROM appointments LIMIT 5', (err, rows) => {
      if (err) {
        console.error('Error:', err);
      } else {
        console.log('\nSample appointments:');
        console.log(JSON.stringify(rows, null, 2));
      }
      db.close();
    });
  });
});
