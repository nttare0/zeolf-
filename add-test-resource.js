const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('sqlite.db');

db.run(`INSERT INTO resources (title, description, status, type, category, author, downloads, created_at, updated_at) 
  VALUES ('Test Resource', 'This is a test resource', 'published', 'research_paper', 'Research', 'Test Author', 0, datetime('now'), datetime('now'))`, 
  function(err) { 
    if (err) { 
      console.error('Error adding resource:', err); 
    } else { 
      console.log('Resource added successfully'); 
    } 
    db.close(); 
  }
);