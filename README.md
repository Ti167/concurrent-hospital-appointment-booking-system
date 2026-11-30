# Concurrent Hospital Appointment Booking System

A full-stack hospital appointment booking simulator demonstrating concurrency concepts with:
- Interactive patient, doctor, admin and reception dashboards
- Appointment search, booking, rescheduling and cancellation
- Live slot availability and conflict-safe booking simulation
- Go goroutines + channels demonstration
- Rust async/Tokio demonstration
- Erlang actor-style booking demonstration
- Lock-free atomic counter demonstration
- Reactive notification/event stream
- REST API + SQLite database
- Responsive hospital website UI

## Quick Start

### Frontend/API
Requirements: Node.js 18+
```bash
cd server
npm install
npm run dev
```
Open http://localhost:3000

### Concurrency demos
See `concurrency/README.md`.

The demo API uses SQLite and is intentionally designed as an educational simulator. It is not suitable for production healthcare data without security, privacy, audit, authentication, authorization and compliance controls.
