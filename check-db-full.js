const sqlite3 = require('sqlite3');
const { open } = require('sqlite');

async function checkDatabase() {
  const db = await open({
    filename: './sqlite.db',
    driver: sqlite3.Database
  });

  try {
    console.log('Checking database structure...');
    
    // Get table schema
    const tableSchema = await db.all(`
      SELECT sql 
      FROM sqlite_master 
      WHERE type='table' AND name='appointments'
    `);
    
    console.log('\nAppointments Table Schema:');
    console.log(tableSchema[0]?.sql || 'Table not found');

    // Get all appointments
    console.log('\nCurrent Appointments:');
    const appointments = await db.all('SELECT * FROM appointments');
    if (appointments.length === 0) {
      console.log('No appointments found');
    } else {
      appointments.forEach(apt => {
        console.log('\n-------------------');
        Object.entries(apt).forEach(([key, value]) => {
          console.log(`${key}: ${value}`);
        });
        console.log('-------------------\n');
      });
    }

  } catch (error) {
    console.error('Error checking database:', error);
  } finally {
    await db.close();
  }
}

checkDatabase();
