CREATE TABLE roles (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(40) NOT NULL UNIQUE
);
CREATE TABLE permissions (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(60) NOT NULL UNIQUE
);
CREATE TABLE role_permissions (
  role_id BIGINT NOT NULL,
  permission_id BIGINT NOT NULL,
  PRIMARY KEY (role_id, permission_id),
  FOREIGN KEY (role_id) REFERENCES roles(id),
  FOREIGN KEY (permission_id) REFERENCES permissions(id)
);
CREATE TABLE admin_users (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(60) NOT NULL UNIQUE,
  full_name VARCHAR(150) NOT NULL,
  password_hash VARCHAR(100) NOT NULL,
  role_id BIGINT NOT NULL,
  active BOOLEAN NOT NULL,
  credentials_version INT NOT NULL,
  created_at TIMESTAMP(6) NOT NULL,
  last_login_at TIMESTAMP(6) NULL,
  FOREIGN KEY (role_id) REFERENCES roles(id)
);
CREATE TABLE applications (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  application_no VARCHAR(24) UNIQUE,
  submission_key VARCHAR(64) NOT NULL UNIQUE,
  dedupe_hash VARCHAR(64) NOT NULL UNIQUE,
  name VARCHAR(150) NOT NULL,
  guardian VARCHAR(150) NOT NULL,
  age INT NOT NULL,
  gender VARCHAR(10) NOT NULL,
  mobile VARCHAR(10) NOT NULL,
  address VARCHAR(1000) NOT NULL,
  constituency_no INT NOT NULL,
  constituency VARCHAR(150) NOT NULL,
  district VARCHAR(60) NOT NULL,
  state VARCHAR(60) NOT NULL,
  pincode VARCHAR(6) NOT NULL,
  language VARCHAR(2) NOT NULL,
  status VARCHAR(20) NOT NULL,
  remarks VARCHAR(1000) NULL,
  submitted_at TIMESTAMP(6) NOT NULL,
  submitted_date DATE NOT NULL,
  status_updated_at TIMESTAMP(6) NULL,
  status_updated_by BIGINT NULL,
  version BIGINT NOT NULL,
  FOREIGN KEY (status_updated_by) REFERENCES admin_users(id)
);
CREATE INDEX idx_app_date ON applications (submitted_date, status);
CREATE INDEX idx_app_status ON applications (status);
CREATE INDEX idx_app_district ON applications (district);
CREATE INDEX idx_app_constituency ON applications (constituency_no);
CREATE INDEX idx_app_mobile ON applications (mobile);
CREATE INDEX idx_app_name ON applications (name);
CREATE INDEX idx_app_submitted_at ON applications (submitted_at);

CREATE TABLE application_details (
  application_id BIGINT PRIMARY KEY,
  women_count INT NOT NULL,
  women_amount BIGINT NOT NULL,
  wedding BOOLEAN NOT NULL,
  bride_name VARCHAR(150) NULL,
  wedding_date DATE NULL,
  dues BOOLEAN NOT NULL,
  farmer_loan BIGINT NULL,
  electricity_due BIGINT NULL,
  unemp_name VARCHAR(150) NULL,
  unemp_age INT NULL,
  unemp_mobile VARCHAR(10) NOT NULL,
  unemp_count INT NOT NULL,
  unemp_amount BIGINT NOT NULL,
  laptop_count INT NOT NULL,
  up_resident BOOLEAN NOT NULL,
  FOREIGN KEY (application_id) REFERENCES applications(id)
);
CREATE TABLE application_laptop_students (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  application_id BIGINT NOT NULL,
  name VARCHAR(150) NOT NULL,
  study_status VARCHAR(10) NOT NULL,
  mobile VARCHAR(10) NOT NULL,
  FOREIGN KEY (application_id) REFERENCES applications(id)
);
CREATE TABLE application_status_history (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  application_id BIGINT NOT NULL,
  from_status VARCHAR(20) NULL,
  to_status VARCHAR(20) NOT NULL,
  remarks VARCHAR(1000) NULL,
  changed_by BIGINT NULL,
  changed_at TIMESTAMP(6) NOT NULL,
  FOREIGN KEY (application_id) REFERENCES applications(id),
  FOREIGN KEY (changed_by) REFERENCES admin_users(id)
);
CREATE TABLE admin_activity_history (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  admin_id BIGINT NULL,
  username VARCHAR(60) NOT NULL,
  action VARCHAR(40) NOT NULL,
  details VARCHAR(1000) NULL,
  ip_address VARCHAR(45) NULL,
  created_at TIMESTAMP(6) NOT NULL
);
CREATE INDEX idx_activity_created ON admin_activity_history (created_at);

INSERT INTO roles (name) VALUES ('SUPER_ADMIN'), ('ADMIN'), ('VIEWER');
INSERT INTO permissions (name) VALUES ('APPLICATION_VIEW'), ('APPLICATION_VIEW_PII'), ('APPLICATION_EXPORT'),
  ('APPLICATION_UPDATE_STATUS'), ('APPLICATION_BULK_UPDATE'), ('ADMIN_MANAGE'), ('ACTIVITY_VIEW');
INSERT INTO role_permissions (role_id, permission_id)
  SELECT r.id, p.id FROM roles r CROSS JOIN permissions p WHERE r.name = 'SUPER_ADMIN';
INSERT INTO role_permissions (role_id, permission_id)
  SELECT r.id, p.id FROM roles r CROSS JOIN permissions p WHERE r.name = 'ADMIN'
  AND p.name IN ('APPLICATION_VIEW','APPLICATION_VIEW_PII','APPLICATION_EXPORT','APPLICATION_UPDATE_STATUS','APPLICATION_BULK_UPDATE');
INSERT INTO role_permissions (role_id, permission_id)
  SELECT r.id, p.id FROM roles r CROSS JOIN permissions p WHERE r.name = 'VIEWER' AND p.name = 'APPLICATION_VIEW';
