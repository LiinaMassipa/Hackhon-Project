
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ProfileSettingsModal from "../components/ProfileSettingsModal";
import { getAssetUrl } from "../api/assets";

export default function Profile() {
  const [user, setUser] = useState(() => JSON.parse(sessionStorage.getItem("user") || "{}"));
  const [showSettings, setShowSettings] = useState(false);
  useEffect(() => {
    const sync = () => setUser(JSON.parse(sessionStorage.getItem("user") || "{}"));
    window.addEventListener("auth-change", sync);
    window.addEventListener("storage", sync);
    return () => { window.removeEventListener("auth-change", sync); window.removeEventListener("storage", sync); };
  }, []);

  return <>
    <div className="container py-5" style={{ maxWidth: 900 }}>
      <div className="text-center mb-5">
        {user.avatar ? <img src={getAssetUrl(user.avatar)} alt="Profile" className="rounded-circle border mb-3" style={{ width: 120, height: 120, objectFit: "cover" }} onError={(e) => { e.currentTarget.style.display = "none"; }} /> : <div className="rounded-circle bg-light border mx-auto mb-3 d-flex align-items-center justify-content-center" style={{ width: 120, height: 120, fontSize: 50 }}>👤</div>}
        <h2>{user.displayName || user.display_name || user.name || "User"}</h2>
        <p className="text-muted mb-1">{user.showEmail === false ? "Email hidden" : user.email || "No email available"}</p>
        {user.bio && <p className="mx-auto text-muted" style={{ maxWidth: 560 }}>{user.bio}</p>}
        <button className="sg-btn-primary mt-2" onClick={() => setShowSettings(true)}>Edit Profile</button>
      </div>
      <div className="row g-4">
        <div className="col-md-7"><div className="card shadow-sm h-100"><div className="card-body">
          <h4 className="mb-2">📁 My Projects</h4><p className="text-muted">View and manage the projects you have submitted to ShowCase Gallery.</p>
          <Link to="/profile/projects" className="btn btn-outline-primary">View My Projects</Link>
        </div></div></div>
        <div className="col-md-5"><div className="card shadow-sm h-100"><div className="card-body">
          <h4 className="mb-3">⚙️ Settings</h4>
          <div className="list-group"><button className="list-group-item list-group-item-action" onClick={() => setShowSettings(true)}>Profile Settings</button><Link className="list-group-item list-group-item-action" to="/profile/account">Account Settings</Link></div>
        </div></div></div>
      </div>
    </div>
    <ProfileSettingsModal open={showSettings} onClose={() => setShowSettings(false)} onSaved={setUser} />
  </>;
}
