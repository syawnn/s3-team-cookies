// Shared group setup — 2410376
import { Navigate, Outlet } from 'react-router'
import { useAuth } from '../hooks/useAuth.js'

function RoleRoute({ role: requiredRole }) {
  const { user, role, loading, roleError } = useAuth()

  if (loading) {
    return <p className="muted">Loading your account...</p>
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (roleError) {
    return <p role="alert">{roleError}</p>
  }

  if (role !== requiredRole) {
    return (
      <section>
        <h2>Access denied</h2>
        <p>Your account cannot access this page.</p>
      </section>
    )
  }

  return <Outlet />
}

export default RoleRoute