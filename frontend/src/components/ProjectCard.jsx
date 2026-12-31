import { useState } from "react";
import { Link } from "react-router-dom";
import { getAssetUrl } from "../api/assets";

const BADGE_CLASS = {
  react: "sg-badge-react",
  "react.js": "sg-badge-react",
  "node.js": "sg-badge-node",
  node: "sg-badge-node",
  mongodb: "sg-badge-mongo",
  python: "sg-badge-python",
};

function badgeClass(tech) {
  if (typeof tech !== "string") return "sg-badge-default";
  return BADGE_CLASS[tech.toLowerCase()] || "sg-badge-default";
}

function getTechList(project) {
  const rawTech = project.tech || project.techInput || project.tech_stack;

  if (Array.isArray(rawTech)) return rawTech;

  if (typeof rawTech === "string") {
    try {
      const parsed = JSON.parse(rawTech);
      return Array.isArray(parsed) ? parsed : [rawTech];
    } catch {
      return rawTech
        .split(",")
        .map((tech) => tech.trim())
        .filter(Boolean);
    }
  }

  return [];
}

export default function ProjectCard({ project = {} }) {
  const [imageError, setImageError] = useState(false);

  const title = project.title || "Untitled Project";
  const tagline = project.tagline || project.description || "";

  const rating = Number(
    project.rating ?? project.average_rating ?? project.real_rating ?? 0,
  );

  const ratingCount = Number(project.rating_count ?? project.ratings_count ?? 0);

  const techList = getTechList(project);

  const rawImage = project.image || project.image_url;
  const imageUrl = rawImage ? getAssetUrl(rawImage) : "";

  const projectId = project.id || project._id;

  return (
    <Link to={`/projects/${projectId}`} className="text-decoration-none">
      <div className="sg-project-card">
        {/* Project image and title */}
        <div
          className={`sg-project-thumb ${
            imageUrl && !imageError ? "has-image" : "no-image"
          }`}
        >
          {imageUrl && !imageError && (
            <img
              src={imageUrl}
              alt={`${title} project`}
              className="sg-project-thumb-img"
              loading="lazy"
              onError={() => setImageError(true)}
            />
          )}

          <div className="sg-project-thumb-overlay">
            <h3>{title}</h3>
          </div>
        </div>

        {/* Project information */}
        <div className="sg-project-body">
          <p className="desc mb-2">{tagline}</p>

          {/* Technologies */}
          <div className="sg-project-tech">
            {techList.slice(0, 3).map((tech, index) => (
              <span
                key={`${tech}-${index}`}
                className={`sg-badge ${badgeClass(tech)}`}
              >
                {tech}
              </span>
            ))}
          </div>

          {/* Star rating summary */}
          <div className="sg-meta">
            <span title="Average star rating">
              <i className="bi bi-star-fill star me-1"></i>
              {rating.toFixed(1)}
            </span>

            <span title="Number of ratings">
              <i className="bi bi-people me-1"></i>
              {ratingCount} {ratingCount === 1 ? "rating" : "ratings"}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
