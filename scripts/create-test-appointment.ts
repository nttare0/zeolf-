import BetterSqlite3 from 'better-sqlite3';
import path from 'path';

// Initialize the database directly
const dbPath = path.resolve('./sqlite.db');
const db = new BetterSqlite3(dbPath);

// Create a test appointment
const now = Date.now();
const testAppointment = {
  client_name: 'Test User',
  client_email: 'test@example.com',
  company: 'Test Company',
  appointment_type: 'consultation',
  date: new Date().toISOString(),
  duration: 60,
  notes: '[Contact Form] This is a test appointment',
  status: 'scheduled',
  assigned_to: null,
  created_at: now,
  updated_at: now
};

function createTestAppointment() {
  try {
    const stmt = db.prepare(`
      INSERT INTO appointments (
        client_name, 
        client_email, 
        company, 
        appointment_type, 
        date, 
        duration, 
        notes, 
        status,
        assigned_to,
        created_at,
        updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const result = stmt.run(
      testAppointment.client_name,
      testAppointment.client_email,
      testAppointment.company,
      testAppointment.appointment_type,
      testAppointment.date,
      testAppointment.duration,
      testAppointment.notes,
      testAppointment.status,
      testAppointment.assigned_to,
      testAppointment.created_at,
      testAppointment.updated_at
    );
    
    console.log('Test appointment created with ID:', result.lastInsertRowid);
  } catch (error) {
    console.error('Error creating test appointment:', error);
  }
}

createTestAppointment();

// Create another test appointment with different notes
const adminAppointment = {
  client_name: 'Admin Test',
  client_email: 'admin@example.com',
  company: 'Admin Company',
  appointment_type: 'admin',
  date: new Date().toISOString(),
  duration: 30,
  notes: '[Admin] This is an admin test appointment',
  status: 'scheduled',
  assigned_to: null,
  created_at: now,
  updated_at: now
};

function createAdminAppointment() {
  try {
    const stmt = db.prepare(`
      INSERT INTO appointments (
        client_name, 
        client_email, 
        company, 
        appointment_type, 
        date, 
        duration, 
        notes, 
        status,
        assigned_to,
        created_at,
        updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const result = stmt.run(
      adminAppointment.client_name,
      adminAppointment.client_email,
      adminAppointment.company,
      adminAppointment.appointment_type,
      adminAppointment.date,
      adminAppointment.duration,
      adminAppointment.notes,
      adminAppointment.status,
      adminAppointment.assigned_to,
      adminAppointment.created_at,
      adminAppointment.updated_at
    );
    
    console.log('Admin appointment created with ID:', result.lastInsertRowid);
  } catch (error) {
    console.error('Error creating admin appointment:', error);
  }
}

createAdminAppointment();

// Create a third test appointment with no special notes
const plainAppointment = {
  client_name: 'Plain Test',
  client_email: 'plain@example.com',
  company: 'Plain Company',
  appointment_type: 'consultation',
  date: new Date().toISOString(),
  duration: 45,
  notes: 'This is a plain test appointment with no special tags',
  status: 'scheduled',
  assigned_to: null,
  created_at: now,
  updated_at: now
};

function createPlainAppointment() {
  try {
    const stmt = db.prepare(`
      INSERT INTO appointments (
        client_name, 
        client_email, 
        company, 
        appointment_type, 
        date, 
        duration, 
        notes, 
        status,
        assigned_to,
        created_at,
        updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const result = stmt.run(
      plainAppointment.client_name,
      plainAppointment.client_email,
      plainAppointment.company,
      plainAppointment.appointment_type,
      plainAppointment.date,
      plainAppointment.duration,
      plainAppointment.notes,
      plainAppointment.status,
      plainAppointment.assigned_to,
      plainAppointment.created_at,
      plainAppointment.updated_at
    );
    
    console.log('Plain appointment created with ID:', result.lastInsertRowid);
  } catch (error) {
    console.error('Error creating plain appointment:', error);
  }
}

createPlainAppointment();