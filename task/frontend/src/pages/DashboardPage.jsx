import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function DashboardPage() {
  const { user, logout } = useAuth();

  return (
    <div className="page">
      <header className="topbar">
        <h1>Dashboard</h1>
        <div className="topbar-right">
          <span className="pill">{user?.email}</span>
          <span className="pill pill-muted">{user?.role}</span>
          <button onClick={logout}>Logout</button>
        </div>
      </header>

      <main>
        <div className="card">
          <h2>Welcome</h2>
          <p>
            This is a minimal dashboard protected by a JWT-based session. Your role is{' '}
            <strong>{user?.role}</strong>.
          </p>
          {user?.role === 'admin' && (
            <p>
              As an <strong>Admin</strong> you can manage users and view login activity in the{' '}
              <Link to="/admin">Admin Panel</Link>.
            </p>
          )}
        </div>
      </main>
    </div>
  );
}

