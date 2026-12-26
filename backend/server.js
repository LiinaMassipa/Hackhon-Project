const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

const express = require("express");
const cors = require("cors");

const authRoutes = require("../routes/auth");
const passwordResetRoutes = require("../routes/passwordReset");
const oauthRoutes = require("../routes/oauth");
const projectRoutes = require("../routes/projectRoutes");
const userRoutes = require("../routes/users");

const pool = require("../db");
const { ensureSchema } = require("../utils/schema");

const app = express();

// Global Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

const dist = path.join(__dirname, "..", "frontend", "dist");
app.use(express.static(dist));

// Health Check
app.get("/", (req, res) => {
  res.json({ message: "Hackathon Project Backend is running!" });
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/auth", passwordResetRoutes);
app.use("/api/auth", oauthRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/users", userRoutes);

app.use((req, res, next) => {
  if (
    req.method !== "GET" ||
    req.path.startsWith("/api") ||
    req.path.startsWith("/uploads")
  )
    return next();
  res.sendFile(path.join(dist, "index.html"), (err) => err && next());
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: "Endpoint not found" });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);

  if (
    err.message.includes("Only image files") ||
    err.code === "LIMIT_UNEXPECTED_FILE"
  ) {
    return res.status(400).json({ error: err.message });
  }

  res.status(500).json({ message: err.message || "Internal server error" });
});

const PORT = process.env.PORT || 5000;

// Add any missing database columns first, then start listening
ensureSchema(pool)
  .catch((err) => console.error("[schema] check failed:", err.message))
  .finally(() => {
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  });
