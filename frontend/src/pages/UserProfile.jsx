import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import Avatar from "../components/Avatar";
import ProjectCard from "../components/ProjectCard";
import { LoadingGrid, ErrorState } from "../components/StateBlocks";
import { usersApi } from "../api/api";
import { clearSession, isAuthError } from "../utils/session";

// Another member's public profile and the projects they have uploaded.
export default function UserProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [data, setData] = useState(null);
  const [status, setStatus] = useState("loading"); // loading | ready | notfound | error
  const [errorMessage, setErrorMessage] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setStatus("loading");
    setData(null);

    usersApi
      .get(id)
      .then((result) => {
        if (cancelled) return;
        setData(result);
        setStatus("ready");
      })
      .catch((err) => {
        if (cancelled) return;
        if (isAuthError(err)) {
          clearSession();
          navigate("/login", { replace: true, state: { from: location } });
          return;
        }
        if (err.status === 404) {
          setStatus("notfound");
          return;
        }
        setErrorMessage(err.message || "Couldn't load this profile.");
        setStatus("error");
      });

    return () => {
      cancelled = true;
    };
  }, [id, attempt, navigate, location]);

  const user = data?.user;
  const projects = data?.projects || [];

  return (
    <section className="container my-5" style={{ maxWidth: 1000 }}>
      <Link to="/people" className="text-muted small">
        ← Back to search
      </Link>

      {status === "loading" && (
        <div className="mt-4">
          <LoadingGrid count={3} />
        </div>
      )}

      {status === "error" && (
        <div className="mt-4">
          <ErrorState message={errorMessage} onRetry={() => setAttempt((n) => n + 1)} />
        </div>
      )}

      {status === "notfound" && (
        <div className="sg-state mt-4">
          <i className="bi bi-person-x" style={{ fontSize: "2.5rem" }}></i>
          <h4 className="mt-3">We couldn't find that person</h4>
          <p>The profile may not exist anymore.</p>
          <Link to="/people" className="sg-btn-primary">
            Search people
          </Link>
        </div>
      )}

      {status === "ready" && user && (
        <>
          {/* Header */}
          <div className="text-center my-4">
            <div className="mb-3">
              <Avatar avatar={user.avatar} name={user.displayName} size={110} />
            </div>
            <h2 className="mb-1">
              {user.displayName}
              {user.isSelf && <span className="badge bg-secondary ms-2 fs-6">You</span>}
            </h2>
            {user.bio && (
              <p className="text-muted mx-auto" style={{ maxWidth: 560 }}>
                {user.bio}
              </p>
            )}

            <div className="d-flex flex-wrap justify-content-center gap-3 small">
              {user.github && (
                <a href={user.github} target="_blank" rel="noopener noreferrer">
                  <i className="bi bi-github me-1"></i>GitHub
                </a>
              )}
              {user.website && (
                <a href={user.website} target="_blank" rel="noopener noreferrer">
                  <i className="bi bi-globe me-1"></i>Website
                </a>
              )}
              {user.email && (
                <a href={`mailto:${user.email}`}>
                  <i className="bi bi-envelope me-1"></i>
                  {user.email}
                </a>
              )}
            </div>

            {user.isSelf && (
              <p className="small text-muted mt-3 mb-0">
                This is how other members see you. <Link to="/profile">Edit your profile</Link>
              </p>
            )}
          </div>

          {/* Projects */}
          <hr className="sg-divider" />
          <h3 className="sg-section-title mb-3">
            Projects {!data.projectsHidden && <span className="text-muted fs-6">({projects.length})</span>}
          </h3>

          {data.projectsHidden && (
            <div className="sg-state">
              <i className="bi bi-lock" style={{ fontSize: "2.5rem" }}></i>
              <h4 className="mt-3">{user.displayName} keeps their projects private</h4>
              <p>Only they can see the projects they have uploaded.</p>
            </div>
          )}

          {!data.projectsHidden && projects.length === 0 && (
            <div className="sg-state">
              <i className="bi bi-folder2-open" style={{ fontSize: "2.5rem" }}></i>
              <h4 className="mt-3">
                {user.isSelf ? "You haven't" : `${user.displayName} hasn't`} uploaded any projects yet
              </h4>
              {user.isSelf && (
                <Link to="/submit" className="sg-btn-primary">
                  Submit a project
                </Link>
              )}
            </div>
          )}

          {!data.projectsHidden && projects.length > 0 && (
            <div className="row g-4">
              {projects.map((p) => (
                <div className="col-12 col-sm-6 col-lg-4" key={p.id}>
                  <ProjectCard project={p} />
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
}
