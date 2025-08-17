-- Drop the existing appointments table
DROP TABLE IF EXISTS appointments;

-- Recreate appointments table with correct schema
CREATE TABLE appointments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    client_name TEXT NOT NULL,
    client_email TEXT NOT NULL,
    company TEXT,
    appointment_type TEXT NOT NULL,
    date TEXT DEFAULT CURRENT_TIMESTAMP,
    duration INTEGER DEFAULT 60,
    notes TEXT,
    status TEXT DEFAULT 'pending',
    assigned_to TEXT,
    created_at INTEGER,
    updated_at INTEGER
);
