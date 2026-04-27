# Database Deliverables

This folder contains the database and security deliverables for the SESMag backend.

## Files

- `01_schema.sql`: Creates the normalized schema for `roles`, `users`, and `profiles`.
- `02_seed.sql`: Inserts starter roles and sample accounts for testing.
- `03_security.sql`: Creates least-privilege PostgreSQL roles for the application and read-only access.

## Design Notes

- `roles` stores authorized application roles instead of hardcoding them in every row.
- `users` stores authentication data and account-level metadata.
- `profiles` stores user-facing profile data such as full name, phone, and bio.
- `email` uses `CITEXT` so lookups remain case-insensitive.
- `updated_at` is maintained through triggers to reduce application-side bookkeeping.
- Indexes support the backend's frequent email and role-based lookups.

## Suggested Run Order

1. Run `01_schema.sql`
2. Run `02_seed.sql`
3. Run `03_security.sql`

`sesmag_db_setup.sql` is a convenience bootstrap script that creates the core schema and starter roles.
