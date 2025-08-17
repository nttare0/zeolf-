const sqlite3 = require('sqlite3');
const { open } = require('sqlite');

async function checkAppointments() {
  const db = await open({
    filename: './sqlite.db',
    driver: sqlite3.Database
  });

  try {
    console.log('Checking appointments in the database...');
    
    // Get all appointments
    const appointments = await db.all('SELECT * FROM appointments');
    
    if (appointments.length === 0) {
      console.log('No appointments found in the database.');
    } else {
      console.log('\nFound appointments:');
      appointments.forEach(apt => {
        console.log('\n-------------------');
        console.log('ID:', apt.id);
        console.log('Client Name:', apt.client_name);
        console.log('Client Email:', apt.client_email);
        console.log('Company:', apt.company);
        console.log('Type:', apt.appointment_type);
        console.log('Date:', apt.date);
        console.log('Status:', apt.status);
        console.log('Notes:', apt.notes);
        console.log('-------------------\n');
      });
    }

  } catch (error) {
    console.error('Error checking appointments:', error);
  } finally {
    await db.close();
  }
}

checkAppointments();
