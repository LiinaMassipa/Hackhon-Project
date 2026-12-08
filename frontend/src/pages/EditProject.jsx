import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { projectsApi } from "../api/api";
import { getAssetUrl } from "../api/assets";
import { ErrorState } from "../components/StateBlocks";
import { clearSession, isAuthError } from "../utils/session";

const CATEGORIES = ["Sustainability", "Education", "Health", "Finance", "Lifestyle", "General"];

function techToText(raw) {
  if (Array.isArray(raw)) return raw.join(", ");
  if (typeof raw === "string" && raw.trim()) {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.join(", ") : raw;
    } catch {
      return raw;
    }
  }
  return "";
}

function currentUserId() {
  try {
    return Number(JSON.parse(sessionStorage.getItem("user") || "{}").id) || null;
  } catch {
    return null;
  }
}

// Lets the owner of a project change its details and (optionally) its image.
export default function EditProject() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState("loading"); // loading | ready | notfound | forbidden | error | saved
  const [project, setProject] = useState(null);
  const [form, setForm] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [errors, setErrors] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setStatus("loading");

    projectsApi
      .get(id)
      .then((data) => {
        if (cancelled) return;
        const p = data?.project || data;
        const me = currentUserId();
        if (!me || Number(p.user_id) !== me) {
          setStatus("forbidden");
          return;
        }
        setProject(p);
        setForm({
          name: p.title || "",
          tagline: p.tagline || "",
          description: p.description || "",
          team: p.team_name || "",
          category: p.category || "General",
          techInput: techToText(p.tech ?? p.techInput),
          github: p.github_url || "",
          demo: p.demo_url || "",
        });
        setStatus("ready");
      })
      .catch((err) => {
        if (cancelled) return;
        if (isAuthError(err)) {
          clearSession();
          navigate("/login", { replace: true, state: { from: { pathname: `/projects/${id}/edit` } } });
          return;
        }
        setStatus(err.status === 404 ? "notfound" : "error");
      });

    return () => {
      cancelled = true;
    };
  }, [id, navigate]);

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function validate() {
    const errs = [];
    if (!form.name.trim()) errs.push("Project name is required.");
    if (!form.tagline.trim()) errs.push("A short tagline is required.");
    if (!form.description.trim()) errs.push("A description is required.");
    if (!form.team.trim()) errs.push("Team name is required.");
    if (!imageFile && !project?.image) errs.push("A project image is required.");
    if (form.github && !/^https?:\/\/.+/i.test(form.github.trim())) {
      errs.push("GitHub link must start with http:// or https://");
    }
    if (form.demo && !/^https?:\/\/.+/i.test(form.demo.trim())) {
      errs.push("Demo link must start with http:// or https://");
    }
    return errs;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const problems = validate();
    if (problems.length) {
      setErrors(problems);
      return;
    }

    setErrors([]);
    setSaving(true);

    const formData = new FormData();
    formData.append("title", form.name.trim());
    formData.append("tagline", form.tagline.trim());
    formData.append("description", form.description.trim());
    formData.append("teamName", form.team.trim());
    formData.append("category", form.category);
    formData.append("githubUrl", form.github.trim());
    formData.append("demoUrl", form.demo.trim());
    formData.append(
      "tech",
      JSON.stringify(form.techInput.split(",").map((t) => t.trim()).filter(Boolean))
    );
    // Only send an image when a new one was chosen; otherwise the current one is kept
    if (imageFile) formData.append("image", imageFile);

    try {
      await projectsApi.update(id, formData);
      setStatus("saved");
      setTimeout(() => navigate(`/projects/${id}`), 1000);
    } catch (err) {
      if (isAuthError(err) && err.message === "Invalid or expired token.") {
        clearSession();
        navigate("/login", { replace: true, state: { from: { pathname: `/projects/${id}/edit` } } });
        return;
      }
      setErrors(err.details || [err.message || "Something went wrong. Please try again."]);
    } finally {
      setSaving(false);
    }
  }

  if (status === "loading") {
    return (
      <div className="container my-5">
        <div className="sg-skeleton" style={{ height: 340 }}></div>
      </div>
    );
  }

  if (status === "notfound" || status === "error") {
    return (
      <div className="container my-5">
        <ErrorState message={status === "notfound" ? "We couldn't find that project." : "Couldn't load this project."} />
        <div className="text-center mt-3">
          <Link to="/profile/projects" className="sg-btn-primary">
            Back to My Projects
          </Link>
        </div>
      </div>
    );
  }

  if (status === "forbidden") {
    return (
      <div className="container my-5 text-center">
        <div className="sg-form-card mx-auto" style={{ maxWidth: 480 }}>
          <i className="bi bi-lock" style={{ fontSize: "2.5rem" }}></i>
          <h4 className="mt-3">You can only edit your own projects</h4>
          <p className="text-muted">This project belongs to someone else.</p>
          <Link to={`/projects/${id}`} className="sg-btn-primary">
            View project
          </Link>
        </div>
      </div>
    );
  }

  if (status === "saved") {
    return (
      <div className="container my-5 text-center">
        <div className="sg-form-card mx-auto" style={{ maxWidth: 480 }}>
          <i className="bi bi-check-circle-fill" style={{ fontSize: "2.5rem", color: "#16a34a" }}></i>
          <h4 className="mt-3">Changes saved!</h4>
          <p className="text-muted">Taking you back to your project...</p>
        </div>
      </div>
    );
  }

  // Keep a category that isn't in the standard list (e.g. older projects) selectable
  const categories = CATEGORIES.includes(form.category) ? CATEGORIES : [form.category, ...CATEGORIES];
  const shownImage = previewUrl || getAssetUrl(project.image);

  return (
    <section className="container my-5">
      <div className="row justify-content-center">
        <div className="col-lg-8">
          <Link to={`/projects/${id}`} className="text-muted small d-inline-block mb-3">
            <i className="bi bi-arrow-left me-1"></i> Back to project
          </Link>
          <h1 className="sg-section-title mb-1">✏️ Edit Project</h1>
          <p className="text-muted mb-4">Update the details below and save your changes.</p>

          {errors.length > 0 && (
            <div className="alert alert-danger" role="alert">
              <strong>Please fix the following:</strong>
              <ul className="mb-0 mt-1">
                {errors.map((err, i) => (
                  <li key={i}>{err}</li>
                ))}
              </ul>
            </div>
          )}

          <form className="sg-form-card" onSubmit={handleSubmit} noValidate>
            <div className="mb-3">
              <label htmlFor="name" className="form-label">
                Project name *
              </label>
              <input
                id="name"
                className="form-control"
                maxLength={80}
                value={form.name}
                onChange={(e) => update("name", e.target.value)}
              />
            </div>

            <div className="mb-3">
              <label htmlFor="image" className="form-label">
                Project image
              </label>
              {shownImage && (
                <div className="sg-image-preview mb-2">
                  <img src={shownImage} alt="Project" />
                  {previewUrl && (
                    <button
                      type="button"
                      className="sg-image-preview-remove"
                      onClick={() => {
                        setImageFile(null);
                        setPreviewUrl(null);
                      }}
                      aria-label="Keep the current image instead"
                    >
                      ✕
                    </button>
                  )}
                </div>
              )}
              <input
                id="image"
                type="file"
                className="form-control"
                accept="image/png, image/jpeg, image/jpg, image/webp"
                onChange={(e) => {
                  const f = e.target.files[0];
                  setImageFile(f || null);
                  setPreviewUrl(f ? URL.createObjectURL(f) : null);
                }}
              />
              <div className="form-text">Leave empty to keep the current image.</div>
            </div>

            <div className="mb-3">
              <label htmlFor="tagline" className="form-label">
                Tagline *
              </label>
              <input
                id="tagline"
                className="form-control"
                maxLength={140}
                value={form.tagline}
                onChange={(e) => update("tagline", e.target.value)}
              />
            </div>

            <div className="mb-3">
              <label htmlFor="description" className="form-label">
                Description *
              </label>
              <textarea
                id="description"
                className="form-control"
                rows={4}
                value={form.description}
                onChange={(e) => update("description", e.target.value)}
              />
            </div>

            <div className="row">
              <div className="col-md-6 mb-3">
                <label htmlFor="team" className="form-label">
                  Team name *
                </label>
                <input
                  id="team"
                  className="form-control"
                  value={form.team}
                  onChange={(e) => update("team", e.target.value)}
                />
              </div>
              <div className="col-md-6 mb-3">
                <label htmlFor="category" className="form-label">
                  Category
                </label>
                <select
                  id="category"
                  className="form-select"
                  value={form.category}
                  onChange={(e) => update("category", e.target.value)}
                >
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mb-3">
              <label htmlFor="tech" className="form-label">
                Tech stack (comma-separated)
              </label>
              <input
                id="tech"
                className="form-control"
                value={form.techInput}
                onChange={(e) => update("techInput", e.target.value)}
                placeholder="React, Node.js, MySQL"
              />
            </div>

            <div className="row">
              <div className="col-md-6 mb-3">
                <label htmlFor="github" className="form-label">
                  GitHub link
                </label>
                <input
                  id="github"
                  className="form-control"
                  value={form.github}
                  onChange={(e) => update("github", e.target.value)}
                  placeholder="https://github.com/your-team/project"
                />
              </div>
              <div className="col-md-6 mb-3">
                <label htmlFor="demo" className="form-label">
                  Live demo link
                </label>
                <input
                  id="demo"
                  className="form-control"
                  value={form.demo}
                  onChange={(e) => update("demo", e.target.value)}
                  placeholder="https://your-demo.app"
                />
              </div>
            </div>

            <div className="d-flex gap-2 mt-2">
              <button type="submit" className="sg-btn-primary flex-grow-1" disabled={saving}>
                {saving ? "Saving..." : "Save changes"}
              </button>
              <Link to={`/projects/${id}`} className="btn btn-outline-secondary">
                Cancel
              </Link>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
