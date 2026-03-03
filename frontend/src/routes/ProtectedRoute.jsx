import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ children, allowedRoles }) {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  
  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    // Redirect to correct dashboard based on role instead of login
    const redirectPath = user.role === "petugas" ? "/dashboard/petugas" : "/dashboard/admin";
    return <Navigate to={redirectPath} replace />;
  }
  
  return children;
}
