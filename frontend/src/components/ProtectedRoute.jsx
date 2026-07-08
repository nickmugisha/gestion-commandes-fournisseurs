import React from 'react';
import { Navigate } from 'react-router-dom';

function ProtectedRoute({ children, allowedRoles }) {
  const token = localStorage.getItem('agc_token');
  const raw = localStorage.getItem('agc_user');
  if (!token || !raw) return <Navigate to="/login" replace />;
  let user;
  try { user = JSON.parse(raw); } catch { localStorage.removeItem('agc_token'); localStorage.removeItem('agc_user'); return <Navigate to="/login" replace />; }
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={user.role === 'responsable_logistique' ? '/rl/dashboard' : '/dashboard'} replace />;
  }
  return children;
}

export default ProtectedRoute;
