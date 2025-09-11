const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./sqlite.db');

db.serialize(() => {
  db.all("SELECT * FROM users", [], (err, rows) => {
    if (err) {
      console.error(err.message);
    }
    console.log("Users in the database:");
    rows.forEach((row) => {
      console.log(row);
    });
  });
});

db.close();
