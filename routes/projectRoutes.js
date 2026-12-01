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
    voteForProject,
    getProjectVotes,
    getProjectRankings,
    getCategories
} = require("../controllers/projectController");

// Public routes (Anyone can view)
<<<<<<< HEAD
=======
// The static path must be registered before /:id.
router.get("/my-projects", verifyToken, async (req, res) => {
  try {
    const [projects] = await pool.query(
      `SELECT p.*, COALESCE((SELECT COUNT(*) FROM votes v WHERE v.project_id = p.id), 0) AS votes,
       COALESCE((SELECT AVG(v.score) FROM votes v WHERE v.project_id = p.id), p.rating, 0) AS rating
       FROM projects p WHERE p.user_id = ? ORDER BY p.id DESC`, [req.user.id]
    );
    res.json({ projects });
  } catch (err) { console.error(err); res.status(500).json({ message: "Failed to load your projects." }); }
});


>>>>>>> 3d42156868fe9becd21f4348e4f5515f4d6b8990
router.get("/", getProjects);
router.get("/rankings", getProjectRankings);
router.get("/categories", getCategories);
router.get("/:id", getProjectById);
router.get("/:id/votes", getProjectVotes);

// Protected routes (Require Authentication & File Handling)
router.post("/", verifyToken, upload.single("image"), createProject);
router.put("/:id", verifyToken, upload.single("image"), updateProject);
router.delete("/:id", verifyToken, deleteProject);
router.post("/:id/vote", verifyToken, voteForProject);


router.get("/:id/my-vote", verifyToken, async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const userId = req.user.id;
    const [rows] = await pool.query(
      "SELECT score FROM votes WHERE project_id = ? AND user_id = ?",
      [id, userId]
    );
    res.json({ voted: rows.length > 0, score: rows[0]?.score || 0 });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to check vote" });
  }
});

<<<<<<< HEAD
router.get("/:id", getProjectById);          // 👈 generic — comes after
router.get("/:id/votes", getProjectVotes);

// Protected routes (Require Authentication & File Handling)
router.post("/", verifyToken, upload.single("image"), createProject);
router.put("/:id", verifyToken, upload.single("image"), updateProject);
router.delete("/:id", verifyToken, deleteProject);
router.post("/:id/vote", verifyToken, voteForProject);
=======
>>>>>>> 3d42156868fe9becd21f4348e4f5515f4d6b8990

module.exports = router;