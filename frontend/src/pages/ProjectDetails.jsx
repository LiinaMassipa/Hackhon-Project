import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ErrorState } from "../components/StateBlocks";
import { projectsApi } from "../api/api";
import { getAssetUrl } from "../api/assets";

export default function ProjectDetails() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [status, setStatus] = useState("loading");
  const [myRating, setMyRating] = useState(0);
  const [ratingState, setRatingState] = useState("idle");

  useEffect(() => {
    let cancelled = false;
    setStatus("loading");

    projectsApi
      .get(id)
      .then((data) => {
        if (cancelled) return;

        const item = data?.project || data;
        setProject(item);
        setStatus("ready");
      })
      .catch((err) => {
        if (cancelled) return;
        console.error("Failed to load project:", err);
        setStatus("error");
      });

    // Check whether the current user has already rated this project
    const token = sessionStorage.getItem("token");

    if (token) {
      projectsApi
        .getMyRating(id)
        .then((data) => {
          if (cancelled) return;

          if (data.rated) {
            setMyRating(data.score);
            setRatingState("done");
          }
        })
        .catch(() => {});
    }

    return () => {
      cancelled = true;
    };
  }, [id]);

  async function handleRate(rating) {
    setMyRating(rating);
    setRatingState("submitting");

    try {
      await projectsApi.rate(id, rating);

      const fresh = await projectsApi.get(id);
      const updated = fresh?.project || fresh;

      setProject((prev) => ({ ...prev, ...updated }));
      setRatingState("done");
    } catch (err) {
      console.error("Rating failed:", err);
      setRatingState("error");
    }
  }

  if (status === "loading") {
    return (
      <div className="container my-5">
        <div className="sg-skeleton" style={{ height: 340 }}></div>
      </div>
    );
  }

  if (status === "error" || !project) {
    return (
      <div className="container my-5">
        <ErrorState message="We couldn't find that project." />
        <div className="text-center mt-3">
          <Link to="/gallery" className="sg-btn-primary">
            Back to Gallery
          </Link>
        </div>
      </div>
    );
  }

  // Project information
  const name = project.title || project.name || "Untitled Project";
  const tagline = project.tagline || "";
  const description = project.description || "No description provided.";
  const category = project.category || "General";
  const rating = Number(project.rating || 0).toFixed(1);
  const ratingCount = Number(project.rating_count ?? project.ratings_count ?? 0);

  // Actual registered project owner and tagged members
  const teamMembers = Array.isArray(project.developers)
    ? project.developers.filter(
        (developer) => developer.id && developer.displayName,
      )
    : [];

  // Technology stack normalization
  let techList = [];
  const rawTech = project.tech || project.techInput || project.tech_stack;

  if (Array.isArray(rawTech)) {
    techList = rawTech;
  } else if (typeof rawTech === "string") {
    try {
      const parsed = JSON.parse(rawTech);
      techList = Array.isArray(parsed) ? parsed : [rawTech];
    } catch {
      techList = rawTech
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);
    }
  }

  // Project image
  const rawImage = project.image || project.image_url;
  const imageUrl = getAssetUrl(rawImage);

  // Safe external links
  const safeLink = (url) =>
    /^https?:\/\//i.test(String(url || "").trim()) ? String(url).trim() : null;

  const githubUrl = safeLink(project.github_url || project.github);
  const demoUrl = safeLink(project.demo_url || project.demo);

  // Check project ownership
  let viewerId = null;

  try {
    viewerId =
      Number(JSON.parse(sessionStorage.getItem("user") || "{}").id) || null;
  } catch {
    viewerId = null;
  }

  const isOwner = viewerId !== null && Number(project.user_id) === viewerId;

  return (
    <section className="container my-5">
      <Link to="/gallery" className="text-muted small d-inline-block mb-3">
        <i className="bi bi-arrow-left me-1"></i>
        Back to Gallery
      </Link>

      <div className="row g-4">
        <div className="col-lg-8">
          {/* Project image */}
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={name}
              className="rounded-4 mb-4 w-100 object-fit-cover"
              style={{ maxHeight: 340 }}
              onError={(e) => {
                e.target.src =
                  "https://via.placeholder.com/800x400?text=Image+Unavailable";
              }}
            />
          ) : (
            <div
              className="rounded-4 mb-4 d-flex align-items-center justify-content-center text-white"
              style={{
                height: 260,
                background: "linear-gradient(135deg,#6d28d9,#0a0e27)",
              }}
            >
              <h2>{name}</h2>
            </div>
          )}

          {/* Project title */}
          <div className="d-flex justify-content-between align-items-start gap-3 flex-wrap">
            <h1>{name}</h1>

            {isOwner && (
              <Link
                to={`/projects/${project.id}/edit`}
                className="btn btn-outline-primary btn-sm"
              >
                <i className="bi bi-pencil me-1"></i>
                Edit project
              </Link>
            )}
          </div>

          {tagline && <p className="lead text-muted">{tagline}</p>}

          {/* Developers */}
          <div className="text-muted small mb-3">
            <span className="me-1">Developed by:</span>

            {teamMembers.length > 0 ? (
              teamMembers.map((developer, index) => (
                <span key={developer.id}>
                  {index > 0 && <span className="me-1">, </span>}

                  <Link
                    to={`/users/${developer.id}`}
                    className="fw-semibold text-decoration-none"
                  >
                    @{developer.displayName}
                  </Link>
                </span>
              ))
            ) : (
              <span>Registered developers unavailable</span>
            )}
          </div>

          {/* Technology stack */}
          <div className="mb-3">
            {techList.length > 0 ? (
              techList.map((tech, index) => (
                <span key={index} className="sg-badge sg-badge-default me-1">
                  {tech}
                </span>
              ))
            ) : (
              <span className="text-muted small">No tech tags listed</span>
            )}
          </div>

          {/* Description */}
          <h5 className="mt-4">About this project</h5>

          <p style={{ whiteSpace: "pre-line" }}>{description}</p>

          {/* External links */}
          <div className="d-flex gap-3 mt-4">
            {githubUrl && (
              <a
                href={githubUrl}
                target="_blank"
                rel="noreferrer"
                className="sg-btn-outline-light"
                style={{
                  color: "var(--sg-text-dark)",
                  borderColor: "#ddd",
                }}
              >
                <i className="bi bi-github me-2"></i>
                GitHub
              </a>
            )}

            {demoUrl && (
              <a
                href={demoUrl}
                target="_blank"
                rel="noreferrer"
                className="sg-btn-primary"
              >
                <i className="bi bi-box-arrow-up-right me-2"></i>
                Live Demo
              </a>
            )}
          </div>
        </div>

        {/* Project statistics */}
        <div className="col-lg-4">
          <div className="sg-form-card">
            <h5>Project Stats</h5>

            {/* Actual registered team members */}
            <div className="py-3 border-bottom">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <span className="text-muted">
                  <i className="bi bi-people me-2"></i>
                  Team
                </span>

                <strong>{teamMembers.length}</strong>
              </div>

              {teamMembers.length > 0 ? (
                <div className="d-flex flex-column gap-2">
                  {teamMembers.map((developer) => (
                    <div
                      key={developer.id}
                      className="d-flex align-items-center justify-content-between"
                    >
                      <Link
                        to={`/users/${developer.id}`}
                        className="text-decoration-none fw-semibold"
                      >
                        @{developer.displayName}
                      </Link>

                      <i className="bi bi-box-arrow-up-right text-muted small"></i>
                    </div>
                  ))}
                </div>
              ) : (
                <small className="text-muted">
                  No registered team members found.
                </small>
              )}
            </div>

            {/* Category */}
            <div className="d-flex justify-content-between py-2 border-bottom">
              <span className="text-muted">Category</span>
              <strong>{category}</strong>
            </div>

            {/* Rating */}
            <div className="d-flex justify-content-between py-2 border-bottom">
              <span className="text-muted">Rating</span>

              <strong>
                <i className="bi bi-star-fill star me-1"></i>
                {rating}
              </strong>
            </div>

            {/* Number of star ratings */}
            <div className="d-flex justify-content-between py-2">
              <span className="text-muted">Number of ratings</span>
              <strong>{ratingCount}</strong>
            </div>

            <hr />

            {/* Star rating */}
            <h6>Rate this project</h6>

            <div
              className="d-flex gap-1 mb-2"
              role="group"
              aria-label="Choose a star rating for this project"
            >
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  className="btn btn-sm p-1"
                  onClick={() => handleRate(n)}
                  disabled={ratingState === "submitting"}
                  aria-label={`Rate ${n} stars`}
                >
                  <i
                    className={`bi ${
                      n <= myRating ? "bi-star-fill" : "bi-star"
                    }`}
                    style={{
                      color: "var(--sg-star)",
                      fontSize: "1.2rem",
                    }}
                  ></i>
                </button>
              ))}
            </div>

            {ratingState === "done" && myRating > 0 && (
              <p className="small text-success mb-0">
                <i className="bi bi-check-circle me-1"></i>
                Your rating: {myRating} star
                {myRating !== 1 && "s"}
              </p>
            )}

            {ratingState === "error" && (
              <p className="small text-danger mb-0">
                <i className="bi bi-exclamation-circle me-1"></i>
                Could not save your rating. Please try again.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
