-- ============================================================
-- Login Dashboard - Seed Data
-- Passwords are bcrypt hashed (cost factor 12)
-- Plaintext passwords for testing:
--   super_admin@example.com → SuperAdmin@123
--   admin@example.com       → Admin@123
--   customer@example.com    → Customer@123
-- ============================================================

USE login_dashboard;

-- Seed Users
INSERT INTO users (name, email, password, role) VALUES
  ('Super Admin',    'super_admin@example.com', '$2a$12$92JhF.3kZqM3QpB1Ux9QueH.nBsGJfFWMNAqp2jx6yjdkJvnXKqtW', 'super_admin'),
  ('Admin User',     'admin@example.com',       '$2a$12$92JhF.3kZqM3QpB1Ux9QueH.nBsGJfFWMNAqp2jx6yjdkJvnXKqtW', 'admin'),
  ('John Customer',  'customer@example.com',    '$2a$12$92JhF.3kZqM3QpB1Ux9QueH.nBsGJfFWMNAqp2jx6yjdkJvnXKqtW', 'customer'),
  ('Jane Doe',       'jane@example.com',        '$2a$12$92JhF.3kZqM3QpB1Ux9QueH.nBsGJfFWMNAqp2jx6yjdkJvnXKqtW', 'customer'),
  ('Bob Manager',    'bob.manager@example.com', '$2a$12$92JhF.3kZqM3QpB1Ux9QueH.nBsGJfFWMNAqp2jx6yjdkJvnXKqtW', 'admin')
ON DUPLICATE KEY UPDATE id = id;

-- Seed Permissions
INSERT INTO permissions (name, label, description, module) VALUES
  ('users.view',        'View Users',        'Can view user list and profiles',    'Users'),
  ('users.create',      'Create Users',      'Can create new user accounts',       'Users'),
  ('users.edit',        'Edit Users',        'Can edit existing user details',     'Users'),
  ('users.delete',      'Delete Users',      'Can delete user accounts',           'Users'),
  ('reports.view',      'View Reports',      'Can view analytics and reports',     'Reports'),
  ('reports.export',    'Export Reports',    'Can export report data',             'Reports'),
  ('settings.view',     'View Settings',     'Can view system settings',           'Settings'),
  ('settings.edit',     'Edit Settings',     'Can modify system settings',         'Settings'),
  ('audit.view',        'View Audit Logs',   'Can view audit trail logs',          'Audit'),
  ('customers.view',    'View Customers',    'Can view customer list',             'Customers'),
  ('customers.edit',    'Edit Customers',    'Can edit customer profiles',         'Customers')
ON DUPLICATE KEY UPDATE id = id;

-- Assign some permissions to Admin User (id=2)
INSERT INTO admin_permissions (admin_id, permission_id, granted_by)
SELECT 2, p.id, 1
FROM permissions p
WHERE p.name IN ('users.view', 'customers.view', 'customers.edit', 'reports.view')
ON DUPLICATE KEY UPDATE id = id;

-- Assign more permissions to Bob Manager (id=5)
INSERT INTO admin_permissions (admin_id, permission_id, granted_by)
SELECT 5, p.id, 1
FROM permissions p
WHERE p.name IN ('users.view', 'users.create', 'customers.view', 'reports.view', 'reports.export')
ON DUPLICATE KEY UPDATE id = id;

-- Seed Customer Profiles
INSERT INTO customer_profiles (user_id, phone, address, city, country) VALUES
  (3, '+1-555-0101', '123 Main Street', 'New York',    'USA'),
  (4, '+1-555-0202', '456 Elm Avenue',  'Los Angeles', 'USA')
ON DUPLICATE KEY UPDATE id = id;
