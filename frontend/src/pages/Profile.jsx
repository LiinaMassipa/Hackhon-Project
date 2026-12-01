<<<<<<< HEAD
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import ProfileSettingsModal from "../components/ProfileSettingsModal";

export default function Profile() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));
  const [showSettings, setShowSettings] = useState(false);

  return (
    <>
      <div className="container py-5">

      {/* Profile Header */}
      <div className="text-center mb-5">
        <div
          className="rounded-circle bg-light border mx-auto mb-3 d-flex align-items-center justify-content-center"
          style={{ width: "120px", height: "120px", fontSize: "50px" }}
        >
          👤
        </div>

        <h2>{user?.name || "User"}</h2>

        <p className="text-muted">
          {user?.email || "No email available"}
        </p>

        <button className="sg-btn-primary" onClick={() => navigate("/profile/edit")}>
          Edit Profile
        </button>
      </div>

      {/* My Projects */}
      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <h4 className="mb-3">📁 My Projects</h4>

          <p className="text-muted">
            Projects you have uploaded will appear here.
          </p>

          <button className="btn btn-outline-primary">
            View My Projects
          </button>
        </div>
      </div>

      {/* Settings */}
      <div className="card shadow-sm">
        <div className="card-body">
          <h4 className="mb-3">⚙️ Settings</h4>

          <div className="list-group">
            <button
              className="list-group-item list-group-item-action"
              onClick={() => setShowSettings(true)}
            >
              Profile Settings
            </button>

            <button className="list-group-item list-group-item-action">
              Account Settings
            </button>
          </div>
        </div>
      </div>

    </div>

      {/* Profile Settings Modal */}
      <ProfileSettingsModal
        open={showSettings}
        onClose={() => setShowSettings(false)}
      />
    </>
  );
}
=======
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
>>>>>>> 3d42156868fe9becd21f4348e4f5515f4d6b8990
