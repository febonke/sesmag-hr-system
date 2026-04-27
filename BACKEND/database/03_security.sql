DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'sesmag_app') THEN
    CREATE ROLE sesmag_app LOGIN PASSWORD 'CHANGE_ME_APP_PASSWORD';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'sesmag_readonly') THEN
    CREATE ROLE sesmag_readonly LOGIN PASSWORD 'CHANGE_ME_READONLY_PASSWORD';
  END IF;
END $$;

GRANT CONNECT ON DATABASE sesmag_db TO sesmag_app, sesmag_readonly;
GRANT USAGE ON SCHEMA public TO sesmag_app, sesmag_readonly;

GRANT SELECT, INSERT, UPDATE ON TABLE roles, users, profiles TO sesmag_app;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO sesmag_app;

GRANT SELECT ON TABLE roles, users, profiles TO sesmag_readonly;

ALTER DEFAULT PRIVILEGES IN SCHEMA public
GRANT SELECT, INSERT, UPDATE ON TABLES TO sesmag_app;

ALTER DEFAULT PRIVILEGES IN SCHEMA public
GRANT SELECT ON TABLES TO sesmag_readonly;
