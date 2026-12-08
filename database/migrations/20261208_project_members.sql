-- Shared project membership. The submitting user remains the project owner.
CREATE TABLE IF NOT EXISTS project_members (
  project_id INT NOT NULL,
  user_id INT NOT NULL,
  added_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (project_id, user_id),
  INDEX idx_project_members_user (user_id),
  INDEX idx_project_members_project (project_id)
) ENGINE=InnoDB;
