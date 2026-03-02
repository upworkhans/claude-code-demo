-- ============================================================
-- Login Dashboard - Database Schema
-- ============================================================

CREATE DATABASE IF NOT EXISTS login_dashboard
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE login_dashboard;

-- ------------------------------------------------------------
-- Table: users
-- Stores all users (super_admin, admin, customer)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(255)  NOT NULL,
  email       VARCHAR(255)  UNIQUE NOT NULL,
  password    VARCHAR(255)  NOT NULL,
  role        ENUM('super_admin', 'admin', 'customer') NOT NULL DEFAULT 'customer',
  is_active   TINYINT(1)    NOT NULL DEFAULT 1,
  created_at  TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_email (email),
  INDEX idx_role  (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- Table: permissions
-- Defines available feature modules/permissions
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS permissions (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(100)  UNIQUE NOT NULL,
  label       VARCHAR(150)  NOT NULL,
  description VARCHAR(255),
  module      VARCHAR(100)  NOT NULL,
  created_at  TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_module (module)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- Table: admin_permissions
-- Maps which permissions are assigned to which admin users
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS admin_permissions (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  admin_id      INT UNSIGNED NOT NULL,
  permission_id INT UNSIGNED NOT NULL,
  granted_by    INT UNSIGNED NOT NULL,
  created_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_admin_permission (admin_id, permission_id),
  FOREIGN KEY fk_ap_admin      (admin_id)      REFERENCES users(id)       ON DELETE CASCADE,
  FOREIGN KEY fk_ap_permission (permission_id) REFERENCES permissions(id) ON DELETE CASCADE,
  FOREIGN KEY fk_ap_granted_by (granted_by)    REFERENCES users(id)       ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- Table: customer_profiles
-- Extended profile data for customer role users
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS customer_profiles (
  id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id    INT UNSIGNED NOT NULL UNIQUE,
  phone      VARCHAR(20),
  address    VARCHAR(500),
  city       VARCHAR(100),
  country    VARCHAR(100),
  avatar_url VARCHAR(500),
  created_at TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY fk_cp_user (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- Table: audit_logs
-- Tracks all significant actions across the platform
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS audit_logs (
  id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id    INT UNSIGNED,
  action     VARCHAR(100) NOT NULL,
  module     VARCHAR(100),
  entity_id  INT UNSIGNED,
  details    JSON,
  ip_address VARCHAR(45),
  user_agent VARCHAR(500),
  created_at TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY fk_al_user (user_id) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_user_id   (user_id),
  INDEX idx_action    (action),
  INDEX idx_module    (module),
  INDEX idx_created   (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
