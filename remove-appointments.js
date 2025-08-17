const sqlite3 = require('sqlite3');
const { open } = require('sqlite');

async function removeAppointments() {
  const db = await open({
    filename: './sqlite.db',
    driver: sqlite3.Database
  });

  console.log('Removing specific appointments...');
  
  try {
    // Begin transaction
    await db.run('BEGIN TRANSACTION');

    // Remove Sarah Johnson's appointment
    await db.run(`
      DELETE FROM appointments 
      WHERE client_name = 'Sarah Johnson' 
      AND client_email = 'sarah@biotech.com'
      AND company = 'BioTech Innovations'
      AND date LIKE '2025-08-16%'
    `);

    // Remove Michael Chen's appointment
    await db.run(`
      DELETE FROM appointments 
      WHERE client_name = 'Michael Chen' 
      AND client_email = 'm.chen@energycorp.com'
      AND company = 'Energy Solutions Corp'
      AND date LIKE '2025-08-17%'
    `);

    // Commit transaction
    await db.run('COMMIT');
    console.log('Appointments removed successfully!');

  } catch (error) {
    // Rollback on error
    await db.run('ROLLBACK');
    console.error('Error removing appointments:', error);
    process.exit(1);
  } finally {
    await db.close();
  }
}

removeAppointments().catch(console.error);
