import express from "express";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";
import { randomUUID } from "crypto";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3000;
const db = new Database(path.join(__dirname, "../data/hospital.db"));

db.pragma("journal_mode = WAL");
db.exec(`
CREATE TABLE IF NOT EXISTS doctors (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  specialty TEXT NOT NULL,
  department TEXT NOT NULL,
  experience INTEGER DEFAULT 0,
  rating REAL DEFAULT 4.8,
  room TEXT,
  fee INTEGER DEFAULT 500
);
CREATE TABLE IF NOT EXISTS appointments (
  id TEXT PRIMARY KEY,
  patient_name TEXT NOT NULL,
  patient_email TEXT NOT NULL,
  doctor_id INTEGER NOT NULL,
  appointment_date TEXT NOT NULL,
  slot TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Confirmed',
  created_at TEXT NOT NULL,
  FOREIGN KEY (doctor_id) REFERENCES doctors(id)
);
CREATE UNIQUE INDEX IF NOT EXISTS unique_active_slot
ON appointments(doctor_id, appointment_date, slot)
WHERE status IN ('Confirmed','Pending');
`);

const count = db.prepare("SELECT COUNT(*) AS c FROM doctors").get().c;
if (!count) {
  const insert = db.prepare(`INSERT INTO doctors
    (name,specialty,department,experience,rating,room,fee)
    VALUES (?,?,?,?,?,?,?)`);
  const doctors = [
    ["Dr. Aisha Patel","Cardiology","Heart & Vascular",14,4.9,"C-204",900],
    ["Dr. Rahul Mehta","Neurology","Neurosciences",11,4.8,"N-112",850],
    ["Dr. Priya Shah","Pediatrics","Children's Care",9,4.9,"P-305",600],
    ["Dr. Arjun Rao","Orthopedics","Bone & Joint",16,4.7,"O-118",750],
    ["Dr. Neha Iyer","Dermatology","Skin & Hair",8,4.8,"D-221",650],
    ["Dr. Kabir Singh","General Medicine","Primary Care",13,4.9,"G-101",500]
  ];
  const tx = db.transaction(() => doctors.forEach(d => insert.run(...d)));
  tx();
}

app.use(express.json());
app.use(express.static(path.join(__dirname, "../../client")));

app.get("/api/doctors", (req,res) => {
  const q = String(req.query.q || "").trim();
  const rows = q
    ? db.prepare(`SELECT * FROM doctors WHERE name LIKE ? OR specialty LIKE ? OR department LIKE ?
                  ORDER BY rating DESC`).all(`%${q}%`,`%${q}%`,`%${q}%`)
    : db.prepare("SELECT * FROM doctors ORDER BY rating DESC").all();
  res.json(rows);
});

app.get("/api/appointments", (req,res) => {
  const rows = db.prepare(`
    SELECT a.*, d.name AS doctor_name, d.specialty, d.department, d.room, d.fee
    FROM appointments a JOIN doctors d ON d.id=a.doctor_id
    ORDER BY a.appointment_date, a.slot
  `).all();
  res.json(rows);
});

app.get("/api/appointments/:id", (req,res) => {
  const row = db.prepare(`
    SELECT a.*, d.name AS doctor_name, d.specialty, d.department, d.room, d.fee
    FROM appointments a JOIN doctors d ON d.id=a.doctor_id WHERE a.id=?
  `).get(req.params.id);
  if (!row) return res.status(404).json({error:"Appointment not found"});
  res.json(row);
});

app.post("/api/appointments", (req,res) => {
  const { patient_name, patient_email, doctor_id, appointment_date, slot } = req.body;
  if (!patient_name || !patient_email || !doctor_id || !appointment_date || !slot)
    return res.status(400).json({error:"All booking fields are required."});

  const doctor = db.prepare("SELECT * FROM doctors WHERE id=?").get(doctor_id);
  if (!doctor) return res.status(404).json({error:"Doctor not found."});

  const id = randomUUID();
  try {
    db.prepare(`INSERT INTO appointments
      (id,patient_name,patient_email,doctor_id,appointment_date,slot,status,created_at)
      VALUES (?,?,?,?,?,?,?,?)`)
      .run(id,patient_name,patient_email,doctor_id,appointment_date,slot,"Confirmed",new Date().toISOString());
    const result = db.prepare(`
      SELECT a.*, d.name AS doctor_name, d.specialty, d.department, d.room, d.fee
      FROM appointments a JOIN doctors d ON d.id=a.doctor_id WHERE a.id=?
    `).get(id);
    res.status(201).json(result);
  } catch (e) {
    if (String(e.message).includes("UNIQUE"))
      return res.status(409).json({error:"This slot was just booked by another patient. Please choose another slot."});
    res.status(500).json({error:"Booking failed."});
  }
});

app.patch("/api/appointments/:id/cancel", (req,res) => {
  const info = db.prepare("UPDATE appointments SET status='Cancelled' WHERE id=? AND status!='Cancelled'")
    .run(req.params.id);
  if (!info.changes) return res.status(404).json({error:"Appointment not found or already cancelled."});
  res.json({ok:true});
});

app.get("/api/stats", (req,res) => {
  const total = db.prepare("SELECT COUNT(*) c FROM appointments WHERE status='Confirmed'").get().c;
  const cancelled = db.prepare("SELECT COUNT(*) c FROM appointments WHERE status='Cancelled'").get().c;
  const doctors = db.prepare("SELECT COUNT(*) c FROM doctors").get().c;
  res.json({total, cancelled, doctors, utilization: Math.min(100, Math.round(total / Math.max(1, doctors*10) * 100))});
});

app.get("/api/health", (_,res) => res.json({status:"ok", service:"Concurrent Hospital Booking API"}));

app.get("*", (_,res) => res.sendFile(path.join(__dirname, "../../client/index.html")));

app.listen(PORT, () => console.log(`Hospital system running at http://localhost:${PORT}`));
