const sqlite3 = require("sqlite3");
const { open } = require("sqlite");

async function checkAppointments() {
  const db = await open({
    filename: "./sqlite.db",
    driver: sqlite3.Database
  });

  try {
    console.log("Checking appointments table...\n");
    const appointments = await db.all("SELECT * FROM appointments ORDER BY created_at DESC LIMIT 5");
    
    if (appointments.length === 0) {
      console.log("No appointments found in the database.");
      return;
    }

    console.log("Latest 5 appointments:");
    appointments.forEach((apt, index) => {
      console.log(`\nAppointment #${index + 1}:`);
      console.log("- ID:", apt.id);
      console.log("- Client:", apt.client_name);
      console.log("- Email:", apt.client_email);
      console.log("- Company:", apt.company || "N/A");
      console.log("- Type:", apt.appointment_type);
      console.log("- Date:", apt.date);
      console.log("- Duration:", apt.duration, "minutes");
      console.log("- Status:", apt.status);
      console.log("- Notes:", apt.notes || "N/A");
      console.log("- Created:", new Date(apt.created_at).toLocaleString());
    });
  } catch (err) {
    console.error("Error checking appointments:", err);
  } finally {
    await db.close();
  }
}

checkAppointments();
