import { useState } from "react";
import { Link } from "react-router-dom";
import ProfileSettingsModal from "../components/ProfileSettingsModal";
export default function EditProfile() { const [open, setOpen] = useState(true); return <div className="container py-5"><Link to="/profile" className="text-muted">← Back to profile</Link><h2 className="mt-3">Edit Profile</h2><p className="text-muted">Update your name, display name, photo and public profile details.</p><ProfileSettingsModal open={open} onClose={() => setOpen(false)} /><button className="btn btn-outline-primary" onClick={() => setOpen(true)}>Open profile editor</button></div>; }

