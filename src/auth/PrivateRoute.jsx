import { Navigate } from "react-router-dom";
import { useAuth } from "./AuthContext";

export default function PrivateRoute({ children, allowedRoles }) {
  const { isAuthenticated, getPrimaryRole } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  const role = getPrimaryRole();

  if (!allowedRoles.includes(role)) {
    return <Navigate to="/login" />;
  }

  return children;
}