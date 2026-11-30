import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ProjectCard from "../components/ProjectCard";
import { projectsApi } from "../api/api";

export default function MyProjects() {
  const [projects, setProjects] = useState([]); const [loading, setLoading] = useState(true); const [error, setError] = useState("");
  async function load() { setLoading(true); setError(""); try { const data = await projectsApi.mine(); setProjects(data.projects || []); } catch (e) { setError(e.message || "Could not load your projects."); } finally { setLoading(false); } }
  useEffect(() => { load(); }, []);
  return <section className="container my-5"><div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4"><div><Link to="/profile" className="text-muted small">← Back to profile</Link><h1 className="sg-section-title mt-2">My Projects</h1><p className="text-muted mb-0">Projects submitted using your account.</p></div><Link to="/submit" className="sg-btn-primary">+ Submit Project</Link></div>
    {loading && <p className="text-muted">Loading your projects…</p>}{error && <div className="alert alert-danger">{error} <button className="btn btn-sm btn-link" onClick={load}>Try again</button></div>}
    {!loading && !error && projects.length === 0 && <div className="text-center border rounded-4 p-5"><div style={{ fontSize: 42 }}>🗂️</div><h4 className="mt-3">You haven't submitted any projects yet</h4><p className="text-muted">Your submissions will appear here so you can revisit them.</p><Link to="/submit" className="sg-btn-primary">Submit your first project</Link></div>}
    {!loading && projects.length > 0 && <><p className="text-muted small">{projects.length} project{projects.length === 1 ? "" : "s"}</p><div className="row g-4">{projects.map((project) => <div className="col-12 col-sm-6 col-lg-4" key={project.id}><ProjectCard project={project} /></div>)}</div></>}
  </section>;
}
