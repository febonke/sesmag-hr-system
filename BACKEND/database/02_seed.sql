INSERT INTO roles (role_name, description)
VALUES
  ('manager', 'Manager account with elevated access to user listing routes.'),
  ('employee', 'Standard employee account.')
ON CONFLICT (role_name) DO NOTHING;

INSERT INTO users (email, password_hash, role_id, is_active)
VALUES
  (
    'manager@sesmag.local',
    crypt('Manager123!', gen_salt('bf', 10)),
    (SELECT id FROM roles WHERE role_name = 'manager'),
    TRUE
  ),
  (
    'employee@sesmag.local',
    crypt('Employee123!', gen_salt('bf', 10)),
    (SELECT id FROM roles WHERE role_name = 'employee'),
    TRUE
  )
ON CONFLICT (email) DO NOTHING;

INSERT INTO profiles (user_id, full_name, phone, bio)
VALUES
  (
    (SELECT id FROM users WHERE email = 'manager@sesmag.local'),
    'Sample Manager',
    '555-0100',
    'Seeded manager account for backend testing.'
  ),
  (
    (SELECT id FROM users WHERE email = 'employee@sesmag.local'),
    'Sample Employee',
    '555-0101',
    'Seeded employee account for backend testing.'
  )
ON CONFLICT (user_id) DO NOTHING;
