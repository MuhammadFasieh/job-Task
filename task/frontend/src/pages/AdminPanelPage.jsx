import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const api = axios.create({
  // Match the rest of the app: backend runs over HTTP by default in local dev.
  baseURL: 'http://localhost:5001/api',
  withCredentials: true
});

export default function AdminPanelPage() {
  const { user, accessToken, logout } = useAuth();
  const [users, setUsers] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!accessToken) return;
    api.defaults.headers.common.Authorization = `Bearer ${accessToken}`;

    async function fetchData() {
      try {
        const [usersRes, logsRes] = await Promise.all([
          api.get('/admin/users'),
          api.get('/admin/login-activity')
        ]);
        setUsers(usersRes.data);
        setLogs(logsRes.data);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [accessToken]);

  const handleRoleChange = async (userId, role) => {
    await api.patch(`/admin/users/${userId}/role`, { role });
    setUsers((prev) => prev.map((u) => (u._id === userId ? { ...u, role } : u)));
  };

  if (loading) {
    return <div className="centered">Loading admin data...</div>;
  }

  return (
    <div className="page">
      <header className="topbar">
        <h1>Admin Panel</h1>
        <div className="topbar-right">
          <span className="pill">{user?.email}</span>
          <span className="pill pill-muted">{user?.role}</span>
          <button onClick={logout}>Logout</button>
        </div>
      </header>

      <main className="admin-grid">
        <section className="card">
          <h2>Users</h2>
          <table className="table">
            <thead>
              <tr>
                <th>Email</th>
                <th>Role</th>
                <th>Provider</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td>{u.email}</td>
                  <td>
                    <select value={u.role} onChange={(e) => handleRoleChange(u._id, e.target.value)}>
                      <option value="admin">Admin</option>
                      <option value="manager">Manager</option>
                      <option value="user">User</option>
                    </select>
                  </td>
                  <td>{u.oauthProvider}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="card">
          <h2>Login activity (latest)</h2>
          <div className="log-list">
            {logs.map((log) => (
              <div key={log._id} className="log-row">
                <span>{new Date(log.createdAt).toLocaleString()}</span>
                <span>{log.user?.email || 'Unknown user'}</span>
                <span>{log.method}</span>
                <span className={log.success ? 'pill pill-success' : 'pill pill-error'}>
                  {log.success ? 'Success' : 'Failure'}
                </span>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

