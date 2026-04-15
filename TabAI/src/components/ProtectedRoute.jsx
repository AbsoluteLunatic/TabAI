import { Navigate, Outlet } from "react-router-dom"
import { isAuthenticated, getCurrentUser } from "../api/auth"

const ProtectedRoute = ({ requireAdmin = false }) => {
  const authenticated = isAuthenticated()
  const user = getCurrentUser()

  if (!authenticated) {
    return <Navigate to="/login" replace />
  }

  if (requireAdmin && user?.role !== "admin") {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}

export default ProtectedRoute
