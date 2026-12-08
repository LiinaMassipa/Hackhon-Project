const express = require('express');
const router = express.Router();
const pool = require('../db');
const verifyToken = require('../middleware/auth');
<<<<<<< HEAD
const { friendlyDbError } = require('../utils/dbErrors');
=======
>>>>>>> origin/main

// Search people and view their public profile + projects.
// Only logged-in users can use these endpoints, so the member list can't be scraped anonymously.
router.use(verifyToken);

// What other people may see. Never returned from here: full name, role, password hash,
// and the email unless that user turned "show email" on.
const PROFILE_COLUMNS =
  'id, name, display_name, email, avatar, bio, github, website, show_email, show_projects';

// The name everybody sees: display name, falling back to the full name (same rule as the navbar).
const PUBLIC_NAME = "COALESCE(NULLIF(u.display_name, ''), u.name)";

// Links come from free-text profile fields, so only ever hand the browser http(s) URLs
// (a value like "javascript:..." must never become a clickable link).
function safeUrl(value, { githubUser = false } = {}) {
  const v = String(value || '').trim();
  if (!v) return null;
  if (/^https?:\/\//i.test(v)) {
    try {
      return new URL(v).href;
    } catch {
      return null;
    }
  }
  if (githubUser && /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/.test(v)) {
    return `https://github.com/${v}`;
  }
  if (/^[a-z0-9-]+(\.[a-z0-9-]+)+(\/\S*)?$/i.test(v)) {
    try {
      return new URL(`https://${v}`).href;
    } catch {
      return null;
    }
  }
  return null;
}

<<<<<<< HEAD
// Escape LIKE wildcards so searching for "50%" or "a_b" matches literally
// (backslash is MySQL's default LIKE escape character).
=======
// Escape LIKE wildcards so searching for "50%" or "a_b" matches literally.
>>>>>>> origin/main
const escapeLike = (s) => s.replace(/[\\%_]/g, '\\$&');

// GET /api/users/search?q=ada
router.get('/search', async (req, res) => {
  const q = String(req.query.q || '').trim().slice(0, 50);
  if (q.length < 2) {
    return res.status(400).json({ error: 'Type at least 2 characters to search.' });
  }

  try {
    const [rows] = await pool.query(
      `SELECT u.id,
              ${PUBLIC_NAME} AS display_name,
              u.avatar,
              u.bio,
              u.show_projects,
              (SELECT COUNT(*) FROM projects p WHERE p.user_id = u.id) AS project_count
       FROM users u
<<<<<<< HEAD
       WHERE ${PUBLIC_NAME} LIKE ?
       ORDER BY (${PUBLIC_NAME} LIKE ?) DESC, ${PUBLIC_NAME} ASC
=======
       WHERE ${PUBLIC_NAME} LIKE ? ESCAPE '\\\\'
       ORDER BY (${PUBLIC_NAME} LIKE ? ESCAPE '\\\\') DESC, ${PUBLIC_NAME} ASC
>>>>>>> origin/main
       LIMIT 20`,
      [`%${escapeLike(q)}%`, `${escapeLike(q)}%`]
    );

    res.json({
      users: rows.map((r) => {
        const hidden = r.show_projects === 0;
        return {
          id: r.id,
          displayName: r.display_name,
          avatar: r.avatar || null,
          bio: r.bio || '',
          showProjects: !hidden,
          // Don't leak a count for people who keep their projects private
          projectCount: hidden && r.id !== req.user.id ? null : Number(r.project_count) || 0,
          isSelf: r.id === req.user.id,
        };
      }),
    });
  } catch (err) {
<<<<<<< HEAD
    console.error('User search error:', err.code, err.message);
    res.status(500).json({ error: friendlyDbError(err, 'Could not search people right now.') });
=======
    console.error('User search error:', err.message);
    res.status(500).json({ error: 'Could not search people right now.' });
>>>>>>> origin/main
  }
});

// GET /api/users/:id  -> public profile + that person's projects
router.get('/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    return res.status(404).json({ error: 'User not found.' });
  }

  try {
    const [rows] = await pool.query(`SELECT ${PROFILE_COLUMNS} FROM users WHERE id = ?`, [id]);
    if (rows.length === 0) return res.status(404).json({ error: 'User not found.' });

    const u = rows[0];
    const isSelf = u.id === req.user.id;
    const projectsHidden = u.show_projects === 0 && !isSelf;

    let projects = [];
    if (!projectsHidden) {
      const [projectRows] = await pool.query(
        `SELECT p.*,
                COALESCE((SELECT COUNT(*) FROM votes v WHERE v.project_id = p.id), 0) AS votes,
                COALESCE((SELECT AVG(v.score) FROM votes v WHERE v.project_id = p.id), p.rating, 0) AS rating
         FROM projects p
<<<<<<< HEAD
         LEFT JOIN project_members pm ON pm.project_id = p.id
         WHERE p.user_id = ? OR pm.user_id = ?
         ORDER BY p.id DESC`,
        [id, id]
=======
         WHERE p.user_id = ?
         ORDER BY p.id DESC`,
        [id]
>>>>>>> origin/main
      );
      projects = projectRows;
    }

    res.json({
      user: {
        id: u.id,
        displayName: u.display_name || u.name,
        avatar: u.avatar || null,
        bio: u.bio || '',
        github: safeUrl(u.github, { githubUser: true }),
        website: safeUrl(u.website),
        email: u.show_email !== 0 || isSelf ? u.email : null,
        showProjects: u.show_projects !== 0,
        isSelf,
      },
      projects,
      projectsHidden,
    });
  } catch (err) {
<<<<<<< HEAD
    console.error('Load public profile error:', err.code, err.message);
    res.status(500).json({ error: friendlyDbError(err, 'Could not load this profile.') });
=======
    console.error('Load public profile error:', err.message);
    res.status(500).json({ error: 'Could not load this profile.' });
>>>>>>> origin/main
  }
});

module.exports = router;
