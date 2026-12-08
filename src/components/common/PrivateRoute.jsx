import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function PrivateRoute({ children, allowedRoles = [] }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  if (allowedRoles.length && !user.roles.some(r => allowedRoles.includes(r))) return <Navigate to="/unauthorized" />;
  return children;
}