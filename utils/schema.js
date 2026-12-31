// Makes sure the database has every column the app needs, adding any that are missing.
// Runs every time the backend starts and is safe to repeat (it checks before changing anything).
//
// Why this exists: the SQL migration used "ADD COLUMN IF NOT EXISTS", which MySQL does not
// support (only MariaDB does), so on a MySQL host the profile/project columns could silently
// end up missing - then saving a profile and searching people fail with a database error.
const COLUMNS = [
  { table: 'users', column: 'display_name', ddl: 'VARCHAR(100) NULL' },
  { table: 'users', column: 'email_verified', ddl: 'TINYINT(1) NOT NULL DEFAULT 1' },
  { table: 'users', column: 'avatar', ddl: 'VARCHAR(500) NULL' },
  { table: 'users', column: 'bio', ddl: 'VARCHAR(300) NULL' },
  { table: 'users', column: 'github', ddl: 'VARCHAR(255) NULL' },
  { table: 'users', column: 'website', ddl: 'VARCHAR(255) NULL' },
  { table: 'users', column: 'show_email', ddl: 'TINYINT(1) NOT NULL DEFAULT 1' },
  { table: 'users', column: 'show_projects', ddl: 'TINYINT(1) NOT NULL DEFAULT 1' },
  { table: 'projects', column: 'tagline', ddl: 'VARCHAR(180) NULL' },
  { table: 'projects', column: 'tech', ddl: 'TEXT NULL' },
  { table: 'projects', column: 'user_id', ddl: 'INT NULL' },
];

const UNREACHABLE = ['ECONNREFUSED', 'ETIMEDOUT', 'ENOTFOUND', 'PROTOCOL_CONNECTION_LOST'];

async function ensureSchema(pool) {
  const added = [];

  for (const { table, column, ddl } of COLUMNS) {
    try {
      const [rows] = await pool.query(
        `SELECT 1 FROM information_schema.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?`,
        [table, column]
      );
      if (rows.length === 0) {
        await pool.query(`ALTER TABLE \`${table}\` ADD COLUMN \`${column}\` ${ddl}`);
        added.push(`${table}.${column}`);
        console.log(`[schema] added ${table}.${column}`);
      }
    } catch (err) {
      if (UNREACHABLE.includes(err.code)) {
        console.error(`[schema] database not reachable (${err.code}); skipping the schema check.`);
        return added;
      }
      console.error(
        `[schema] could not add ${table}.${column}: ${err.message}. ` +
        'Run database/migrations/20261130_profile_and_project_ownership.sql by hand.'
      );
    }
  }

  // Single-use tokens for signup verification and password-change confirmation.
  try {
    await pool.query(`CREATE TABLE IF NOT EXISTS account_verification_tokens (
      id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      token_hash CHAR(64) NOT NULL UNIQUE,
      purpose VARCHAR(40) NOT NULL,
      pending_password_hash VARCHAR(255) NULL,
      expires_at DATETIME NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_account_verification_user (user_id)
    ) ENGINE=InnoDB`);
  } catch (err) { console.error('[schema] could not ensure account_verification_tokens table:', err.message); }

  // Persistent membership links allow projects to appear in every teammate's account.
  try {
    await pool.query(`CREATE TABLE IF NOT EXISTS project_members (
      project_id INT NOT NULL,
      user_id INT NOT NULL,
      added_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (project_id, user_id),
      INDEX idx_project_members_user (user_id),
      INDEX idx_project_members_project (project_id)
    ) ENGINE=InnoDB`);
  } catch (err) {
    console.error('[schema] could not ensure project_members table:', err.message);
  }

  // Newly added display_name column: start it off as the full name
  if (added.includes('users.display_name')) {
    try {
      await pool.query("UPDATE users SET display_name = name WHERE display_name IS NULL OR display_name = ''");
    } catch (err) {
      console.error('[schema] could not fill display_name:', err.message);
    }
  }

  // Speeds up "My Projects" and profile pages
  try {
    const [idx] = await pool.query(
      `SELECT 1 FROM information_schema.STATISTICS
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'projects' AND COLUMN_NAME = 'user_id'`
    );
    if (idx.length === 0) {
      await pool.query('CREATE INDEX idx_projects_user_id ON projects (user_id)');
      console.log('[schema] added index idx_projects_user_id');
    }
  } catch (err) {
    console.error('[schema] could not add the user_id index:', err.message);
  }

  return added;
}

module.exports = { ensureSchema, COLUMNS };
