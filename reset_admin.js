const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');

const db = new sqlite3.Database('./sqlite.db');

// Admin passwords
const ADMIN_PASSWORDS = [
  "zeolf12#8@3!6",
  "zeolf7*4&9^2%", 
  "zeolf!22@88##",
  "zeolf5$5*5$5",
  "zeolf3#7#1@9!",
  "zeolf66!!44@@",
  "zeolf9^0&3*2!",
  "zeolf1@2@3@4@",
  "zeolf888*8",
  "zeolf!!22##44"
];

async function resetAdminUser() {
  try {
    // Generate new hashes
    const hashes = await Promise.all(ADMIN_PASSWORDS.map(pw => bcrypt.hash(pw, 10)));
    
    // Delete existing admin user
    db.run("DELETE FROM users WHERE role = 'admin'", function(err) {
      if (err) {
        console.error("Error deleting admin user:", err);
        return;
      }
      
      // Insert new admin user with fresh hashes
      db.run(
        "INSERT INTO users (password, role) VALUES (?, ?)", 
        JSON.stringify(hashes), 
        "admin",
        function(err) {
          if (err) {
            console.error("Error inserting admin user:", err);
          } else {
            console.log("Admin user reset successfully with fresh password hashes");
            console.log("Available passwords:", ADMIN_PASSWORDS);
          }
          db.close();
        }
      );
    });
  } catch (error) {
    console.error("Error generating password hashes:", error);
    db.close();
  }
}

resetAdminUser();
