import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Store,
  UtensilsCrossed,
  ClipboardList,
  DollarSign,
  Clock,
  ShoppingBag,
  ArrowRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import api from '../../services/api';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import Sidebar from '../../components/Sidebar';
import Loading from '../../components/Loading';
import { formatCurrency, formatDateTime, ORDER_STATUS_META } from '../../utils/format';

export const OWNER_NAV_LINKS = [
  { to: '/owner', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/owner/restaurant', label: 'Restaurant Profile', icon: Store },
  { to: '/owner/menu', label: 'Menu Management', icon: UtensilsCrossed },
  { to: '/owner/orders', label: 'Incoming Orders', icon: ClipboardList },
];

export default function OwnerDashboard() {
  useDocumentTitle('Kitchen Dashboard');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/owner/dashboard')
      .then((res) => setData(res.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <Sidebar roleLabel="Kitchen Portal" links={OWNER_NAV_LINKS}>
      <div className="dashboard-topbar">
        <div>
          <h1>{data?.restaurant?.name || 'Kitchen Overview'}</h1>
          <p>Live orders, menu count, and 7-day sales performance for your restaurant.</p>
        </div>
        {data?.hasRestaurant && (
          <div className="action-group">
            <span className={`badge ${data.restaurant.isAvailable ? 'badge-success' : 'badge-neutral'}`}>
              {data.restaurant.isAvailable ? 'Accepting orders' : 'Kitchen closed'}
            </span>
            <Link to="/owner/orders" className="btn btn-primary btn-sm">
              Manage orders
            </Link>
          </div>
        )}
      </div>

      {error && <div className="alert alert-error" role="alert">{error}</div>}

      {loading ? (
        <Loading message="Loading dashboard metrics..." />
      ) : !data?.hasRestaurant ? (
        <div className="empty-state">
          <span className="empty-state-icon"><Store size={24} /></span>
          <h3>Set up your restaurant profile</h3>
          <p>
            Create your restaurant profile first so you can publish your menu and begin receiving customer orders.
          </p>
          <Link to="/owner/restaurant" className="btn btn-primary">
            <span>Create restaurant profile</span>
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <>
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-card-header">
                <span>Total orders</span>
                <span className="stat-card-icon"><ShoppingBag size={18} /></span>
              </div>
              <div className="stat-card-value">{data.totalOrders}</div>
              <div className="stat-card-meta">{data.todayOrders} received today</div>
            </div>

            <div className="stat-card">
              <div className="stat-card-header">
                <span>Pending orders</span>
                <span className="stat-card-icon" style={{ background: 'var(--bg-terracotta-tint)', color: 'var(--brand-terracotta-text)' }}>
                  <Clock size={18} />
                </span>
              </div>
              <div className="stat-card-value">{data.pendingOrders}</div>
              <div className="stat-card-meta">Awaiting fulfillment</div>
            </div>

            <div className="stat-card">
              <div className="stat-card-header">
                <span>Total sales</span>
                <span className="stat-card-icon"><DollarSign size={18} /></span>
              </div>
              <div className="stat-card-value">{formatCurrency(data.totalSales)}</div>
              <div className="stat-card-meta">Excludes rejected/cancelled</div>
            </div>

            <div className="stat-card">
              <div className="stat-card-header">
                <span>Menu items</span>
                <span className="stat-card-icon"><UtensilsCrossed size={18} /></span>
              </div>
              <div className="stat-card-value">{data.totalMenuItems}</div>
              <div className="stat-card-meta">
                <Link to="/owner/menu" style={{ color: 'var(--brand-forest)', textDecoration: 'underline' }}>
                  Manage menu
                </Link>
              </div>
            </div>
          </div>

          <div className="dashboard-grid-2">
            <section className="panel" aria-labelledby="sales-chart-heading">
              <h2 id="sales-chart-heading" style={{ fontFamily: 'var(--font-serif)', fontSize: '1.25rem', fontWeight: 500, marginBottom: '1.25rem' }}>
                7-day order &amp; revenue trend
              </h2>
              <div style={{ width: '100%', height: 280 }}>
                <ResponsiveContainer>
                  <AreaChart data={data.dailyStats || []} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="forestGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#34483B" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="#34483B" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke="var(--border-light)" strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="date" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={{ stroke: 'var(--border-light)' }} tickLine={false} />
                    <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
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
                    <Area
                      type="monotone"
                      dataKey="revenue"
                      stroke="#34483B"
                      strokeWidth={2.5}
                      fillOpacity={1}
                      fill="url(#forestGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </section>

            <section className="panel">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.25rem', fontWeight: 500 }}>
                  Recent orders
                </h2>
                <Link to="/owner/orders" className="btn btn-ghost btn-sm">View all</Link>
              </div>

              {!data.recentOrders?.length ? (
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                  No orders received yet.
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {data.recentOrders.slice(0, 6).map((order) => {
                    const meta = ORDER_STATUS_META[order.status] || { label: order.status, badgeClass: 'badge-neutral' };
                    return (
                      <div
                        key={order.id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '0.75rem',
                          paddingBottom: '0.75rem',
                          borderBottom: '1px solid var(--border-light)',
                        }}
                      >
                        <div>
                          <strong style={{ fontSize: '0.92rem' }}>{order.orderNumber}</strong>
                          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                            {order.customerName} · {formatDateTime(order.createdAt)}
                          </div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{formatCurrency(order.totalAmount)}</div>
                          <span className={`badge ${meta.badgeClass}`} style={{ marginTop: 3 }}>{meta.label}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        </>
      )}
    </Sidebar>
  );
}
