import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import SocialButtons from "../components/SocialButtons";
const API_BASE = import.meta.env.VITE_API_BASE_URL || "/api";

export default function Register() {
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault(); setLoading(true); setError(""); setNotice("");
    if (password !== confirmPassword) { setError("Passwords do not match."); setLoading(false); return; }
    try {
      const res = await fetch(`${API_BASE}/auth/register`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ displayName, email, password, confirmPassword }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || data.message || "Registration failed");
      setNotice(data.message || "Account created. Please check your email to verify your address.");
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };

  const passwordField = (label, value, setter, visible, toggle, autoComplete) => (
    <div className="mb-3"><label className="form-label">{label}</label><div className="input-group"><input type={visible ? "text" : "password"} className="form-control" value={value} onChange={e => setter(e.target.value)} minLength={8} required autoComplete={autoComplete} /><button type="button" className="btn btn-outline-secondary" onClick={toggle} aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}><i className={`bi ${visible ? "bi-eye-slash" : "bi-eye"}`} /></button></div></div>
  );

  return <div className="container my-5" style={{ maxWidth: 460 }}><div className="sg-form-card p-4 border rounded shadow-sm"><h2 className="mb-3">Create Account</h2>
    {error && <div className="alert alert-danger" role="alert">{error}</div>}
    {notice ? <div className="alert alert-success" role="status">{notice}<div className="mt-2"><Link to="/login">Go to login</Link></div></div> : <form onSubmit={handleRegister}>
      <div className="mb-3"><label className="form-label">Display name</label><input type="text" className="form-control" value={displayName} onChange={e => setDisplayName(e.target.value)} maxLength={100} required autoComplete="nickname" /></div>
      <div className="mb-3"><label className="form-label">Email</label><input type="email" className="form-control" value={email} onChange={e => setEmail(e.target.value)} required autoComplete="email" /></div>
      {passwordField("Password", password, setPassword, showPassword, () => setShowPassword(v => !v), "new-password")}
      {passwordField("Confirm password", confirmPassword, setConfirmPassword, showConfirm, () => setShowConfirm(v => !v), "new-password")}
      <button type="submit" className="sg-btn-primary w-100" disabled={loading}>{loading ? "Creating Account…" : "Register"}</button>
    </form>}
    <SocialButtons next="/" />
    <p className="text-muted mt-3 mb-0 text-center">Already have an account? <Link to="/login">Log in here</Link></p>
  </div></div>;
}
