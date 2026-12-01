import { Navigate, Outlet } from 'react-router';
import { useAuth } from '../hooks/useAuth';

interface PrivateRouteProps {
  requiredRole?: 'USER' | 'ADMIN';
}

export function PrivateRoute({ requiredRole }: PrivateRouteProps) {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (!requiredRole && user?.role === 'ADMIN') {
    return <Navigate to="/admin/products" replace />;
  }

  if (requiredRole && user?.role !== requiredRole) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
