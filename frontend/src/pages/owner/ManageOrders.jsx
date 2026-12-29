import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, RefreshCw } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import Sidebar from '../../components/Sidebar';
import Loading from '../../components/Loading';
import Modal from '../../components/Modal';
import {
  formatCurrency,
  formatDateTime,
  getNextOwnerStatuses,
  ORDER_STATUS_META,
  PAYMENT_METHOD_LABEL,
} from '../../utils/format';
import { OWNER_NAV_LINKS } from './OwnerDashboard';

const ACTION_LABEL = {
  ACCEPTED: 'Accept order',
  PREPARING: 'Start preparing',
  READY: 'Mark ready',
  OUT_FOR_DELIVERY: 'Send out for delivery',
  DELIVERED: 'Mark delivered',
  REJECTED: 'Reject',
};

export default function ManageOrders() {
  useDocumentTitle('Manage Orders');
  const toast = useToast();

  const [orders, setOrders] = useState([]);
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [needsRestaurant, setNeedsRestaurant] = useState(false);
  const [error, setError] = useState('');

  const [rejectModalOrder, setRejectModalOrder] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/owner/orders');
      setOrders(res.data || []);
      setNeedsRestaurant(false);
    } catch (err) {
      if (err.status === 404) setNeedsRestaurant(true);
      else setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const updateStatus = async (orderId, nextStatus, reason = null) => {
    setUpdatingId(orderId);
    try {
      const res = await api.patch(`/owner/orders/${orderId}/status`, {
        status: nextStatus,
        rejectionReason: reason,
      });
      setOrders((prev) => prev.map((o) => (o.id === orderId ? res.data : o)));
      toast.success(`Order ${res.data.orderNumber} updated to ${ORDER_STATUS_META[nextStatus]?.label || nextStatus}.`);
      setRejectModalOrder(null);
      setRejectionReason('');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  const filtered = filterStatus === 'ALL' ? orders : orders.filter((o) => o.status === filterStatus);

  return (
    <Sidebar roleLabel="Kitchen Portal" links={OWNER_NAV_LINKS}>
      <div className="dashboard-topbar">
        <div>
          <h1>Incoming orders</h1>
          <p>Accept new tickets, advance preparation milestones, or decline with a clear reason.</p>
        </div>
        <button type="button" className="btn btn-secondary btn-sm" onClick={fetchOrders} disabled={loading}>
          <RefreshCw size={14} aria-hidden="true" />
          <span>Refresh</span>
        </button>
      </div>

      {!needsRestaurant && (
        <div className="cuisine-strip" style={{ marginBottom: '1.5rem' }}>
          {['ALL', 'PLACED', 'ACCEPTED', 'PREPARING', 'READY', 'OUT_FOR_DELIVERY', 'DELIVERED', 'REJECTED'].map((st) => (
            <button
              key={st}
              type="button"
              className={`cuisine-chip ${filterStatus === st ? 'active' : ''}`}
              onClick={() => setFilterStatus(st)}
            >
              {st === 'ALL' ? `All (${orders.length})` : ORDER_STATUS_META[st]?.label || st}
            </button>
          ))}
        </div>
      )}

      {error && <div className="alert alert-error" role="alert">{error}</div>}

      {loading ? (
        <Loading message="Loading kitchen orders..." />
      ) : needsRestaurant ? (
        <div className="empty-state">
          <h3>Create your restaurant first</h3>
          <p>Set up your restaurant profile to start receiving orders.</p>
          <Link to="/owner/restaurant" className="btn btn-primary">Create profile</Link>
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <span className="empty-state-icon"><ClipboardList size={24} /></span>
          <h3>No orders in this view</h3>
          <p>Incoming orders matching your selected status will appear here.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
          {filtered.map((order) => {
            const meta = ORDER_STATUS_META[order.status] || { label: order.status, badgeClass: 'badge-neutral' };
            const nextStatuses = getNextOwnerStatuses(order.status);

            return (
              <article key={order.id} className="order-card">
                <div className="order-card-header">
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
                      <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.22rem', fontWeight: 500 }}>
                        {order.orderNumber}
                      </h2>
                      <span className={`badge ${meta.badgeClass}`}>{meta.label}</span>
                    </div>
                    <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                      <strong>{order.customerName}</strong> · {order.deliveryPhone} · {formatDateTime(order.createdAt)}
                    </p>
                    <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                      {order.deliveryAddress}, {order.deliveryCity} · {PAYMENT_METHOD_LABEL[order.paymentMethod] || order.paymentMethod} ({order.paymentStatus})
                    </p>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <strong style={{ fontSize: '1.15rem' }}>{formatCurrency(order.totalAmount)}</strong>
                  </div>
                </div>

                <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: '0.8rem', fontSize: '0.9rem' }}>
                  {order.items?.map((i) => (
                    <div key={i.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.18rem 0' }}>
                      <span><strong>{i.quantity}×</strong> {i.itemName}</span>
                      <span style={{ color: 'var(--text-secondary)' }}>{formatCurrency(i.lineTotal)}</span>
                    </div>
                  ))}
                  {order.customerNotes && (
                    <p style={{ marginTop: '0.5rem', fontSize: '0.85rem', color: 'var(--brand-terracotta-text)', fontStyle: 'italic' }}>
                      Customer note: &ldquo;{order.customerNotes}&rdquo;
                    </p>
                  )}
                  {order.rejectionReason && (
                    <p style={{ marginTop: '0.5rem', fontSize: '0.85rem', color: 'var(--status-danger-text)' }}>
                      Rejection reason: {order.rejectionReason}
                    </p>
                  )}
                </div>

                {nextStatuses.length > 0 && (
                  <div className="action-group" style={{ justifyContent: 'flex-end', borderTop: '1px solid var(--border-light)', paddingTop: '0.85rem' }}>
                    {nextStatuses.map((next) =>
                      next === 'REJECTED' ? (
                        <button
                          key={next}
                          type="button"
                          className="btn btn-danger btn-sm"
                          disabled={updatingId === order.id}
                          onClick={() => {
                            setRejectModalOrder(order);
                            setRejectionReason('');
                          }}
                        >
                          {ACTION_LABEL[next]}
                        </button>
                      ) : (
                        <button
                          key={next}
                          type="button"
                          className="btn btn-primary btn-sm"
                          disabled={updatingId === order.id}
                          onClick={() => updateStatus(order.id, next)}
                        >
                          {updatingId === order.id ? 'Updating…' : ACTION_LABEL[next] || next}
                        </button>
                      )
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      <Modal
        open={Boolean(rejectModalOrder)}
        onClose={() => setRejectModalOrder(null)}
        title={`Reject order ${rejectModalOrder?.orderNumber || ''}`}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!rejectionReason.trim()) return;
            updateStatus(rejectModalOrder.id, 'REJECTED', rejectionReason.trim());
          }}
        >
          <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
            Please share a clear reason with the customer (for example, an ingredient ran out or kitchen capacity is full).
          </p>
          <div className="form-group">
            <label htmlFor="reject-reason" className="form-label">Rejection reason</label>
            <textarea
              id="reject-reason"
              className="form-textarea"
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="Explain why this order cannot be fulfilled…"
              required
              autoFocus
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setRejectModalOrder(null)}>Cancel</button>
            <button type="submit" className="btn btn-danger" disabled={updatingId === rejectModalOrder?.id}>
              Confirm rejection
            </button>
          </div>
        </form>
      </Modal>
    </Sidebar>
  );
}
