-- Run once against the ShowCase Gallery database before starting the updated app.
-- MySQL 8.0.29+ supports ADD COLUMN IF NOT EXISTS. If using an older MySQL version,
-- check INFORMATION_SCHEMA.COLUMNS before applying each ALTER TABLE statement.

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS display_name VARCHAR(100) NULL,
  ADD COLUMN IF NOT EXISTS avatar VARCHAR(500) NULL,
  ADD COLUMN IF NOT EXISTS bio VARCHAR(300) NULL,
  ADD COLUMN IF NOT EXISTS github VARCHAR(255) NULL,
  ADD COLUMN IF NOT EXISTS website VARCHAR(255) NULL,
  ADD COLUMN IF NOT EXISTS show_email TINYINT(1) NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS show_projects TINYINT(1) NOT NULL DEFAULT 1;

UPDATE users SET display_name = name WHERE display_name IS NULL OR display_name = '';

ALTER TABLE projects
  ADD COLUMN IF NOT EXISTS tagline VARCHAR(180) NULL,
  ADD COLUMN IF NOT EXISTS tech TEXT NULL,
  ADD COLUMN IF NOT EXISTS user_id INT NULL;

-- Existing projects remain unowned until manually assigned; new submissions store user_id.
CREATE INDEX idx_projects_user_id ON projects(user_id);
