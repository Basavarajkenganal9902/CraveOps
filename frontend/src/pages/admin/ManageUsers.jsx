import React, { useCallback, useEffect, useState } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import Sidebar from '../../components/Sidebar';
import Loading from '../../components/Loading';
import { formatShortDate } from '../../utils/format';
import { ADMIN_NAV_LINKS } from './AdminDashboard';

export default function ManageUsers() {
  useDocumentTitle('Manage Users');
  const { user: currentUser } = useAuth();
  const toast = useToast();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/users');
      setUsers(res.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleToggleActive = async (targetUser) => {
    try {
      const res = await api.patch(`/admin/users/${targetUser.id}/status`, { active: !targetUser.active });
      setUsers((prev) => prev.map((u) => (u.id === targetUser.id ? res.data : u)));
      toast.success(`${targetUser.fullName} ${res.data.active ? 'enabled' : 'disabled'}.`);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleRoleChange = async (targetUser, newRole) => {
    try {
      const res = await api.patch(`/admin/users/${targetUser.id}/role`, { role: newRole });
      setUsers((prev) => prev.map((u) => (u.id === targetUser.id ? res.data : u)));
      toast.success(`Updated role for ${targetUser.fullName} to ${newRole}.`);
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <Sidebar roleLabel="Admin Console" links={ADMIN_NAV_LINKS}>
      <div className="dashboard-topbar">
        <div>
          <h1>User management</h1>
          <p>View registered accounts, assign platform roles, and enable or disable access.</p>
        </div>
      </div>

      {error && <div className="alert alert-error" role="alert">{error}</div>}

      {loading ? (
        <Loading message="Loading users..." />
      ) : (
        <div className="panel">
          <div className="table-wrap">
            <table className="data-table">
              <caption>All registered users ({users.length})</caption>
              <thead>
                <tr>
                  <th scope="col">Name &amp; email</th>
                  <th scope="col">Phone</th>
                  <th scope="col">Role</th>
                  <th scope="col">Status</th>
                  <th scope="col">Joined</th>
                  <th scope="col" style={{ textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => {
                  const isSelf = currentUser?.id === u.id;
                  return (
                    <tr key={u.id}>
                      <td>
                        <strong>{u.fullName}</strong>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{u.email}</div>
                      </td>
                      <td>{u.phone || '—'}</td>
                      <td>
                        <select
                          aria-label={`Role for ${u.fullName}`}
                          className="form-select"
                          style={{ minHeight: 36, padding: '0.25rem 0.6rem', fontSize: '0.84rem', width: 'auto' }}
                          value={u.role}
                          disabled={isSelf}
                          onChange={(e) => handleRoleChange(u, e.target.value)}
                        >
                          <option value="CUSTOMER">CUSTOMER</option>
                          <option value="RESTAURANT_OWNER">RESTAURANT_OWNER</option>
                          <option value="ADMIN">ADMIN</option>
                        </select>
                      </td>
                      <td>
                        <span className={`badge ${u.active ? 'badge-success' : 'badge-danger'}`}>
                          {u.active ? 'Active' : 'Disabled'}
                        </span>
                      </td>
                      <td style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>{formatShortDate(u.createdAt)}</td>
                      <td style={{ textAlign: 'right' }}>
                        <button
                          type="button"
                          className={`btn btn-sm ${u.active ? 'btn-danger' : 'btn-secondary'}`}
                          disabled={isSelf}
                          onClick={() => handleToggleActive(u)}
                        >
                          {u.active ? 'Disable' : 'Enable'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </Sidebar>
  );
}
