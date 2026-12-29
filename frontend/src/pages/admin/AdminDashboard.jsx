import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Store,
  ShoppingBag,
  DollarSign,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import api from '../../services/api';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import Sidebar from '../../components/Sidebar';
import Loading from '../../components/Loading';
import { formatCurrency, formatDateTime, formatShortDate, ORDER_STATUS_META } from '../../utils/format';

export const ADMIN_NAV_LINKS = [
  { to: '/admin', label: 'Platform Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/restaurants', label: 'Restaurants', icon: Store },
  { to: '/admin/users', label: 'Users & Roles', icon: Users },
];

export default function AdminDashboard() {
  useDocumentTitle('Admin Dashboard');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/admin/dashboard')
      .then((res) => setData(res.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <Sidebar roleLabel="Admin Console" links={ADMIN_NAV_LINKS}>
      <div className="dashboard-topbar">
        <div>
          <h1>Platform overview</h1>
          <p>Monitor CraveOps restaurants, customer growth, order volume, and revenue.</p>
        </div>
      </div>

      {error && <div className="alert alert-error" role="alert">{error}</div>}

      {loading ? (
        <Loading message="Loading platform metrics..." />
      ) : (
        <>
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-card-header">
                <span>Total customers</span>
                <span className="stat-card-icon"><Users size={18} /></span>
              </div>
              <div className="stat-card-value">{data?.totalCustomers ?? 0}</div>
              <div className="stat-card-meta">Registered diners</div>
            </div>

            <div className="stat-card">
              <div className="stat-card-header">
                <span>Total restaurants</span>
                <span className="stat-card-icon"><Store size={18} /></span>
              </div>
              <div className="stat-card-value">{data?.totalRestaurants ?? 0}</div>
              <div className="stat-card-meta">{data?.activeRestaurants ?? 0} active on storefront</div>
            </div>

            <div className="stat-card">
              <div className="stat-card-header">
                <span>Total orders</span>
                <span className="stat-card-icon" style={{ background: 'var(--bg-terracotta-tint)', color: 'var(--brand-terracotta-text)' }}>
                  <ShoppingBag size={18} />
                </span>
              </div>
              <div className="stat-card-value">{data?.totalOrders ?? 0}</div>
              <div className="stat-card-meta">Across all kitchens</div>
            </div>

            <div className="stat-card">
              <div className="stat-card-header">
                <span>Total revenue</span>
                <span className="stat-card-icon"><DollarSign size={18} /></span>
              </div>
              <div className="stat-card-value">{formatCurrency(data?.totalRevenue)}</div>
              <div className="stat-card-meta">Gross completed &amp; active</div>
            </div>
          </div>

          <div className="dashboard-grid-2">
            <section className="panel">
              <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.25rem', fontWeight: 500, marginBottom: '1.25rem' }}>
                Daily order volume (7 days)
              </h2>
              <div style={{ width: '100%', height: 280 }}>
                <ResponsiveContainer>
                  <BarChart data={data?.dailyStats || []}>
                    <CartesianGrid stroke="var(--border-light)" strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="date" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={{ stroke: 'var(--border-light)' }} tickLine={false} />
                    <YAxis allowDecimals={false} tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        background: 'var(--bg-surface)',
                        border: '1px solid var(--border-light)',
                        color: 'var(--text-primary)',
                        borderRadius: 8,
                        fontSize: 13,
                      }}
                      formatter={(val, name) => (name === 'revenue' ? [formatCurrency(val), 'Revenue'] : [val, 'Orders'])}
                    />
                    <Bar dataKey="orders" fill="#34483B" radius={[4, 4, 0, 0]} maxBarSize={42} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>

            <section className="panel">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.25rem', fontWeight: 500 }}>
                  Recent registrations
                </h2>
                <Link to="/admin/users" className="btn btn-ghost btn-sm">View all</Link>
              </div>
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th scope="col">User</th>
                      <th scope="col">Role</th>
                      <th scope="col">Joined</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(data?.recentRegistrations || []).map((u) => (
                      <tr key={u.id}>
                        <td>
                          <strong>{u.fullName}</strong>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{u.email}</div>
                        </td>
                        <td><span className="badge badge-neutral">{u.role}</span></td>
                        <td style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>{formatShortDate(u.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          <section className="panel">
            <div className="table-wrap">
              <table className="data-table">
                <caption>Recent platform orders</caption>
                <thead>
                  <tr>
                    <th scope="col">Order #</th>
                    <th scope="col">Customer</th>
                    <th scope="col">Restaurant</th>
                    <th scope="col">Status</th>
                    <th scope="col">Placed</th>
                    <th scope="col" style={{ textAlign: 'right' }}>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {(data?.recentOrders || []).map((order) => {
                    const meta = ORDER_STATUS_META[order.status] || { label: order.status, badgeClass: 'badge-neutral' };
                    return (
                      <tr key={order.id}>
                        <td>
                          <Link to={`/orders/${order.id}`} style={{ fontWeight: 600, color: 'var(--brand-forest)', textDecoration: 'underline' }}>
                            {order.orderNumber}
                          </Link>
                        </td>
                        <td>{order.customerName}</td>
                        <td>{order.restaurantName}</td>
                        <td><span className={`badge ${meta.badgeClass}`}>{meta.label}</span></td>
                        <td style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>{formatDateTime(order.createdAt)}</td>
                        <td style={{ textAlign: 'right' }}><strong>{formatCurrency(order.totalAmount)}</strong></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </Sidebar>
  );
}
