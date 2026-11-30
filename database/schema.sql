CREATE TABLE doctors (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name VARCHAR(120) NOT NULL,
  specialty VARCHAR(100) NOT NULL,
  department VARCHAR(120) NOT NULL,
  experience INTEGER DEFAULT 0,
  rating DECIMAL(2,1) DEFAULT 4.8,
  room VARCHAR(30),
  fee INTEGER DEFAULT 500
);

CREATE TABLE appointments (
  id VARCHAR(36) PRIMARY KEY,
  patient_name VARCHAR(120) NOT NULL,
  patient_email VARCHAR(180) NOT NULL,
  doctor_id INTEGER NOT NULL,
  appointment_date DATE NOT NULL,
  slot VARCHAR(20) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'Confirmed',
  created_at TIMESTAMP NOT NULL,
  FOREIGN KEY (doctor_id) REFERENCES doctors(id)
);

-- Critical concurrency rule:
-- only one active appointment can own a doctor/date/time slot.
CREATE UNIQUE INDEX unique_active_doctor_slot
ON appointments(doctor_id, appointment_date, slot);
