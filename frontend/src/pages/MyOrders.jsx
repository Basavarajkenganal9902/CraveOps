import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, ArrowRight, AlertCircle } from 'lucide-react';
import api from '../services/api';
import useDocumentTitle from '../hooks/useDocumentTitle';
import Loading from '../components/Loading';
import { formatCurrency, formatDateTime, ORDER_STATUS_META, PAYMENT_METHOD_LABEL } from '../utils/format';

export default function MyOrders() {
  useDocumentTitle('My Orders');
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api
      .get('/orders/my')
      .then((res) => {
        if (active) setOrders(res.data || []);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="container page-enter" style={{ paddingBottom: '4rem' }}>
      <header className="page-header">
        <span className="eyebrow">Order history</span>
        <h1>My orders</h1>
        <p>View past orders, inspect itemized receipts, and track live kitchen progress.</p>
      </header>

      {error && (
        <div className="alert alert-error" role="alert">
          <AlertCircle size={18} aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <Loading message="Loading your orders..." />
      ) : orders.length === 0 ? (
        <div className="empty-state">
          <span className="empty-state-icon"><ClipboardList size={24} /></span>
          <h3>No orders yet</h3>
          <p>When you place an order from one of our kitchens, it will appear right here.</p>
          <Link to="/restaurants" className="btn btn-primary">Explore restaurants</Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
          {orders.map((order) => {
            const meta = ORDER_STATUS_META[order.status] || { label: order.status, badgeClass: 'badge-neutral' };
            return (
              <article key={order.id} className="order-card">
                <div className="order-card-header">
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
                      <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.28rem', fontWeight: 500 }}>
                        {order.restaurantName}
                      </h2>
                      <span className={`badge ${meta.badgeClass}`}>{meta.label}</span>
                    </div>
                    <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                      {order.orderNumber} · {formatDateTime(order.createdAt)} · {PAYMENT_METHOD_LABEL[order.paymentMethod] || order.paymentMethod}
                    </p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <strong style={{ fontSize: '1.15rem' }}>{formatCurrency(order.totalAmount)}</strong>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {order.items?.reduce((s, i) => s + i.quantity, 0)} item(s)
                    </div>
                  </div>
                </div>

                <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', borderTop: '1px solid var(--border-light)', paddingTop: '0.85rem' }}>
                  {order.items?.map((item) => `${item.quantity}× ${item.itemName}`).join(', ')}
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
                  <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                    Delivering to: {order.deliveryAddress}, {order.deliveryCity}
                  </span>
                  <Link to={`/orders/${order.id}`} className="btn btn-secondary btn-sm">
                    <span>Track &amp; view details</span>
                    <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
