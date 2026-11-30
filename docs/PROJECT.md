# Project Architecture

## Modules

1. Patient-facing dashboard
2. Doctor directory
3. Appointment booking
4. Appointment cancellation
5. Hospital snapshot / operational dashboard
6. Concurrency simulation
7. Go concurrency examples
8. Rust async example
9. Erlang actor example
10. Atomic operation example
11. SQLite persistence

## Concurrency design

A booking request is accepted only if the selected doctor/date/slot is not already active. The database unique constraint is the final atomic guard against a race where two requests arrive at nearly the same time.

For production, this should be combined with authentication, authorization, transaction design, encrypted transport/storage, audit logging, input validation, rate limiting, backups and healthcare privacy/compliance controls.

## Suggested future modules

- Doctor login and availability calendar
- Admin dashboard
- Reception queue
- Pharmacy
- Laboratory
- Radiology
- Inpatient beds
- Billing
- Insurance
- Electronic medical records
- SMS/email/push notification provider
- Role-based access control
- Audit trail
- Appointment reminders
