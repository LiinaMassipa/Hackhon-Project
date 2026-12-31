import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Avatar from "../components/Avatar";
import { usersApi } from "../api/api";
import { clearSession, isAuthError } from "../utils/session";

const MIN_CHARS = 2;

export default function People() {
  const navigate = useNavigate();
  const location = useLocation();
  const [query, setQuery] = useState("");
  const [users, setUsers] = useState([]);
  const [status, setStatus] = useState("idle"); // idle | loading | ready | error
  const [error, setError] = useState("");

  const term = query.trim();

  // Search as the person types (waits 350 ms after the last keystroke)
  useEffect(() => {
    if (term.length < MIN_CHARS) {
      setUsers([]);
      setStatus("idle");
      return undefined;
    }

    let cancelled = false;
    setStatus("loading");

    const timer = setTimeout(() => {
      usersApi
        .search(term)
        .then((data) => {
          if (cancelled) return;
          setUsers(data?.users || []);
          setStatus("ready");
        })
        .catch((err) => {
          if (cancelled) return;
          if (isAuthError(err)) {
            clearSession();
            navigate("/login", { replace: true, state: { from: location } });
            return;
          }
          setError(err.message || "Couldn't search right now.");
          setStatus("error");
        });
    }, 350);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [term, navigate, location]);

  return (
    <section className="container my-5" style={{ maxWidth: 760 }}>
      <h1 className="sg-section-title">👥 Find People</h1>
      <p className="text-muted">Search for another member by name to see the projects they have uploaded.</p>

      <label htmlFor="peopleSearch" className="visually-hidden">
        Search people by name
      </label>
      <div className="input-group input-group-lg mb-4">
        <span className="input-group-text">
          <i className="bi bi-search"></i>
        </span>
        <input
          id="peopleSearch"
          type="search"
          className="form-control"
          placeholder="Search by name…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          maxLength={50}
          autoFocus
          autoComplete="off"
        />
      </div>

      {status === "idle" && (
        <p className="text-muted">
          {term.length === 0 ? "Start typing a name to search." : `Type at least ${MIN_CHARS} characters.`}
        </p>
      )}

      {status === "loading" && <p className="text-muted">Searching…</p>}

      {status === "error" && <div className="alert alert-danger">{error}</div>}

      {status === "ready" && users.length === 0 && (
        <div className="sg-state">
          <i className="bi bi-person-x" style={{ fontSize: "2.5rem" }}></i>
          <h4 className="mt-3">No one found</h4>
          <p>Nobody matches "{term}". Check the spelling or try a shorter name.</p>
        </div>
      )}

      {status === "ready" && users.length > 0 && (
        <>
          <p className="text-muted small" role="status">
            {users.length} {users.length === 1 ? "person" : "people"} found
          </p>
          <div className="list-group shadow-sm">
            {users.map((u) => (
              <Link
                key={u.id}
                to={`/users/${u.id}`}
                className="list-group-item list-group-item-action d-flex align-items-center gap-3 py-3"
              >
                <Avatar avatar={u.avatar} name={u.displayName} size={48} />
                <div className="flex-grow-1" style={{ minWidth: 0 }}>
                  <div className="fw-semibold">
                    {u.displayName}
                    {u.email && <span className="badge rounded-pill text-bg-light border text-secondary ms-2">{u.email}</span>}
                    {u.isSelf && <span className="badge bg-secondary ms-2">You</span>}
                  </div>
                  {u.bio && <div className="text-muted small text-truncate">{u.bio}</div>}
                </div>
                <span className="text-muted small text-nowrap">
                  {u.projectCount === null
                    ? "Projects private"
                    : `${u.projectCount} project${u.projectCount === 1 ? "" : "s"}`}
                </span>
              </Link>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
