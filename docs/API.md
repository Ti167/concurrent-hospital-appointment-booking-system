# API

GET `/api/health`
GET `/api/doctors?q=cardio`
GET `/api/appointments`
GET `/api/appointments/:id`
POST `/api/appointments`
PATCH `/api/appointments/:id/cancel`
GET `/api/stats`

POST `/api/appointments` body:
```json
{
  "patient_name": "Alex Patient",
  "patient_email": "alex@example.com",
  "doctor_id": 1,
  "appointment_date": "2026-12-01",
  "slot": "10:00 AM"
}
```

A conflicting active doctor/date/slot returns HTTP 409.
