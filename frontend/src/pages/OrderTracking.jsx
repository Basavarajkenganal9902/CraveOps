import React, { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  ChefHat,
  PackageCheck,
  Bike,
  Home,
  Receipt,
  RefreshCw,
  AlertCircle,
  XCircle,
} from 'lucide-react';
import api from '../services/api';
import useDocumentTitle from '../hooks/useDocumentTitle';
import Loading from '../components/Loading';
import {
  formatCurrency,
  formatDateTime,
  ORDER_LIFECYCLE,
  ORDER_STATUS_META,
  PAYMENT_METHOD_LABEL,
} from '../utils/format';

const STEP_ICONS = {
  PLACED: Receipt,
  ACCEPTED: Check,
  PREPARING: ChefHat,
  READY: PackageCheck,
  OUT_FOR_DELIVERY: Bike,
  DELIVERED: Home,
};

export default function OrderTracking() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  useDocumentTitle(order ? `Order ${order.orderNumber}` : 'Order Tracking');

  const fetchOrder = useCallback(async (isManual = false) => {
    if (isManual) setRefreshing(true);
    try {
      const res = await api.get(`/orders/${id}`);
      setOrder(res.data);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [id]);

  useEffect(() => {
    fetchOrder(false);
    const interval = setInterval(() => fetchOrder(false), 20000);
    return () => clearInterval(interval);
  }, [fetchOrder]);

  if (loading) {
    return (
      <div className="container" style={{ padding: '3rem 1.5rem' }}>
        <Loading message="Loading order tracking..." />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="container" style={{ padding: '3rem 1.5rem' }}>
        <Link to="/orders" className="back-link">
          <ArrowLeft size={16} aria-hidden="true" /> Back to orders
        </Link>
        <div className="empty-state">
          <span className="empty-state-icon"><AlertCircle size={24} /></span>
          <h3>Order not available</h3>
          <p>{error || 'We could not find this order.'}</p>
          <Link to="/orders" className="btn btn-primary">View my orders</Link>
        </div>
      </div>
    );
  }

  const meta = ORDER_STATUS_META[order.status] || { label: order.status, badgeClass: 'badge-neutral' };
  const isRejectedOrCancelled = order.status === 'REJECTED' || order.status === 'CANCELLED';
  const activeIndex = ORDER_LIFECYCLE.findIndex((s) => s.key === order.status);

  return (
    <div className="container page-enter" style={{ paddingBottom: '4rem' }}>
      <header className="page-header">
        <Link to="/orders" className="back-link">
          <ArrowLeft size={16} aria-hidden="true" /> Back to my orders
        </Link>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
              <h1>{order.orderNumber}</h1>
              <span className={`badge ${meta.badgeClass}`}>{meta.label}</span>
            </div>
            <p>
              Placed at {order.restaurantName} on {formatDateTime(order.createdAt)}
            </p>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => fetchOrder(true)}
            disabled={refreshing}
          >
            <RefreshCw size={14} aria-hidden="true" />
            <span>{refreshing ? 'Refreshing…' : 'Refresh status'}</span>
          </button>
        </div>
      </header>

      {/* Progress Timeline */}
      <section className="panel" style={{ marginBottom: '1.5rem' }} aria-label="Order progress timeline">
        <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem', fontWeight: 500, marginBottom: '0.5rem' }}>
          Order lifecycle
        </h2>

        {isRejectedOrCancelled ? (
          <div className="alert alert-error" role="status" style={{ marginTop: '1rem', marginBottom: 0 }}>
            <XCircle size={20} aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <strong>This order was {order.status.toLowerCase()}.</strong>
              {order.rejectionReason && <p style={{ marginTop: '0.25rem' }}>Reason: {order.rejectionReason}</p>}
            </div>
          </div>
        ) : (
          <ol className="timeline" style={{ listStyle: 'none', padding: 0 }}>
            {ORDER_LIFECYCLE.map((step, idx) => {
              const Icon = STEP_ICONS[step.key] || Check;
              const isCompleted = activeIndex > idx || (activeIndex === ORDER_LIFECYCLE.length - 1 && idx === activeIndex);
              const isActive = activeIndex === idx && !isCompleted;
              return (
                <li
                  key={step.key}
                  className={`timeline-step ${isCompleted ? 'completed' : ''} ${isActive ? 'active' : ''}`}
                  aria-current={isActive ? 'step' : undefined}
                >
                  <span className="timeline-dot" aria-hidden="true">
                    <Icon size={18} />
                  </span>
                  <div>
                    <span className="timeline-label">{step.label}</span>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </section>

      <div className="cart-layout">
        {/* Itemized Receipt */}
        <section className="panel" aria-labelledby="items-heading">
          <h2 id="items-heading" style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem', fontWeight: 500, marginBottom: '1rem' }}>
            Order items
          </h2>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col">Dish</th>
                  <th scope="col">Qty</th>
                  <th scope="col">Price</th>
                  <th scope="col" style={{ textAlign: 'right' }}>Total</th>
                </tr>
              </thead>
              <tbody>
                {order.items?.map((item) => (
                  <tr key={item.id}>
                    <td><strong>{item.itemName}</strong></td>
                    <td>{item.quantity}</td>
                    <td>{formatCurrency(item.unitPrice)}</td>
                    <td style={{ textAlign: 'right' }}><strong>{formatCurrency(item.lineTotal)}</strong></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div style={{ marginTop: '1rem', paddingTop: '0.5rem' }}>
            <div className="summary-row">
              <span>Subtotal</span>
              <span>{formatCurrency(order.subtotal)}</span>
            </div>
            <div className="summary-row">
              <span>Delivery fee</span>
              <span>{formatCurrency(order.deliveryFee)}</span>
            </div>
            <div className="summary-row">
              <span>Tax</span>
              <span>{formatCurrency(order.taxAmount)}</span>
            </div>
            <div className="summary-row total">
              <span>Total</span>
              <span>{formatCurrency(order.totalAmount)}</span>
            </div>
          </div>
        </section>

        {/* Delivery & Payment Details */}
        <aside className="panel" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.25rem', fontWeight: 500, marginBottom: '0.5rem' }}>
              Delivery details
            </h2>
            <p style={{ fontSize: '0.94rem', color: 'var(--text-primary)' }}>{order.deliveryAddress}</p>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              {order.deliveryCity}{order.deliveryPostalCode ? ` ${order.deliveryPostalCode}` : ''}
            </p>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginTop: '0.3rem' }}>
              Phone: {order.deliveryPhone}
            </p>
            {order.customerNotes && (
              <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginTop: '0.5rem', fontStyle: 'italic' }}>
                Note: &ldquo;{order.customerNotes}&rdquo;
              </p>
            )}
          </div>

          <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: '1rem' }}>
            <h3 style={{ fontSize: '0.86rem', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: '0.45rem' }}>
              Payment
            </h3>
            <p style={{ fontSize: '0.94rem', fontWeight: 600 }}>
              {PAYMENT_METHOD_LABEL[order.paymentMethod] || order.paymentMethod}
            </p>
            <span className={`badge ${order.paymentStatus === 'PAID' ? 'badge-success' : order.paymentStatus === 'REFUNDED' ? 'badge-danger' : 'badge-warning'}`} style={{ marginTop: '0.45rem' }}>
              {order.paymentStatus}
            </span>
          </div>

          <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: '1rem' }}>
            <Link to={`/restaurants/${order.restaurantId}`} className="btn btn-secondary btn-full">
              Visit {order.restaurantName}
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
