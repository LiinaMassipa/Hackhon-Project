import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ProjectCard from "../components/ProjectCard";
import { projectsApi } from "../api/api";

export default function MyProjects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(null);
  async function load() {
    setLoading(true); setError("");
    try { const data = await projectsApi.mine(); setProjects(data.projects || []); }
    catch (e) { setError(e.message || "Could not load your projects."); }
    finally { setLoading(false); }
  }
  async function removeProject(project) {
    if (!window.confirm(`Delete “${project.title}”? This action cannot be undone.`)) return;
    setDeleting(project.id); setError("");
    try { await projectsApi.remove(project.id); setProjects((current) => current.filter((p) => p.id !== project.id)); }
    catch (e) { setError(e.message || "Could not delete this project."); }
    finally { setDeleting(null); }
  }
  useEffect(() => { load(); }, []);
  return <section className="container my-5">
    <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4"><div><Link to="/profile" className="text-muted small">← Back to profile</Link><h1 className="sg-section-title mt-2">My Projects</h1><p className="text-muted mb-0">Projects you submitted and projects shared with you.</p></div><Link to="/submit" className="sg-btn-primary">+ Submit Project</Link></div>
    {loading && <p className="text-muted">Loading your projects…</p>}
    {error && <div className="alert alert-danger">{error} <button className="btn btn-sm btn-link" onClick={load}>Try again</button></div>}
    {!loading && !error && projects.length === 0 && <div className="text-center border rounded-4 p-5"><div style={{ fontSize: 42 }}>🗂️</div><h4 className="mt-3">No projects yet</h4><p className="text-muted">Your submissions and team projects will appear here.</p><Link to="/submit" className="sg-btn-primary">Submit your first project</Link></div>}
    {!loading && projects.length > 0 && <><p className="text-muted small">{projects.length} project{projects.length === 1 ? "" : "s"}</p><div className="row g-4">{projects.map((project) => <div className="col-12 col-sm-6 col-lg-4" key={project.id}><ProjectCard project={project} />{Number(project.is_owner) === 1 ? <div className="mt-2 d-flex gap-2"><Link to={`/projects/${project.id}/edit`} className="btn btn-outline-primary btn-sm"><i className="bi bi-pencil me-1"></i>Edit</Link><button className="btn btn-outline-danger btn-sm" disabled={deleting === project.id} onClick={() => removeProject(project)}>{deleting === project.id ? "Deleting…" : "Delete"}</button></div> : <div className="mt-2"><span className="badge text-bg-info">Shared with you</span></div>}</div>)}</div></>}
  </section>;
}
