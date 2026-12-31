const express = require("express");
const router = express.Router();
const pool = require("../db");
const { friendlyDbError } = require("../utils/dbErrors");

// Search people and view their public profile + projects.
// Open to guests; a valid token also identifies the logged-in user.
router.use((req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  req.user = { id: null }; // guest
  if (!token) return next();
  try {
    req.user = require("jsonwebtoken").verify(
      token,
      process.env.JWT_SECRET || "hackathon_secret_key",
    );
  } catch {
    /* expired or invalid: treat as guest */
  }
  next();
});

// What other people may see. Never returned from here: full name, role, password hash.
// Email is only shown to logged-in users when that user turned "show email" on.
const PROFILE_COLUMNS =
  "id, name, display_name, email, avatar, bio, github, website, show_email, show_projects";

// The name everybody sees: display name, falling back to the full name (same rule as the navbar).
const PUBLIC_NAME = "COALESCE(NULLIF(u.display_name, ''), u.name)";

// Links come from free-text profile fields, so only ever hand the browser http(s) URLs
// (a value like "javascript:..." must never become a clickable link).
function safeUrl(value, { githubUser = false } = {}) {
  const v = String(value || "").trim();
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

// Escape LIKE wildcards so searching for "50%" or "a_b" matches literally.
const escapeLike = (s) => s.replace(/[\\%_]/g, "\\$&");

// GET /api/users/search?q=ada
router.get("/search", async (req, res) => {
  const q = String(req.query.q || "")
    .trim()
    .slice(0, 50);

  if (q.length < 2) {
    return res.status(400).json({
      error: "Type at least 2 characters to search.",
    });
  }

  try {
    const [rows] = await pool.query(
      `SELECT u.id,
              ${PUBLIC_NAME} AS display_name,
              u.avatar,
              CASE WHEN u.show_email = 1 THEN u.email ELSE NULL END AS public_email,
              u.bio,
              u.show_projects,
              (SELECT COUNT(DISTINCT p.id) FROM projects p
                WHERE p.user_id = u.id OR EXISTS (
                  SELECT 1 FROM project_members pm WHERE pm.project_id = p.id AND pm.user_id = u.id
                )) AS project_count
       FROM users u
       WHERE ${PUBLIC_NAME} LIKE ? ESCAPE '\\\\'
       ORDER BY (${PUBLIC_NAME} LIKE ? ESCAPE '\\\\') DESC, ${PUBLIC_NAME} ASC
       LIMIT 20`,
      [`%${escapeLike(q)}%`, `${escapeLike(q)}%`],
    );

    res.json({
      users: rows.map((r) => {
        const hidden = r.show_projects === 0;

        return {
          id: r.id,
          displayName: r.display_name,
          email: req.user.id ? r.public_email || null : null,
          avatar: r.avatar || null,
          bio: r.bio || "",
          showProjects: !hidden,
          // Don't leak a count for people who keep their projects private
          projectCount:
            hidden && r.id !== req.user.id
              ? null
              : Number(r.project_count) || 0,
          isSelf: r.id === req.user.id,
        };
      }),
    });
  } catch (err) {
    console.error("User search error:", err.code, err.message);
    res.status(500).json({
      error: friendlyDbError(err, "Could not search people right now."),
    });
  }
});

// GET /api/users/:id -> public profile + that person's projects
router.get("/:id", async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id < 1) {
    return res.status(404).json({ error: "User not found." });
  }

  try {
    const [rows] = await pool.query(
      `SELECT ${PROFILE_COLUMNS} FROM users WHERE id = ?`,
      [id],
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: "User not found." });
    }

    const u = rows[0];
    const isSelf = u.id === req.user.id;
    const projectsHidden = u.show_projects === 0 && !isSelf;

    let projects = [];

    if (!projectsHidden) {
      const [projectRows] = await pool.query(
        `SELECT DISTINCT p.*,
                COALESCE((SELECT COUNT(*) FROM votes v WHERE v.project_id = p.id), 0) AS rating_count,
                COALESCE((SELECT AVG(v.score) FROM votes v WHERE v.project_id = p.id), p.rating, 0) AS rating
         FROM projects p
         LEFT JOIN project_members pm ON pm.project_id = p.id
         WHERE p.user_id = ? OR pm.user_id = ?
         ORDER BY p.id DESC`,
        [id, id],
      );

      projects = projectRows;
    }

    res.json({
      user: {
        id: u.id,
        displayName: u.display_name || u.name,
        avatar: u.avatar || null,
        bio: u.bio || "",
        github: safeUrl(u.github, { githubUser: true }),
        website: safeUrl(u.website),
        email: (u.show_email !== 0 && req.user.id) || isSelf ? u.email : null,
        showProjects: u.show_projects !== 0,
        isSelf,
      },
      projects,
      projectsHidden,
    });
  } catch (err) {
    console.error("Load public profile error:", err.code, err.message);
    res.status(500).json({
      error: friendlyDbError(err, "Could not load this profile."),
    });
  }
});

module.exports = router;
