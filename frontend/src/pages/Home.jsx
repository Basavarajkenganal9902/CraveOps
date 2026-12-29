import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  ArrowRight,
  Clock,
  ShieldCheck,
  Sparkles,
  ChefHat,
  Utensils,
} from 'lucide-react';
import api from '../services/api';
import { useCart } from '../context/CartContext';
import useDocumentTitle from '../hooks/useDocumentTitle';
import RestaurantCard from '../components/RestaurantCard';
import FoodCard from '../components/FoodCard';
import Loading from '../components/Loading';
import ImageWithFallback from '../components/ImageWithFallback';

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1200&q=85';

const BENEFITS = [
  {
    icon: ChefHat,
    title: 'Curated Independent Kitchens',
    text: 'Every partner restaurant is chosen for seasonal ingredients, thoughtful recipes, and consistent hospitality.',
  },
  {
    icon: Clock,
    title: 'Live Kitchen-to-Door Tracking',
    text: 'Follow every milestone from the moment the chef accepts your ticket until it arrives warm at your table.',
  },
  {
    icon: ShieldCheck,
    title: 'Verified Pricing & Security',
    text: 'Server-validated totals, protected accounts, and clear cash-on-delivery or instant simulated checkout.',
  },
];

export default function Home() {
  useDocumentTitle('Home');
  const navigate = useNavigate();
  const { addItem, items: cartItems, updateQuantity } = useCart();

  const [restaurants, setRestaurants] = useState([]);
  const [cuisines, setCuisines] = useState([]);
  const [popularDishes, setPopularDishes] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    Promise.all([
      api.get('/restaurants', { params: { page: 0, size: 6 } }),
      api.get('/restaurants/cuisines'),
      api.get('/dishes/popular'),
    ])
      .then(([restRes, cuisRes, dishRes]) => {
        if (!active) return;
        setRestaurants(restRes.data?.content || []);
        setCuisines(cuisRes.data || []);
        setPopularDishes(dishRes.data || []);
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

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    navigate(trimmed ? `/restaurants?search=${encodeURIComponent(trimmed)}` : '/restaurants');
  };

  const handleAddPopularDish = async (dish) => {
    try {
      const res = await api.get(`/restaurants/${dish.restaurantId}`);
      addItem(res.data, dish, 1);
    } catch {
      navigate(`/restaurants/${dish.restaurantId}`);
    }
  };

  const getCartQty = (dishId) => cartItems.find((i) => i.id === dishId)?.quantity || 0;

  return (
    <div className="page-enter">
      {/* Editorial Hero */}
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <span className="eyebrow">Seasonal menus · Delivered warm</span>
            <h1 className="hero-title">
              Neighborhood dining, <em>thoughtfully</em> brought to your table.
            </h1>
            <p className="hero-copy">
              Discover independent kitchens, wood-fired classics, and crafted bowls prepared to
              order—with real-time tracking from first prep to final knock.
            </p>

            <search>
              <form className="hero-search-form" onSubmit={handleSearch} role="search" aria-label="Search restaurants and dishes">
                <div className="hero-search-input-wrap">
                  <Search size={18} aria-hidden="true" />
                  <label htmlFor="hero-search" className="visually-hidden">Search restaurants or dishes</label>
                  <input
                    id="hero-search"
                    type="search"
                    className="hero-search-input"
                    placeholder="Search restaurants, cuisines, or signature dishes…"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    autoCorrect="off"
                    autoCapitalize="none"
                  />
                </div>
                <button type="submit" className="btn btn-primary">
                  <span>Explore</span>
                  <ArrowRight size={16} aria-hidden="true" />
                </button>
              </form>
            </search>

            <div className="hero-stats">
              <div className="hero-stat">
                <strong>{restaurants.length > 0 ? `${restaurants.length}+` : '6+'}</strong>
                <span>Curated kitchens</span>
              </div>
              <div className="hero-stat">
                <strong>25 min</strong>
                <span>Avg. delivery time</span>
              </div>
              <div className="hero-stat">
                <strong>4.8</strong>
                <span>Guest rating</span>
              </div>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-image-frame">
              <ImageWithFallback
                src={HERO_IMAGE}
                alt="Artisan table spread featuring fresh Mediterranean bowls and seasonal ingredients"
                fallbackLabel="CraveOps Culinary Collection"
              />
            </div>
            <div className="hero-float-card">
              <span className="hero-float-icon" aria-hidden="true">
                <Sparkles size={19} />
              </span>
              <div>
                <strong style={{ display: 'block', fontSize: '0.9rem' }}>Chef&apos;s Dispatch</strong>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  Fresh seasonal menus updated daily
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Food Category Navigation */}
      {cuisines.length > 0 && (
        <section className="section-sm" style={{ borderBottom: '1px solid var(--border-light)' }}>
          <div className="container">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', marginBottom: '1.1rem', flexWrap: 'wrap' }}>
              <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem', fontWeight: 500 }}>
                Browse by culinary tradition
              </h2>
              <Link to="/restaurants" className="btn btn-ghost btn-sm">
                <span>View all</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
            <div className="cuisine-strip">
              {cuisines.map((cuisine) => (
                <Link
                  key={cuisine}
                  to={`/restaurants?cuisine=${encodeURIComponent(cuisine)}`}
                  className="cuisine-chip"
                >
                  <Utensils size={14} aria-hidden="true" />
                  <span>{cuisine}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Popular Restaurants */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow">Featured kitchens</span>
              <h2 className="section-title">Popular restaurants</h2>
              <p className="section-subtitle">
                Local favorites known for thoughtful sourcing, bold flavors, and dependable prep times.
              </p>
            </div>
            <Link to="/restaurants" className="btn btn-secondary">
              <span>All restaurants</span>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>

          {error && (
            <div className="alert alert-error" role="alert">
              <span>{error}</span>
            </div>
          )}

          {loading ? (
            <Loading variant="cards" message="Loading restaurants..." />
          ) : restaurants.length === 0 ? (
            <div className="empty-state">
              <span className="empty-state-icon"><Utensils size={24} /></span>
              <h3>No restaurants available yet</h3>
              <p>
                Import <code>database/craveops.sql</code> into MySQL and start the Spring Boot server to see curated kitchens.
              </p>
            </div>
          ) : (
            <div className="card-grid-3">
              {restaurants.map((restaurant) => (
                <RestaurantCard key={restaurant.id} restaurant={restaurant} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Popular Food Items */}
      {popularDishes.length > 0 && (
        <section className="section" style={{ paddingTop: 0 }}>
          <div className="container">
            <div className="section-header">
              <div>
                <span className="eyebrow">Guest favorites</span>
                <h2 className="section-title">Signature dishes right now</h2>
                <p className="section-subtitle">
                  Handpicked plates ordered most frequently across our partner kitchens.
                </p>
              </div>
            </div>

            <div className="card-grid-4">
              {popularDishes.slice(0, 8).map((dish) => (
                <FoodCard
                  key={dish.id}
                  item={dish}
                  restaurantOpen={dish.restaurantAvailable}
                  showRestaurantLink
                  quantityInCart={getCartQty(dish.id)}
                  onAdd={handleAddPopularDish}
                  onUpdateQty={updateQuantity}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Customer Benefits */}
      <section className="section benefits-section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow">Why CraveOps</span>
              <h2 className="section-title">Built for diners and kitchens alike</h2>
            </div>
          </div>

          <div className="card-grid-3">
            {BENEFITS.map((benefit) => {
              const Icon = benefit.icon;
              return (
                <article key={benefit.title} className="benefit-card">
                  <span className="benefit-icon" aria-hidden="true">
                    <Icon size={22} />
                  </span>
                  <h3>{benefit.title}</h3>
                  <p>{benefit.text}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="section">
        <div className="container">
          <div className="cta-banner">
            <div>
              <span className="eyebrow" style={{ color: 'var(--brand-sage)' }}>Start ordering</span>
              <h2>Ready for something genuinely good tonight?</h2>
              <p>
                Create your CraveOps account to save delivery addresses, reorder favorites, and
                follow every kitchen milestone in real time.
              </p>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <Link to="/restaurants" className="btn btn-accent btn-lg">
                <span>Browse Menus</span>
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
              <Link
                to="/register"
                className="btn btn-lg"
                style={{ background: 'rgba(255,255,255,0.12)', color: '#FFFFFF', borderColor: 'rgba(255,255,255,0.28)' }}
              >
                Create Account
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
