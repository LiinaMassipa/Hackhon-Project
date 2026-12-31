import { useEffect, useState } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
const API_BASE = import.meta.env.VITE_API_BASE_URL || "/api";

export default function VerifyEmail() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState("loading");
  const [message, setMessage] = useState("Verifying your request…");
  useEffect(() => {
    const token = params.get("token");
    if (!token) { setStatus("error"); setMessage("This verification link is missing its token."); return; }
    let active = true;
    fetch(`${API_BASE}/auth/verify-email`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token }) })
      .then(async response => { const data = await response.json(); if (!response.ok) throw new Error(data.error || "Verification failed."); return data; })
      .then(data => { if (!active) return; setStatus("success"); setMessage(data.message || "Verification completed."); if (data.token && data.user) { sessionStorage.setItem("token", data.token); sessionStorage.setItem("user", JSON.stringify(data.user)); window.dispatchEvent(new Event("auth-change")); setTimeout(() => navigate("/", { replace: true }), 1800); } })
      .catch(err => { if (active) { setStatus("error"); setMessage(err.message); } });
    return () => { active = false; };
  }, [params, navigate]);
  return <div className="container my-5" style={{ maxWidth: 520 }}><div className="sg-form-card text-center p-4"><i className={`bi ${status === "success" ? "bi-check-circle-fill text-success" : status === "error" ? "bi-exclamation-circle-fill text-danger" : "bi-envelope-check"}`} style={{ fontSize: "2.5rem" }} /><h2 className="mt-3">{params.get("purpose") === "password" ? "Confirm password change" : "Email verification"}</h2><p>{message}</p>{status !== "loading" && <Link to="/login" className="sg-btn-primary">Go to login</Link>}</div></div>;
}
