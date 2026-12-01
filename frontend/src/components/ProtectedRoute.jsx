import { Navigate, useLocation } from "react-router-dom";

export default function ProtectedRoute({ children }) {
<<<<<<< HEAD
  const token = localStorage.getItem("token");
=======
  const token = sessionStorage.getItem("token");
>>>>>>> 3d42156868fe9becd21f4348e4f5515f4d6b8990
  const location = useLocation();

  if (!token) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}