import { useEffect, useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../api.js';
import Layout from './Layout.jsx';

export default function ProtectedRoute({ role }) {
  const { user } = useAuth();
  if (!user || user.role !== role) return <Navigate to={`/login/${role.toLowerCase()}`} replace />;
  return <Layout>{role === 'RESTAURANT' || role === 'DELIVERY' ? <Approved /> : <Outlet />}</Layout>;
}

// Partners see a waiting screen until the admin approves them
function Approved() {
  const [me, setMe] = useState(null);
  useEffect(() => {
    const check = () => api('/auth/me').then(setMe).catch(() => {});
    check();
    const timer = setInterval(check, 4000);
    return () => clearInterval(timer);
  }, []);

  if (!me) return <p>Loading...</p>;
  if (me.approval_status === 'APPROVED') return <Outlet />;
  const rejected = me.approval_status === 'REJECTED';
  return (
    <div className="card mx-auto max-w-md text-center">
      <p className="text-4xl">{rejected ? '❌' : '⏳'}</p>
      <h1 className="text-xl font-extrabold">{rejected ? 'Application rejected' : 'Waiting for admin approval'}</h1>
      <p className="text-sm text-stone-500">{rejected ? me.reject_reason : 'Your licence details are being checked. This page updates by itself.'}</p>
    </div>
  );
}
