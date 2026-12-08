-- Profile fields + project ownership.
--
-- You normally do NOT need to run this by hand: the backend adds any missing column
-- automatically every time it starts (see utils/schema.js).
--
-- The first version of this file used "ADD COLUMN IF NOT EXISTS". MySQL does not support that
-- (only MariaDB does), so it fails with a syntax error on a MySQL host. Use the plain statements
-- below instead. Run each one once; "Duplicate column name" just means it already exists - skip it.

ALTER TABLE users ADD COLUMN display_name VARCHAR(100) NULL;
ALTER TABLE users ADD COLUMN avatar VARCHAR(500) NULL;
ALTER TABLE users ADD COLUMN bio VARCHAR(300) NULL;
ALTER TABLE users ADD COLUMN github VARCHAR(255) NULL;
ALTER TABLE users ADD COLUMN website VARCHAR(255) NULL;
ALTER TABLE users ADD COLUMN show_email TINYINT(1) NOT NULL DEFAULT 1;
ALTER TABLE users ADD COLUMN show_projects TINYINT(1) NOT NULL DEFAULT 1;

UPDATE users SET display_name = name WHERE display_name IS NULL OR display_name = '';

ALTER TABLE projects ADD COLUMN tagline VARCHAR(180) NULL;
ALTER TABLE projects ADD COLUMN tech TEXT NULL;
ALTER TABLE projects ADD COLUMN user_id INT NULL;

-- Existing projects remain unowned until manually assigned; new submissions store user_id.
CREATE INDEX idx_projects_user_id ON projects(user_id);
