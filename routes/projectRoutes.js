const express = require("express");
const router = express.Router();
const pool = require("../db");

// Import auth and file upload middleware
const verifyToken = require("../middleware/auth");
const upload = require("../middleware/upload");

const {
  getProjects,
  createProject,
  getProjectById,
  updateProject,
  deleteProject,
  rateProject,
  getProjectRatings,
  getProjectRankings,
  getCategories,
} = require("../controllers/projectController");

// ==========================================
// MY PROJECTS
// Includes projects owned by the user and
// projects where the user is a tagged member.
// ==========================================

router.get("/my-projects", verifyToken, async (req, res) => {
  try {
    const [projects] = await pool.query(
      `SELECT DISTINCT
                p.*,
                COALESCE(
                    (SELECT COUNT(*) FROM votes v
                     WHERE v.project_id = p.id), 0
                ) AS rating_count,
                COALESCE(
                    (SELECT AVG(v.score) FROM votes v
                     WHERE v.project_id = p.id),
                    p.rating,
                    0
                ) AS rating,
                (p.user_id = ?) AS is_owner

             FROM projects p
             INNER JOIN users owner ON owner.id = p.user_id
             LEFT JOIN project_members pm
                ON pm.project_id = p.id

             WHERE p.user_id = ? OR pm.user_id = ?

             ORDER BY p.id DESC`,
      [req.user.id, req.user.id, req.user.id],
    );

    res.json({ projects });
  } catch (err) {
    console.error("My projects error:", err);
    res.status(500).json({
      message: "Failed to load your projects.",
    });
  }
});

// ==========================================
// HOMEPAGE STATISTICS AND FEATURED PROJECTS
// Only projects belonging to registered users
// are included.
// ==========================================

router.get("/homepage", async (req, res) => {
  try {
    // --------------------------------------
    // 1. HOMEPAGE STATISTICS
    // --------------------------------------

    const [[stats]] = await pool.query(`
            SELECT

                -- Total eligible projects
                COUNT(DISTINCT p.id) AS projects,

                -- Unique registered project owners
                -- and tagged registered team members
                COUNT(DISTINCT contributors.contributor_id)
                    AS developers,

                -- Unique team names
                COUNT(DISTINCT
                    NULLIF(LOWER(TRIM(p.team_name)), '')
                ) AS teams,

                -- Ratings belonging to eligible projects
                (
                    SELECT COUNT(*)
                    FROM votes v
                    INNER JOIN projects rated_project
                        ON rated_project.id = v.project_id
                    INNER JOIN users rated_owner
                        ON rated_owner.id = rated_project.user_id
                ) AS ratings

            FROM projects p

            INNER JOIN users owner
                ON owner.id = p.user_id

            LEFT JOIN (

                -- Registered project owners
                SELECT
                    p2.id AS project_id,
                    p2.user_id AS contributor_id

                FROM projects p2

                INNER JOIN users owner2
                    ON owner2.id = p2.user_id

                UNION

                -- Registered tagged team members
                SELECT
                    pm.project_id,
                    pm.user_id AS contributor_id

                FROM project_members pm

                INNER JOIN projects p3
                    ON p3.id = pm.project_id

                INNER JOIN users owner3
                    ON owner3.id = p3.user_id

                INNER JOIN users member
                    ON member.id = pm.user_id

            ) contributors

                ON contributors.project_id = p.id
        `);

    // --------------------------------------
    // 2. FEATURED PROJECTS
    // --------------------------------------

    const [featured] = await pool.query(`

            SELECT
                p.*,

                COALESCE(v.rating_count, 0) AS rating_count,

                COALESCE(v.average_rating, 0) AS rating,

                COALESCE(
                    NULLIF(u.display_name, ''),
                    u.name,
                    'Community member'
                ) AS developer_name

            FROM projects p

            -- Only projects with registered owners
            INNER JOIN users u
                ON u.id = p.user_id

            -- Calculate star-rating totals and average ratings
            LEFT JOIN (

                SELECT
                    project_id,
                    COUNT(*) AS rating_count,
                    AVG(score) AS average_rating

                FROM votes

                GROUP BY project_id

            ) v ON v.project_id = p.id

            -- Featured project ranking
            ORDER BY
                COALESCE(v.average_rating, 0) DESC,
                COALESCE(v.rating_count, 0) DESC,
                p.id DESC

            LIMIT 5
        `);

    // --------------------------------------
    // 3. RETURN HOMEPAGE DATA
    // --------------------------------------

    res.json({
      stats: {
        projects: Number(stats.projects) || 0,
        developers: Number(stats.developers) || 0,
        teams: Number(stats.teams) || 0,
        ratings: Number(stats.ratings) || 0,
      },

      projects: featured,
    });
  } catch (err) {
    console.error("Homepage data error:", err);

    res.status(500).json({
      message: "Failed to load homepage data.",
    });
  }
});

// ==========================================
// PUBLIC PROJECT ROUTES
// ==========================================

router.get("/", getProjects);

router.get("/rankings", getProjectRankings);

router.get("/categories", getCategories);

router.get("/:id", getProjectById);

router.get("/:id/ratings", getProjectRatings);

// ==========================================
// PROTECTED PROJECT ROUTES
// ==========================================

router.post("/", verifyToken, upload.single("image"), createProject);

router.put("/:id", verifyToken, upload.single("image"), updateProject);

router.delete("/:id", verifyToken, deleteProject);

router.post("/:id/ratings", verifyToken, rateProject);

// Retrieve the signed-in user's existing star rating for this project.
router.get("/:id/my-rating", verifyToken, async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const [rows] = await pool.query(
      `SELECT score FROM votes WHERE project_id = ? AND user_id = ?`,
      [id, req.user.id],
    );

    res.json({
      rated: rows.length > 0,
      score: rows[0]?.score || 0,
    });
  } catch (err) {
    console.error("Check rating error:", err);
    res.status(500).json({ message: "Failed to check your rating." });
  }
});

module.exports = router;
