import { Navigate } from "react-router-dom";
import { isAuthenticated, getUserRole } from "./auth";
import { ReactNode } from "react";

// ✅ FIX: typing props
type ProtectedRouteProps = {
  children: ReactNode;
  role?: string;
};

export default function ProtectedRoute({ children, role }: ProtectedRouteProps) {
  const isAuth = isAuthenticated();
  const userRole = getUserRole();

  // Belum login
  if (!isAuth) {
    return <Navigate to="/signin" replace />;
  }

  // Role tidak sesuai
  if (role && userRole !== role) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}