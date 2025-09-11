const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./sessions.sqlite');

db.serialize(() => {
  db.all('SELECT * FROM sessions', (err, rows) => {
    if (err) {
      console.error('Error fetching sessions:', err);
    } else {
      console.log('Sessions:', JSON.stringify(rows, null, 2));
    }
    db.close();
  });
});
