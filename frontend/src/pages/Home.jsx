import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import ProjectCard from "../components/ProjectCard";
import HeroIllustration from "../components/HeroIllustration";
import { LoadingGrid, EmptyState, ErrorState } from "../components/StateBlocks";
import { projectsApi } from "../api/api";

const getRating = (project) =>
  Number(
    project.rating ??
      project.average_rating ??
      project.avg_rating ??
      project.real_rating ??
      0,
  );

const getRatingCount = (project) =>
  Number(project.rating_count ?? project.ratings_count ?? 0);

const getDate = (project) =>
  new Date(
    project.created_at ??
      project.createdAt ??
      project.submitted_at ??
      project.id ??
      0,
  ).getTime() || 0;

const sortFeaturedProjects = (items) =>
  [...items].sort(
    (a, b) =>
      getRating(b) - getRating(a) ||
      getRatingCount(b) - getRatingCount(a) ||
      getDate(b) - getDate(a),
  );

export default function Home() {
  const navigate = useNavigate();

  const [projects, setProjects] = useState([]);
  const [stats, setStats] = useState({
    projects: 0,
    developers: 0,
    teams: 0,
    ratings: 0,
  });
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    let cancelled = false;

    setStatus("loading");

    projectsApi
      .homepage()
      .then((data) => {
        if (cancelled) return;

        const allProjects = Array.isArray(data.projects) ? data.projects : [];

        const sortedProjects = sortFeaturedProjects(allProjects);

        setProjects(sortedProjects.slice(0, 5));

        setStats(
          data.stats || {
            projects: 0,
            developers: 0,
            teams: 0,
            ratings: 0,
          },
        );

        setStatus("ready");
      })
      .catch((err) => {
        if (cancelled) return;

        console.error("Homepage API Error:", err);
        setStatus("error");
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const stat = (n) => (status === "ready" ? n : "–");

  return (
    <>
      {/* Hero */}
      <section className="sg-hero">
        <div className="container position-relative">
          <div className="row align-items-center">
            <div className="col-lg-6">
              <h1>
                Discover. Explore.
                <br />
                Celebrate <span className="sg-hero-accent">Innovation.</span>
              </h1>

              <p className="lead mt-3 mb-4">
                Hackathon Showcase Gallery is the official platform for
                hackathon teams to showcase their ideas, inspire others, and
                build the future.
              </p>

              <div className="d-flex flex-wrap gap-3">
                <Link to="/gallery" className="sg-btn-primary">
                  Explore Projects
                </Link>

                <Link to="/submit" className="sg-btn-outline-light">
                  Submit Your Project
                </Link>
              </div>
            </div>

            <div className="col-lg-6 mt-5 mt-lg-0 d-none d-lg-block">
              <HeroIllustration />
            </div>
          </div>
        </div>
      </section>

      {/* Featured Projects and Statistics */}
      <div className="sg-section-alt py-5">
        <div className="container">
          {/* Featured Projects */}
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h2 className="sg-section-title">Featured Projects</h2>

            <Link
              to="/gallery"
              className="fw-semibold"
              style={{ color: "var(--sg-accent)" }}
            >
              View all projects <i className="bi bi-arrow-right"></i>
            </Link>
          </div>

          {status === "loading" && <LoadingGrid count={5} />}

          {status === "error" && (
            <ErrorState message="Couldn't load projects." />
          )}

          {status === "ready" && projects.length === 0 && (
            <EmptyState
              title="No projects yet"
              message="Be the first to share what you built."
              actionLabel="Submit your project"
              onAction={() => navigate("/submit")}
            />
          )}

          {status === "ready" && projects.length > 0 && (
            <div className="row g-4">
              {projects.map((project) => (
                <div
                  className="col-12 col-sm-6 col-lg-4 col-xl"
                  key={project.id}
                >
                  <ProjectCard project={project} />
                </div>
              ))}
            </div>
          )}

          {/* Statistics */}
          <div className="row g-3 mt-5">
            <div className="col-6 col-md-3">
              <div className="sg-stat-card">
                <div
                  className="sg-stat-icon"
                  style={{
                    background: "#ede8ff",
                    color: "var(--sg-accent)",
                  }}
                >
                  <i className="bi bi-folder-fill"></i>
                </div>
                <h3 className="mb-0">{stat(stats.projects)}</h3>
                <span className="text-muted">Projects</span>
              </div>
            </div>

            <div className="col-6 col-md-3">
              <div className="sg-stat-card">
                <div
                  className="sg-stat-icon"
                  style={{ background: "#dcfce7", color: "#16a34a" }}
                >
                  <i className="bi bi-people-fill"></i>
                </div>
                <h3 className="mb-0">{stat(stats.developers)}</h3>
                <span className="text-muted">Developers</span>
              </div>
            </div>

            <div className="col-6 col-md-3">
              <div className="sg-stat-card">
                <div
                  className="sg-stat-icon"
                  style={{ background: "#dbeafe", color: "#2563eb" }}
                >
                  <i className="bi bi-star-fill"></i>
                </div>
                <h3 className="mb-0">{stat(stats.teams)}</h3>
                <span className="text-muted">Teams</span>
              </div>
            </div>

            <div className="col-6 col-md-3">
              <div className="sg-stat-card">
                <div
                  className="sg-stat-icon"
                  style={{ background: "#fee2e2", color: "#dc2626" }}
                >
                  <i className="bi bi-trophy-fill"></i>
                </div>
                <h3 className="mb-0">{stat(stats.ratings)}</h3>
                <span className="text-muted">Ratings</span>
              </div>
            </div>
          </div>

          {/* CTA */}
          <div className="sg-cta-panel mt-4">
            <h4>Have an amazing project?</h4>
            <p className="text-muted mb-3">
              Share your innovation with the world.
            </p>
            <Link to="/submit" className="sg-btn-primary">
              Submit Your Project
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
