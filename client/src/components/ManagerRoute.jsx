// client/src/components/ManagerRoute.jsx
import { Navigate } from "react-router-dom";

export default function ManagerRoute({ children }) {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  // Not logged in
  if (!token) return <Navigate to="/" replace />;

  // Logged in but not a manager
  if (role !== "manager") return <Navigate to="/cashierMenu" replace />;

  // Manager: allow access
  return children;
}