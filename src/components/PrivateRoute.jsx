import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function PrivateRoute({ children, allowedRoles, requiredPermission, requiredAnyPermission }) {
  const { loading, hasPermission, hasAnyPermission } = useAuth();
  const token = localStorage.getItem('accessToken');
  const roles = JSON.parse(localStorage.getItem('roles') || '[]');

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#080C14]">
        <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!token) return <Navigate to="/login" replace />;

  if (allowedRoles && !allowedRoles.some(r => roles.includes(r))) {
    return <Navigate to="/login" replace />;
  }

  // If role is SUPER_ADMIN or COMPANY_ADMIN, grant full permission access
  if (roles.includes('SUPER_ADMIN') || roles.includes('COMPANY_ADMIN')) {
    return children;
  }

  // Granular permission checks
  if (requiredPermission && !hasPermission(requiredPermission)) {
    return <Navigate to="/company/dashboard" replace />;
  }

  if (requiredAnyPermission && !hasAnyPermission(requiredAnyPermission)) {
    return <Navigate to="/company/dashboard" replace />;
  }

  return children;
}