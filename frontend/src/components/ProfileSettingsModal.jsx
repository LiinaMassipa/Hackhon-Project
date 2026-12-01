import { useEffect, useState } from "react";
import { authApi } from "../api/api";
import { getAssetUrl } from "../api/assets";

export default function ProfileSettingsModal({ open, onClose, onSaved }) {
  const user = JSON.parse(sessionStorage.getItem("user") || "{}");
  const [fullName, setFullName] = useState(user.fullName || user.name || "");
  const [displayName, setDisplayName] = useState(user.displayName || user.display_name || user.name || "");
  const [bio, setBio] = useState(user.bio || "");
  const [github, setGithub] = useState(user.github || "");
  const [website, setWebsite] = useState(user.website || "");
  const [showEmail, setShowEmail] = useState(user.showEmail ?? true);
  const [showProjects, setShowProjects] = useState(user.showProjects ?? true);
  const [avatar, setAvatar] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(user.avatar || "");
  const [removeAvatar, setRemoveAvatar] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (!open) return;
    const current = JSON.parse(sessionStorage.getItem("user") || "{}");
    setFullName(current.fullName || current.name || "");
    setDisplayName(current.displayName || current.display_name || current.name || "");
    setBio(current.bio || ""); setGithub(current.github || ""); setWebsite(current.website || "");
    setShowEmail(current.showEmail ?? true); setShowProjects(current.showProjects ?? true);
    setAvatarPreview(current.avatar || ""); setAvatar(null); setRemoveAvatar(false); setError(""); setSuccess("");
  }, [open]);
  useEffect(() => { if (!open) return; const key = (e) => e.key === "Escape" && onClose(); window.addEventListener("keydown", key); return () => window.removeEventListener("keydown", key); }, [open, onClose]);
  if (!open) return null;

  async function handleSave(e) {
    e.preventDefault(); setSaving(true); setError(""); setSuccess("");
    try {
      const payload = new FormData();
      payload.append("fullName", fullName); payload.append("displayName", displayName);
      payload.append("bio", bio); payload.append("github", github); payload.append("website", website);
      payload.append("showEmail", String(showEmail)); payload.append("showProjects", String(showProjects));
      payload.append("removeAvatar", String(removeAvatar));
      if (avatar) payload.append("avatar", avatar);
      const result = await authApi.updateProfile(payload);
      sessionStorage.setItem("user", JSON.stringify(result.user));
      window.dispatchEvent(new Event("auth-change"));
      onSaved?.(result.user); setSuccess("Your profile has been updated.");
      setTimeout(onClose, 700);
    } catch (err) { setError(err.message || "Could not save profile settings."); }
    finally { setSaving(false); }
  }
  const photo = avatarPreview ? (avatarPreview.startsWith("blob:") ? avatarPreview : getAssetUrl(avatarPreview)) : "";
  return <div onClick={(e) => e.target === e.currentTarget && onClose()} style={{ position: "fixed", inset: 0, zIndex: 1050, background: "rgba(15,14,26,.5)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
    <div className="bg-white rounded-4 shadow p-4" role="dialog" aria-modal="true" style={{ width: "100%", maxWidth: 560, maxHeight: "90vh", overflowY: "auto" }}>
      <div className="d-flex justify-content-between align-items-center mb-3"><h4 className="mb-0">Profile Settings</h4><button className="btn-close" onClick={onClose} aria-label="Close" /></div>
      <form onSubmit={handleSave}>
        <div className="d-flex align-items-center gap-3 mb-4"><div>{photo ? <img src={photo} alt="Profile preview" className="rounded-circle" style={{ width: 76, height: 76, objectFit: "cover" }} /> : <div className="rounded-circle bg-light d-flex align-items-center justify-content-center" style={{ width: 76, height: 76, fontSize: 30 }}>👤</div>}</div><div><label className="btn btn-outline-primary btn-sm mb-1">{avatarPreview ? "Change photo" : "Upload photo"}<input type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={(e) => { const file = e.target.files?.[0]; if (file) { setAvatar(file); setAvatarPreview(URL.createObjectURL(file)); setRemoveAvatar(false); } }} /></label>{avatarPreview && <button type="button" className="btn btn-link btn-sm d-block text-danger p-0" onClick={() => { setAvatar(null); setAvatarPreview(""); setRemoveAvatar(true); }}>Remove photo</button>}</div></div>
        <div className="mb-3"><label className="form-label">Full Name</label><input className="form-control" value={fullName} onChange={(e) => setFullName(e.target.value)} required /></div>
        <div className="mb-3"><label className="form-label">Display Name</label><input className="form-control" value={displayName} onChange={(e) => setDisplayName(e.target.value)} required /><div className="form-text">This is the name shown publicly on your profile and beside your projects.</div></div>
        <div className="mb-3"><label className="form-label">Bio</label><textarea className="form-control" rows="3" maxLength="300" value={bio} onChange={(e) => setBio(e.target.value)} /></div>
        <div className="mb-3"><label className="form-label">GitHub URL</label><input type="url" className="form-control" value={github} onChange={(e) => setGithub(e.target.value)} placeholder="https://github.com/username" /></div>
        <div className="mb-3"><label className="form-label">Website / Portfolio</label><input type="url" className="form-control" value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="https://example.com" /></div>
        <div className="border rounded p-3 mb-3"><strong className="d-block mb-2">Privacy</strong><div className="form-check form-switch"><input className="form-check-input" type="checkbox" checked={showEmail} onChange={(e) => setShowEmail(e.target.checked)} id="show-email" /><label className="form-check-label" htmlFor="show-email">Show email on my public profile</label></div><div className="form-check form-switch mt-2"><input className="form-check-input" type="checkbox" checked={showProjects} onChange={(e) => setShowProjects(e.target.checked)} id="show-projects" /><label className="form-check-label" htmlFor="show-projects">Show my projects publicly</label></div></div>
        {error && <div className="alert alert-danger py-2">{error}</div>}{success && <div className="alert alert-success py-2">{success}</div>}
        <div className="d-flex justify-content-end gap-2"><button type="button" className="btn btn-light" onClick={onClose} disabled={saving}>Cancel</button><button className="sg-btn-primary" disabled={saving}>{saving ? "Saving…" : "Save Settings"}</button></div>
      </form>
    </div>
  </div>;
}
