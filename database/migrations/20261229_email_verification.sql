-- Email verification for new registrations and password changes.
-- Safe to run more than once on MySQL; existing accounts default to verified.
DELIMITER //
CREATE PROCEDURE add_email_verified_column_if_missing()
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'users'
      AND COLUMN_NAME = 'email_verified'
  ) THEN
    ALTER TABLE users ADD COLUMN email_verified TINYINT(1) NOT NULL DEFAULT 1;
  END IF;
END//
DELIMITER ;
CALL add_email_verified_column_if_missing();
DROP PROCEDURE add_email_verified_column_if_missing;

CREATE TABLE IF NOT EXISTS account_verification_tokens (
  id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  token_hash CHAR(64) NOT NULL UNIQUE,
  purpose VARCHAR(40) NOT NULL,
  pending_password_hash VARCHAR(255) NULL,
  expires_at DATETIME NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_account_verification_user (user_id)
) ENGINE=InnoDB;
