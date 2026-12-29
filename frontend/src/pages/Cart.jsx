import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, ArrowRight, ArrowLeft, AlertCircle, Trash2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import useDocumentTitle from '../hooks/useDocumentTitle';
import CartItem from '../components/CartItem';
import { formatCurrency } from '../utils/format';

export default function Cart() {
  useDocumentTitle('Shopping Cart');
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const {
    restaurant,
    items,
    subtotal,
    deliveryFee,
    taxAmount,
    totalAmount,
    minOrderAmount,
    meetsMinimum,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();

  if (!items.length || !restaurant) {
    return (
      <div className="container page-enter" style={{ padding: '4rem 1.5rem' }}>
        <div className="empty-state">
          <span className="empty-state-icon"><ShoppingBag size={24} /></span>
          <h3>Your cart is empty</h3>
          <p>Explore our curated kitchens and add freshly prepared dishes to begin your order.</p>
          <Link to="/restaurants" className="btn btn-primary">
            <span>Browse restaurants</span>
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
    );
  }

  const handleCheckout = () => {
    if (!meetsMinimum) return;
    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/checkout' } });
      return;
    }
    navigate('/checkout');
  };

  return (
    <div className="container page-enter" style={{ paddingBottom: '4rem' }}>
      <header className="page-header">
        <Link to={`/restaurants/${restaurant.id}`} className="back-link">
          <ArrowLeft size={16} aria-hidden="true" /> Back to {restaurant.name}
        </Link>
        <h1>Your cart</h1>
        <p>Ordering from <strong>{restaurant.name}</strong></p>
      </header>

      <div className="cart-layout">
        <section className="panel" aria-label="Cart items">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem', fontWeight: 500 }}>
              Items ({items.reduce((acc, i) => acc + i.quantity, 0)})
            </h2>
            <button type="button" className="btn btn-ghost btn-sm" onClick={clearCart}>
              <Trash2 size={14} aria-hidden="true" />
              <span>Clear cart</span>
            </button>
          </div>

          {items.map((item) => (
            <CartItem
              key={item.id}
              item={item}
              onUpdateQuantity={updateQuantity}
              onRemove={removeItem}
            />
          ))}
        </section>

        <aside className="panel sticky-summary" aria-label="Order summary">
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem', fontWeight: 500, marginBottom: '1rem' }}>
            Order summary
          </h2>

          <div className="summary-row">
            <span>Subtotal</span>
            <span>{formatCurrency(subtotal)}</span>
          </div>
          <div className="summary-row">
            <span>Delivery fee</span>
            <span>{formatCurrency(deliveryFee)}</span>
          </div>
          <div className="summary-row">
            <span>Estimated tax (5%)</span>
            <span>{formatCurrency(taxAmount)}</span>
          </div>
          <div className="summary-row total">
            <span>Total</span>
            <span>{formatCurrency(totalAmount)}</span>
          </div>

          {!meetsMinimum && (
            <div className="alert alert-warning" role="status" style={{ marginTop: '1rem', marginBottom: 0 }}>
              <AlertCircle size={17} aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }} />
              <span>
                Add {formatCurrency(minOrderAmount - subtotal)} more to meet {restaurant.name}&apos;s minimum order of {formatCurrency(minOrderAmount)}.
              </span>
            </div>
          )}

          <button
            type="button"
            className="btn btn-primary btn-full btn-lg"
            style={{ marginTop: '1.25rem' }}
            disabled={!meetsMinimum}
            onClick={handleCheckout}
          >
            <span>{isAuthenticated ? 'Proceed to checkout' : 'Sign in to checkout'}</span>
            <ArrowRight size={17} aria-hidden="true" />
          </button>

          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.85rem', textAlign: 'center' }}>
            Final totals are verified securely by the server when placing your order.
          </p>
        </aside>
      </div>
    </div>
  );
}
