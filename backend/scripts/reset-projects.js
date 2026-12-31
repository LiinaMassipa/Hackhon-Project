#!/usr/bin/env node
/*
 * Fresh start: deletes ALL projects (and their star ratings) from the database, plus the
 * uploaded images that belonged to those projects. User accounts are NOT touched.
 *
 * Safe by default - it only PREVIEWS what would be deleted:
 *
 *     node backend/scripts/reset-projects.js              (preview, deletes nothing)
 *     node backend/scripts/reset-projects.js --confirm    (really delete)
 *
 * Options:
 *     --keep-files   delete database rows only, leave image files on disk
 *
 * Careful: the database in .env is shared by the whole team. This cannot be undone.
 */
const path = require('path');
const fs = require('fs');

const UPLOADS_DIR = path.join(__dirname, '..', 'uploads');

// Turn a stored image value like "/uploads/abc.jpg" into a file path INSIDE the uploads
// folder, or null if it points anywhere else (external URL, "../" tricks, empty...).
function uploadFileFor(value, uploadsDir) {
  if (!value || typeof value !== 'string' || !value.startsWith('/uploads/')) return null;
  const name = path.basename(value);
  const full = path.join(uploadsDir, name);
  return path.dirname(full) === path.resolve(uploadsDir) ? full : null;
}

async function run({ pool, uploadsDir = UPLOADS_DIR, confirm = false, keepFiles = false, log = console.log }) {
  const [[{ total: projectCount }]] = await pool.query('SELECT COUNT(*) AS total FROM projects');
  const [[{ total: ratingCount }]] = await pool.query('SELECT COUNT(*) AS total FROM votes');
  const [projectImages] = await pool.query("SELECT image FROM projects WHERE image IS NOT NULL AND image <> ''");
  const [avatars] = await pool.query("SELECT avatar FROM users WHERE avatar IS NOT NULL AND avatar <> ''");

  // Never delete a file that a user is using as their profile photo
  const avatarFiles = new Set(avatars.map((r) => uploadFileFor(r.avatar, uploadsDir)).filter(Boolean));
  const files = [...new Set(projectImages.map((r) => uploadFileFor(r.image, uploadsDir)).filter(Boolean))]
    .filter((f) => !avatarFiles.has(f));

  log(`Projects to delete : ${projectCount}`);
  log(`Ratings to delete    : ${ratingCount}`);
  log(keepFiles ? 'Image files        : kept (--keep-files)' : `Image files        : ${files.length} (only those used by projects)`);
  log('Users/accounts     : not touched');

  if (!confirm) {
    log('\nPreview only - nothing was deleted. Re-run with --confirm to delete.');
    return { deleted: false, projectCount, ratingCount, files: files.length };
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    await conn.query('DELETE FROM votes');
    await conn.query('DELETE FROM projects');
    await conn.commit();
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }

  // Start ids from 1 again (needs the table to be empty, which it now is)
  await pool.query('ALTER TABLE projects AUTO_INCREMENT = 1');

  let removed = 0;
  if (!keepFiles) {
    for (const file of files) {
      try {
        fs.unlinkSync(file);
        removed++;
      } catch (err) {
        if (err.code !== 'ENOENT') log(`Could not delete ${path.basename(file)}: ${err.message}`);
      }
    }
  }

  log(`\nDone. Deleted ${projectCount} project(s), ${ratingCount} rating(s)${keepFiles ? '' : `, ${removed} image file(s)`}.`);
  return { deleted: true, projectCount, ratingCount, files: removed };
}

module.exports = { run, uploadFileFor };

if (require.main === module) {
  const args = process.argv.slice(2);
  require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env') });
  const pool = require('../../db');

  console.log(`Database: ${process.env.DB_NAME} on ${process.env.DB_HOST}\n`);
  run({ pool, confirm: args.includes('--confirm'), keepFiles: args.includes('--keep-files') })
    .catch((err) => {
      console.error('Reset failed (nothing was deleted if the error was in the database step):', err.message);
      process.exitCode = 1;
    })
    .finally(() => pool.end());
}
