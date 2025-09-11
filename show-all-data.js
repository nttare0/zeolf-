const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./sqlite.db');

console.log('=== DATABASE OVERVIEW ===\n');

// First, get all tables in the database
db.all('SELECT name FROM sqlite_master WHERE type="table"', (err, tables) => {
  if (err) {
    console.error('Error getting tables:', err);
    db.close();
    return;
  }

  console.log('Tables found in database:');
  tables.forEach((table, index) => {
    console.log(`${index + 1}. ${table.name}`);
  });
  console.log('');

  // Process each table to show its data
  let processedTables = 0;
  
  tables.forEach(table => {
    const tableName = table.name;
    
    // Get table schema
    db.all(`SELECT sql FROM sqlite_master WHERE type="table" AND name="${tableName}"`, (err, schemaRows) => {
      if (err) {
        console.error(`Error getting schema for ${tableName}:`, err);
        return;
      }

      console.log(`\n=== ${tableName.toUpperCase()} TABLE ===`);
      console.log('Schema:');
      console.log(schemaRows[0]?.sql || 'No schema found');
      console.log('');

      // Get all data from the table
      db.all(`SELECT * FROM ${tableName}`, (err, dataRows) => {
        if (err) {
          console.error(`Error getting data from ${tableName}:`, err);
          return;
        }

        console.log(`Data (${dataRows.length} rows):`);
        if (dataRows.length === 0) {
          console.log('No data found');
        } else {
          console.log(JSON.stringify(dataRows, null, 2));
        }
        console.log('');

        processedTables++;
        
        // Close database when all tables are processed
        if (processedTables === tables.length) {
          db.close();
          console.log('=== DATABASE CHECK COMPLETE ===');
        }
      });
    });
  });
});
