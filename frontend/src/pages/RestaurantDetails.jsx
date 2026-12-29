import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Star,
  Clock,
  MapPin,
  Phone,
  ShoppingBag,
  AlertCircle,
  Utensils,
} from 'lucide-react';
import api from '../services/api';
import { useCart } from '../context/CartContext';
import useDocumentTitle from '../hooks/useDocumentTitle';
import FoodCard from '../components/FoodCard';
import Loading from '../components/Loading';
import ImageWithFallback from '../components/ImageWithFallback';
import { formatCurrency } from '../utils/format';

export default function RestaurantDetails() {
  const { id } = useParams();
  const {
    restaurant: cartRestaurant,
    items: cartItems,
    subtotal,
    deliveryFee,
    totalAmount,
    itemCount,
    addItem,
    updateQuantity,
  } = useCart();

  const [data, setData] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useDocumentTitle(data?.restaurant?.name || 'Menu');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    api
      .get(`/restaurants/${id}/menu`)
      .then((res) => {
        if (active) setData(res.data);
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
  }, [id]);

  const restaurant = data?.restaurant;
  const categories = data?.categories || [];
  const items = data?.items || [];

  const groupedSections = useMemo(() => {
    const groups = categories
      .filter((c) => selectedCategory === 'ALL' || String(c.id) === String(selectedCategory))
      .map((cat) => ({
        category: cat,
        dishes: items.filter((item) => item.categoryId === cat.id),
      }))
      .filter((g) => g.dishes.length > 0);
    return groups;
  }, [categories, items, selectedCategory]);

  const getCartQty = (dishId) =>
    cartRestaurant?.id === restaurant?.id
      ? cartItems.find((i) => i.id === dishId)?.quantity || 0
      : 0;

  if (loading) {
    return (
      <div className="container" style={{ padding: '2.5rem 1.5rem' }}>
        <Loading variant="menu" message="Loading restaurant menu..." />
      </div>
    );
  }

  if (error || !restaurant) {
    return (
      <div className="container" style={{ padding: '3rem 1.5rem' }}>
        <Link to="/restaurants" className="back-link">
          <ArrowLeft size={16} aria-hidden="true" /> Back to restaurants
        </Link>
        <div className="empty-state">
          <span className="empty-state-icon"><AlertCircle size={24} /></span>
          <h3>Restaurant unavailable</h3>
          <p>{error || 'We could not find the restaurant you requested.'}</p>
          <Link to="/restaurants" className="btn btn-primary">Browse all restaurants</Link>
        </div>
      </div>
    );
  }

  const isSameRestaurantCart = cartRestaurant?.id === restaurant.id && itemCount > 0;

  return (
    <div className="container page-enter" style={{ padding: '2rem 1.5rem 4rem' }}>
      <Link to="/restaurants" className="back-link">
        <ArrowLeft size={16} aria-hidden="true" /> Back to restaurants
      </Link>

      {/* Banner */}
      <div className="restaurant-banner">
        <ImageWithFallback
          src={restaurant.imageUrl}
          alt={restaurant.name}
          className="restaurant-banner-img"
          fallbackLabel={restaurant.cuisineType}
        />
        <div className="restaurant-banner-overlay">
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <span className={`badge ${restaurant.isAvailable ? 'badge-success' : 'badge-neutral'}`}>
              {restaurant.isAvailable ? 'Open for ordering' : 'Currently closed'}
            </span>
            <span className="badge" style={{ background: 'rgba(255,255,255,0.2)', color: '#FFFFFF' }}>
              {restaurant.cuisineType}
            </span>
          </div>
          <h1>{restaurant.name}</h1>
          {restaurant.description && (
            <p style={{ maxWidth: 660, color: '#E8ECE7', fontSize: '0.98rem' }}>
              {restaurant.description}
            </p>
          )}
          <div className="restaurant-banner-meta">
            <span className="meta-item">
              <Star size={15} fill="#E7B19A" color="#E7B19A" aria-hidden="true" />
              <strong>{Number(restaurant.rating || 4.5).toFixed(1)}</strong>
            </span>
            <span className="meta-item">
              <Clock size={15} aria-hidden="true" />
              {restaurant.deliveryTimeMin}–{restaurant.deliveryTimeMax} min
            </span>
            <span className="meta-item">
              <ShoppingBag size={15} aria-hidden="true" />
              Min {formatCurrency(restaurant.minOrderAmount)} · Delivery {formatCurrency(restaurant.deliveryFee)}
            </span>
            <span className="meta-item">
              <MapPin size={15} aria-hidden="true" />
              {restaurant.address}, {restaurant.city}
            </span>
            {restaurant.phone && (
              <span className="meta-item">
                <Phone size={15} aria-hidden="true" />
                {restaurant.phone}
              </span>
            )}
          </div>
        </div>
      </div>

      {!restaurant.isAvailable && (
        <div className="alert alert-warning" role="status">
          <AlertCircle size={18} aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }} />
          <span>This kitchen is currently closed. You can browse the menu, and ordering will reopen shortly.</span>
        </div>
      )}

      <div className="menu-layout">
        <div>
          {/* Category Chips */}
          {categories.length > 0 && (
            <div className="menu-category-nav" role="tablist" aria-label="Menu categories">
              <button
                type="button"
                role="tab"
                aria-selected={selectedCategory === 'ALL'}
                className={`cuisine-chip ${selectedCategory === 'ALL' ? 'active' : ''}`}
                onClick={() => setSelectedCategory('ALL')}
              >
                All items ({items.length})
              </button>
              {categories.map((cat) => {
                const count = items.filter((i) => i.categoryId === cat.id).length;
                if (count === 0) return null;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={String(selectedCategory) === String(cat.id)}
                    className={`cuisine-chip ${String(selectedCategory) === String(cat.id) ? 'active' : ''}`}
                    onClick={() => setSelectedCategory(cat.id)}
                  >
                    {cat.name} ({count})
                  </button>
                );
              })}
            </div>
          )}

          {groupedSections.length === 0 ? (
            <div className="empty-state">
              <span className="empty-state-icon"><Utensils size={24} /></span>
              <h3>No menu items listed yet</h3>
              <p>This restaurant hasn&apos;t added dishes to this category yet.</p>
            </div>
          ) : (
            groupedSections.map(({ category, dishes }) => (
              <section key={category.id} className="menu-section">
                <h2 className="menu-section-title">{category.name}</h2>
                <div className="menu-items-grid">
                  {dishes.map((dish) => (
                    <FoodCard
                      key={dish.id}
                      item={dish}
                      restaurantOpen={restaurant.isAvailable}
                      quantityInCart={getCartQty(dish.id)}
                      onAdd={(d) => addItem(restaurant, d, 1)}
                      onUpdateQty={updateQuantity}
                    />
                  ))}
                </div>
              </section>
            ))
          )}
        </div>

        {/* Sticky Cart Preview */}
        <aside className="sticky-summary panel" aria-label="Your order summary">
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem', fontWeight: 500, marginBottom: '0.85rem' }}>
            Your order
          </h2>

          {!isSameRestaurantCart ? (
            <div style={{ textAlign: 'center', padding: '1.5rem 0', color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
              <ShoppingBag size={28} color="var(--brand-sage-border)" aria-hidden="true" style={{ marginBottom: '0.5rem' }} />
              <p>
                {itemCount > 0 && cartRestaurant
                  ? `You currently have ${itemCount} item${itemCount === 1 ? '' : 's'} from ${cartRestaurant.name}. Adding a dish here starts a new cart.`
                  : 'Select dishes from the menu to start your order.'}
              </p>
              {itemCount > 0 && (
                <Link to="/cart" className="btn btn-secondary btn-sm" style={{ marginTop: '1rem' }}>
                  View current cart
                </Link>
              )}
            </div>
          ) : (
            <>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', marginBottom: '1rem' }}>
                {cartItems.map((ci) => (
                  <div key={ci.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', gap: '0.5rem' }}>
                    <span>
                      <strong>{ci.quantity}×</strong> {ci.name}
                    </span>
                    <span style={{ whiteSpace: 'nowrap' }}>{formatCurrency(ci.price * ci.quantity)}</span>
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
              <div className="summary-row total">
                <span>Est. total</span>
                <span>{formatCurrency(totalAmount)}</span>
              </div>
              <Link to="/cart" className="btn btn-primary btn-full" style={{ marginTop: '1rem' }}>
                Review cart ({itemCount})
              </Link>
            </>
          )}
        </aside>
      </div>
    </div>
  );
}
