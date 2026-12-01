import { NavLink, Link, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";

export default function Navbar() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(
<<<<<<< HEAD
    !!localStorage.getItem("token")
=======
    !!sessionStorage.getItem("token")
>>>>>>> 3d42156868fe9becd21f4348e4f5515f4d6b8990
  );

  useEffect(() => {
    const syncAuth = () => {
<<<<<<< HEAD
      const token = localStorage.getItem("token");
      setIsAuthenticated(!!token);

      const userData = localStorage.getItem("user");
=======
      const token = sessionStorage.getItem("token");
      setIsAuthenticated(!!token);

      const userData = sessionStorage.getItem("user");
>>>>>>> 3d42156868fe9becd21f4348e4f5515f4d6b8990
      if (userData) {
        try {
          setUser(JSON.parse(userData));
        } catch (e) {
          console.error("Error parsing user data:", e);
          setUser(null);
        }
      } else {
        setUser(null);
      }
    };

    syncAuth();
    window.addEventListener("auth-change", syncAuth);
    window.addEventListener("storage", syncAuth);

    return () => {
      window.removeEventListener("auth-change", syncAuth);
      window.removeEventListener("storage", syncAuth);
    };
  }, []);

  const navItem = (to, label) => (
    <NavLink
      to={to}
      end={to === "/"}
      className={({ isActive }) => `nav-link px-2 ${isActive ? "active" : ""}`}
    >
      {label}
    </NavLink>
  );

  const handleLogout = () => {
<<<<<<< HEAD
    localStorage.removeItem("token");
    localStorage.removeItem("user");
=======
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
>>>>>>> 3d42156868fe9becd21f4348e4f5515f4d6b8990
    window.dispatchEvent(new Event("auth-change"));
    navigate("/");
  };

  return (
    <nav className="navbar navbar-expand-lg sg-navbar sticky-top">
      <div className="container">
        <Link className="navbar-brand d-flex align-items-center gap-2" to="/">
          <span aria-hidden="true">🚀</span>
          ShowCase <span className="brand-accent">Gallery</span>
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#sgNavContent"
          aria-controls="sgNavContent"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="sgNavContent">
          <ul className="navbar-nav mx-auto mb-2 mb-lg-0">
            <li className="nav-item">{navItem("/", "Home")}</li>
            <li className="nav-item">{navItem("/gallery", "Projects")}</li>
            <li className="nav-item">{navItem("/leaderboard", "Rankings")}</li>
          </ul>

          <div className="d-flex gap-2 align-items-center">
            {isAuthenticated ? (
              <>
                <Link to="/profile" className="navbar-text text-decoration-none">
<<<<<<< HEAD
                  👤 {user?.name || "User"}
=======
                  👤 {user?.displayName || user?.display_name || user?.name || "User"}
>>>>>>> 3d42156868fe9becd21f4348e4f5515f4d6b8990
                </Link>
                <Link to="/submit" className="sg-btn-primary">
                  Submit Project
                </Link>
                <button onClick={handleLogout} className="sg-btn-outline-danger">
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="sg-btn-outline-primary">
                  Login
                </Link>
                <Link to="/register" className="sg-btn-primary">
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}