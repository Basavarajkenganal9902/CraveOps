import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  AlertCircle,
  Banknote,
  CreditCard,
  MapPin,
  ShieldCheck,
} from 'lucide-react';
import api from '../services/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { formatCurrency } from '../utils/format';

export default function Checkout() {
  useDocumentTitle('Checkout');
  const navigate = useNavigate();
  const { user } = useAuth();
  const {
    restaurant,
    items,
    subtotal,
    deliveryFee,
    taxAmount,
    totalAmount,
    meetsMinimum,
    minOrderAmount,
    clearCart,
  } = useCart();
  const toast = useToast();

  const [savedAddresses, setSavedAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState('NEW');
  const [form, setForm] = useState({
    deliveryAddress: '',
    deliveryCity: 'Austin',
    deliveryPostalCode: '',
    deliveryPhone: user?.phone || '',
    customerNotes: '',
    paymentMethod: 'CASH_ON_DELIVERY',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api
      .get('/addresses')
      .then((res) => {
        const list = res.data || [];
        setSavedAddresses(list);
        const def = list.find((a) => a.isDefault) || list[0];
        if (def) {
          setSelectedAddressId(String(def.id));
          applySavedAddress(def);
        }
      })
      .catch(() => {});
  }, []);

  const applySavedAddress = (addr) => {
    const combined = [addr.addressLine1, addr.addressLine2].filter(Boolean).join(', ');
    setForm((prev) => ({
      ...prev,
      deliveryAddress: combined,
      deliveryCity: addr.city || prev.deliveryCity,
      deliveryPostalCode: addr.postalCode || '',
      deliveryPhone: addr.phone || prev.deliveryPhone || user?.phone || '',
      customerNotes: addr.deliveryInstructions || prev.customerNotes,
    }));
  };

  const handleSelectSaved = (value) => {
    setSelectedAddressId(value);
    if (value !== 'NEW') {
      const found = savedAddresses.find((a) => String(a.id) === value);
      if (found) applySavedAddress(found);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  if (!items.length || !restaurant) {
    return (
      <div className="container page-enter" style={{ padding: '4rem 1.5rem' }}>
        <div className="empty-state">
          <h3>Nothing to check out</h3>
          <p>Your cart is currently empty. Add dishes from a restaurant first.</p>
          <Link to="/restaurants" className="btn btn-primary">Explore restaurants</Link>
        </div>
      </div>
    );
  }

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError('');

    if (!meetsMinimum) {
      setError(`Minimum order amount is ${formatCurrency(minOrderAmount)}.`);
      return;
    }
    if (!form.deliveryAddress.trim() || !form.deliveryCity.trim() || !form.deliveryPhone.trim()) {
      setError('Please complete your delivery address, city, and contact phone number.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        restaurantId: restaurant.id,
        items: items.map((i) => ({ menuItemId: i.id, quantity: i.quantity })),
        deliveryAddress: form.deliveryAddress.trim(),
        deliveryCity: form.deliveryCity.trim(),
        deliveryPostalCode: form.deliveryPostalCode.trim() || null,
        deliveryPhone: form.deliveryPhone.trim(),
        customerNotes: form.customerNotes.trim() || null,
        paymentMethod: form.paymentMethod,
      };
      const res = await api.post('/orders', payload);
      clearCart();
      toast.success(
        form.paymentMethod === 'SIMULATED_ONLINE'
          ? `Payment simulated successfully! Order ${res.data.orderNumber} placed.`
          : `Order ${res.data.orderNumber} placed successfully!`
      );
      navigate(`/orders/${res.data.id}`, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container page-enter" style={{ paddingBottom: '4rem' }}>
      <header className="page-header">
        <Link to="/cart" className="back-link">
          <ArrowLeft size={16} aria-hidden="true" /> Back to cart
        </Link>
        <h1>Checkout</h1>
        <p>Complete your delivery details for <strong>{restaurant.name}</strong>.</p>
      </header>

      {error && (
        <div className="alert alert-error" role="alert">
          <AlertCircle size={18} aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handlePlaceOrder} className="cart-layout" noValidate>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Delivery Address */}
          <section className="panel" aria-labelledby="delivery-heading">
            <h2 id="delivery-heading" style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem', fontWeight: 500, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <MapPin size={19} color="var(--brand-forest)" aria-hidden="true" />
              Delivery address
            </h2>

            {savedAddresses.length > 0 && (
              <div className="form-group">
                <label htmlFor="saved-address" className="form-label">Saved addresses</label>
                <select
                  id="saved-address"
                  className="form-select"
                  value={selectedAddressId}
                  onChange={(e) => handleSelectSaved(e.target.value)}
                >
                  {savedAddresses.map((addr) => (
                    <option key={addr.id} value={String(addr.id)}>
                      {addr.label} — {addr.addressLine1}, {addr.city}
                    </option>
                  ))}
                  <option value="NEW">Enter a different address</option>
                </select>
              </div>
            )}

            <div className="form-group">
              <label htmlFor="deliveryAddress" className="form-label">Street address</label>
              <textarea
                id="deliveryAddress"
                name="deliveryAddress"
                className="form-textarea"
                style={{ minHeight: 74 }}
                autoComplete="street-address"
                placeholder="Street, apartment, or suite number"
                value={form.deliveryAddress}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="deliveryCity" className="form-label">City</label>
                <input
                  id="deliveryCity"
                  name="deliveryCity"
                  type="text"
                  className="form-input"
                  autoComplete="address-level2"
                  value={form.deliveryCity}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="deliveryPostalCode" className="form-label">Postal code (optional)</label>
                <input
                  id="deliveryPostalCode"
                  name="deliveryPostalCode"
                  type="text"
                  className="form-input"
                  autoComplete="postal-code"
                  value={form.deliveryPostalCode}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="deliveryPhone" className="form-label">Contact phone</label>
                <input
                  id="deliveryPhone"
                  name="deliveryPhone"
                  type="tel"
                  className="form-input"
                  autoComplete="tel"
                  placeholder="+1 512 555 0199"
                  value={form.deliveryPhone}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="customerNotes" className="form-label">Delivery instructions (optional)</label>
                <input
                  id="customerNotes"
                  name="customerNotes"
                  type="text"
                  className="form-input"
                  placeholder="Ring bell, leave at front porch…"
                  value={form.customerNotes}
                  onChange={handleChange}
                />
              </div>
            </div>
          </section>

          {/* Payment Method (COD + Simulated only) */}
          <section className="panel" aria-labelledby="payment-heading">
            <h2 id="payment-heading" style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem', fontWeight: 500, marginBottom: '0.4rem' }}>
              Payment method
            </h2>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
              Choose Cash on Delivery or a simulated online payment for demonstration purposes.
            </p>

            <fieldset style={{ border: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <legend className="visually-hidden">Select a payment method</legend>

              <label className={`radio-card ${form.paymentMethod === 'CASH_ON_DELIVERY' ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="paymentMethod"
                  value="CASH_ON_DELIVERY"
                  checked={form.paymentMethod === 'CASH_ON_DELIVERY'}
                  onChange={handleChange}
                />
                <Banknote size={20} color="var(--brand-forest)" aria-hidden="true" style={{ marginTop: 2 }} />
                <div>
                  <strong>Cash on Delivery</strong>
                  <small>Pay comfortably at your door when your order arrives.</small>
                </div>
              </label>

              <label className={`radio-card ${form.paymentMethod === 'SIMULATED_ONLINE' ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="paymentMethod"
                  value="SIMULATED_ONLINE"
                  checked={form.paymentMethod === 'SIMULATED_ONLINE'}
                  onChange={handleChange}
                />
                <CreditCard size={20} color="var(--brand-forest)" aria-hidden="true" style={{ marginTop: 2 }} />
                <div>
                  <strong>Instant Online Payment (Simulated)</strong>
                  <small>No real card is charged — immediately records payment as Paid.</small>
                </div>
              </label>
            </fieldset>
          </section>
        </div>

        {/* Summary */}
        <aside className="panel sticky-summary" aria-label="Checkout summary">
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem', fontWeight: 500, marginBottom: '1rem' }}>
            Order summary
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', marginBottom: '1rem', paddingBottom: '1rem', borderBottom: '1px solid var(--border-light)' }}>
            {items.map((item) => (
              <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.92rem', gap: '0.6rem' }}>
                <span><strong>{item.quantity}×</strong> {item.name}</span>
                <span style={{ whiteSpace: 'nowrap' }}>{formatCurrency(item.price * item.quantity)}</span>
              </div>
            ))}
          </div>

          <div className="summary-row">
            <span>Subtotal</span>
            <span>{formatCurrency(subtotal)}</span>
          </div>
          <div className="summary-row">
            <span>Delivery fee</span>
            <span>{formatCurrency(deliveryFee)}</span>
          </div>
          <div className="summary-row">
            <span>Tax (5%)</span>
            <span>{formatCurrency(taxAmount)}</span>
          </div>
          <div className="summary-row total">
            <span>Total due</span>
            <span>{formatCurrency(totalAmount)}</span>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-full btn-lg"
            style={{ marginTop: '1.25rem' }}
            disabled={submitting || !meetsMinimum}
          >
            <span>
              {submitting
                ? 'Placing order…'
                : form.paymentMethod === 'SIMULATED_ONLINE'
                ? `Pay ${formatCurrency(totalAmount)} (Simulated)`
                : `Place order · ${formatCurrency(totalAmount)}`}
            </span>
          </button>

          <p className="meta-item" style={{ justifyContent: 'center', fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.85rem' }}>
            <ShieldCheck size={14} aria-hidden="true" />
            <span>Prices &amp; totals validated on the server</span>
          </p>
        </aside>
      </form>
    </div>
  );
}
