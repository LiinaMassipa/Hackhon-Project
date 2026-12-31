const pool = require("../db");
const { friendlyDbError } = require("../utils/dbErrors");

// Only allow safe HTTP/HTTPS links.
const isValidLink = (value) => {
  const v = String(value || "").trim();
  if (!v) return true;

  try {
    const u = new URL(v);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
};

// Get projects belonging to registered users only.
const getProjects = async (req, res) => {
  try {
    const { search, category } = req.query;

    let sql = `
      SELECT DISTINCT p.*,
        COALESCE(
          (SELECT COUNT(*) FROM votes v WHERE v.project_id = p.id), 0
        ) AS rating_count,
        COALESCE(
          (SELECT AVG(v.score) FROM votes v WHERE v.project_id = p.id),
          p.rating,
          0
        ) AS real_rating
      FROM projects p
      INNER JOIN users owner ON owner.id = p.user_id
      WHERE 1=1
    `;

    const params = [];

    if (search) {
      sql += " AND (LOWER(p.title) LIKE ? OR LOWER(p.description) LIKE ?)";
      const term = `%${search.toLowerCase()}%`;
      params.push(term, term);
    }

    if (category) {
      sql += " AND LOWER(p.category) = ?";
      params.push(category.toLowerCase());
    }

    sql += `
      ORDER BY real_rating DESC, rating_count DESC, p.id DESC
    `;

    const [rows] = await pool.query(sql, params);

    const projects = rows.map((r) => ({
      ...r,
      rating_count: Number(r.rating_count || 0),
      rating: Number(r.real_rating || 0).toFixed(2),
      real_rating: undefined,
    }));

    res.json({ projects });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to retrieve projects" });
  }
};

// Create a project and save only registered team members.
const createProject = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      githubUrl,
      demoUrl,
      teamName,
      tagline,
      tech,
    } = req.body;

    let memberIds = req.body.memberIds || [];

    if (typeof memberIds === "string") {
      try {
        memberIds = JSON.parse(memberIds);
      } catch {
        memberIds = [];
      }
    }

    if (!Array.isArray(memberIds)) memberIds = [];

    memberIds = [
      ...new Set(
        memberIds
          .map(Number)
          .filter(
            (id) =>
              Number.isInteger(id) && id > 0 && id !== Number(req.user.id),
          ),
      ),
    ];

    if (!title || !description || !category) {
      return res.status(400).json({
        message: "Title, description and category are required",
      });
    }

    if (!isValidLink(githubUrl) || !isValidLink(demoUrl)) {
      return res.status(400).json({
        error: "GitHub and demo links must start with http:// or https://",
      });
    }

    const image = req.file
      ? `/uploads/${req.file.filename}`
      : req.body.image || "";

    const [result] = await pool.query(
      `INSERT INTO projects
        (title, tagline, description, category, github_url, demo_url,
         image, team_name, tech, user_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        title,
        tagline || "",
        description,
        category,
        githubUrl || "",
        demoUrl || "",
        image,
        teamName || "",
        typeof tech === "string" ? tech : JSON.stringify(tech || []),
        req.user.id,
      ],
    );

    if (memberIds.length) {
      const [registered] = await pool.query(
        `SELECT id FROM users
         WHERE id IN (${memberIds.map(() => "?").join(",")})`,
        memberIds,
      );

      const validIds = registered.map((row) => Number(row.id));

      if (validIds.length) {
        const placeholders = validIds.map(() => "(?, ?)").join(",");
        const values = validIds.flatMap((memberId) => [
          result.insertId,
          memberId,
        ]);

        await pool.query(
          `INSERT IGNORE INTO project_members (project_id, user_id)
           VALUES ${placeholders}`,
          values,
        );

        memberIds = validIds;
      } else {
        memberIds = [];
      }
    }

    res.status(201).json({
      id: result.insertId,
      title,
      tagline: tagline || "",
      tech: typeof tech === "string" ? tech : JSON.stringify(tech || []),
      description,
      category,
      githubUrl: githubUrl || "",
      demoUrl: demoUrl || "",
      image,
      memberIds,
    });
  } catch (err) {
    console.error("Create project error:", err.code, err.message);
    res.status(500).json({
      error: friendlyDbError(err, "Failed to create project"),
    });
  }
};

// Get one project and its registered owner/team members.
const getProjectById = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);

    const [rows] = await pool.query(
      `SELECT
          p.*,
          COALESCE(
            NULLIF(u.display_name, ''),
            u.name,
            'Community member'
          ) AS developer_name,
          u.id AS developer_id,
          COALESCE(
            (SELECT COUNT(*) FROM votes v WHERE v.project_id = p.id),
            0
          ) AS rating_count,
          COALESCE(
            (SELECT AVG(v.score) FROM votes v WHERE v.project_id = p.id),
            p.rating,
            0
          ) AS real_rating
       FROM projects p
       INNER JOIN users u ON u.id = p.user_id
       WHERE p.id = ?`,
      [id],
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "Project not found" });
    }

    const project = rows[0];

    project.rating_count = Number(project.rating_count || 0);
    project.rating = Number(project.real_rating || 0).toFixed(2);

    
    delete project.real_rating;

    // Only registered users are returned as project developers.
    const [developers] = await pool.query(
      `SELECT DISTINCT
          u.id,
          COALESCE(
            NULLIF(u.display_name, ''),
            u.name,
            'Community member'
          ) AS display_name
       FROM users u
       WHERE u.id = ?
          OR EXISTS (
            SELECT 1
            FROM project_members pm
            WHERE pm.project_id = ?
              AND pm.user_id = u.id
          )
       ORDER BY display_name ASC`,
      [project.user_id, id],
    );

    project.developers = developers.map((developer) => ({
      id: developer.id,
      displayName: developer.display_name,
    }));

    res.json(project);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to retrieve project" });
  }
};

// Update a project.
const updateProject = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);

    const [rows] = await pool.query("SELECT * FROM projects WHERE id = ?", [
      id,
    ]);

    if (rows.length === 0) {
      return res.status(404).json({ message: "Project not found" });
    }

    const existing = rows[0];

    if (Number(existing.user_id) !== Number(req.user.id)) {
      return res.status(403).json({
        message: "You can only edit your own projects.",
      });
    }

    const title = req.body.title ?? existing.title;
    const description = req.body.description ?? existing.description;
    const category = req.body.category ?? existing.category;
    const githubUrl = req.body.githubUrl ?? existing.github_url;
    const demoUrl = req.body.demoUrl ?? existing.demo_url;
    const tagline = req.body.tagline ?? existing.tagline;
    const teamName = req.body.teamName ?? existing.team_name;
    const tech = req.body.tech ?? existing.tech;

    if (
      !String(title).trim() ||
      !String(description).trim() ||
      !String(category).trim()
    ) {
      return res.status(400).json({
        error: "Title, description and category can't be empty.",
      });
    }

    if (!isValidLink(githubUrl) || !isValidLink(demoUrl)) {
      return res.status(400).json({
        error: "GitHub and demo links must start with http:// or https://",
      });
    }

    const image = req.file ? `/uploads/${req.file.filename}` : existing.image;

    const techJson =
      typeof tech === "string" ? tech : JSON.stringify(tech || []);

    await pool.query(
      `UPDATE projects
       SET title=?, tagline=?, description=?, category=?, team_name=?,
           github_url=?, demo_url=?, image=?, tech=?
       WHERE id=?`,
      [
        String(title).trim(),
        tagline,
        String(description).trim(),
        category,
        teamName,
        githubUrl,
        demoUrl,
        image,
        techJson,
        id,
      ],
    );

    res.json({
      id,
      title: String(title).trim(),
      tagline,
      description: String(description).trim(),
      category,
      teamName,
      githubUrl,
      demoUrl,
      image,
      tech: techJson,
    });
  } catch (err) {
    console.error("Update project error:", err.code, err.message);
    res.status(500).json({
      error: friendlyDbError(err, "Failed to update project"),
    });
  }
};

// Delete a project.
const deleteProject = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);

    const [rows] = await pool.query("SELECT * FROM projects WHERE id = ?", [
      id,
    ]);

    if (rows.length === 0) {
      return res.status(404).json({ message: "Project not found" });
    }

    if (Number(rows[0].user_id) !== Number(req.user.id)) {
      return res.status(403).json({
        message: "You can only delete your own projects.",
      });
    }

    await pool.query("DELETE FROM projects WHERE id = ?", [id]);
    await pool.query("DELETE FROM project_members WHERE project_id = ?", [id]);

    res.json({
      message: "Project deleted successfully",
      project: rows[0],
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to delete project" });
  }
};

// Submit or update a star rating for a project owned by a registered user.
const rateProject = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const userId = req.user ? req.user.id : null;
    const score = parseInt(req.body.rating, 10);

    if (!userId) {
      return res.status(401).json({ message: "Login required to rate a project" });
    }

    if (!Number.isInteger(score) || score < 1 || score > 5) {
      return res.status(400).json({ message: "Rating must be between 1 and 5" });
    }

    const [project] = await pool.query(
      `SELECT p.id FROM projects p
       INNER JOIN users u ON u.id = p.user_id
       WHERE p.id = ?`,
      [id],
    );

    if (project.length === 0) {
      return res.status(404).json({ message: "Project not found" });
    }

    // The existing votes table stores each user's star rating. Keep it so
    // previously submitted ratings are preserved.
    await pool.query(
      `INSERT INTO votes (project_id, user_id, score)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE score = VALUES(score)`,
      [id, userId, score],
    );

    const [[summary]] = await pool.query(
      `SELECT COUNT(*) AS rating_count, AVG(score) AS rating
       FROM votes WHERE project_id = ?`,
      [id],
    );

    res.json({
      message: "Rating saved successfully",
      projectId: id,
      rating_count: Number(summary.rating_count || 0),
      rating: Number(summary.rating || 0).toFixed(2),
    });
  } catch (err) {
    console.error("Save rating error:", err);
    res.status(500).json({ message: "Failed to save rating" });
  }
};

// Return the number of star ratings submitted for a project.
const getProjectRatings = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const [project] = await pool.query(
      `SELECT p.id FROM projects p
       INNER JOIN users u ON u.id = p.user_id
       WHERE p.id = ?`,
      [id],
    );

    if (project.length === 0) {
      return res.status(404).json({ message: "Project not found" });
    }

    const [[summary]] = await pool.query(
      `SELECT COUNT(*) AS rating_count, AVG(score) AS rating
       FROM votes WHERE project_id = ?`,
      [id],
    );

    res.json({
      projectId: id,
      rating_count: Number(summary.rating_count || 0),
      rating: Number(summary.rating || 0).toFixed(2),
    });
  } catch (err) {
    console.error("Get project ratings error:", err);
    res.status(500).json({ message: "Failed to retrieve ratings" });
  }
};

// Get project rankings by average star rating, then rating count, then newest.
const getProjectRankings = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT
        p.*,
        COALESCE((SELECT COUNT(*) FROM votes v WHERE v.project_id = p.id), 0) AS rating_count,
        COALESCE((SELECT AVG(v.score) FROM votes v WHERE v.project_id = p.id), p.rating, 0) AS real_rating
      FROM projects p
      INNER JOIN users owner ON owner.id = p.user_id
      ORDER BY real_rating DESC, rating_count DESC, p.id DESC
    `);

    const projects = rows.map((r) => ({
      ...r,
      rating_count: Number(r.rating_count || 0),
      rating: Number(r.real_rating || 0).toFixed(2),
      real_rating: undefined,
    }));

    res.json(projects);
  } catch (err) {
    console.error("Project rankings error:", err);
    res.status(500).json({ message: "Failed to retrieve rankings" });
  }
};

// Categories from projects with registered owners only.
const getCategories = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT DISTINCT p.category
      FROM projects p
      INNER JOIN users owner ON owner.id = p.user_id
      WHERE p.category IS NOT NULL
        AND p.category != ''
      ORDER BY p.category ASC
    `);

    res.json(rows.map((r) => r.category));
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to retrieve categories" });
  }
};

module.exports = {
  getProjects,
  createProject,
  getProjectById,
  updateProject,
  deleteProject,
  rateProject,
  getProjectRatings,
  getProjectRankings,
  getCategories,
};
