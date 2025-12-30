import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import type { UserRole } from '../auth/types'

export function ProtectedRoute({ roles }: { roles?: UserRole[] }) {
  const { isAuthenticated, hasRole } = useAuth()

  if (!isAuthenticated) return <Navigate to="/login" replace />
  if (roles && roles.length > 0 && !hasRole(roles)) return <Navigate to="/" replace />

  return <Outlet />
}
