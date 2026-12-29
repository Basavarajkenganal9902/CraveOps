import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, Utensils, X } from 'lucide-react';
import api from '../services/api';
import useDocumentTitle from '../hooks/useDocumentTitle';
import useDebounce from '../hooks/useDebounce';
import RestaurantCard from '../components/RestaurantCard';
import FoodCard from '../components/FoodCard';
import Loading from '../components/Loading';
import { useCart } from '../context/CartContext';

export default function Restaurants() {
  useDocumentTitle('Restaurants');
  const [searchParams, setSearchParams] = useSearchParams();
  const { addItem, items: cartItems, updateQuantity } = useCart();

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [cuisine, setCuisine] = useState(searchParams.get('cuisine') || '');
  const [openOnly, setOpenOnly] = useState(searchParams.get('available') === 'true');
  const [cuisines, setCuisines] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [matchingDishes, setMatchingDishes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const debouncedSearch = useDebounce(search, 250);

  useEffect(() => {
    api.get('/restaurants/cuisines')
      .then((res) => setCuisines(res.data || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    const params = { page: 0, size: 24 };
    if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
    if (cuisine) params.cuisine = cuisine;
    if (openOnly) params.available = true;

    const urlParams = {};
    if (debouncedSearch.trim()) urlParams.search = debouncedSearch.trim();
    if (cuisine) urlParams.cuisine = cuisine;
    if (openOnly) urlParams.available = 'true';
    setSearchParams(urlParams, { replace: true });

    const requests = [api.get('/restaurants', { params })];
    if (debouncedSearch.trim().length >= 2) {
      requests.push(api.get('/dishes/search', { params: { q: debouncedSearch.trim() } }));
    }

    Promise.all(requests)
      .then(([restRes, dishRes]) => {
        if (!active) return;
        setRestaurants(restRes.data?.content || []);
        setMatchingDishes(dishRes ? dishRes.data || [] : []);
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
  }, [debouncedSearch, cuisine, openOnly, setSearchParams]);

  const clearFilters = () => {
    setSearch('');
    setCuisine('');
    setOpenOnly(false);
  };

  const hasFilters = Boolean(search.trim() || cuisine || openOnly);
  const getCartQty = (dishId) => cartItems.find((i) => i.id === dishId)?.quantity || 0;

  const handleAddDish = async (dish) => {
    try {
      const res = await api.get(`/restaurants/${dish.restaurantId}`);
      addItem(res.data, dish, 1);
    } catch {
      // Ignore
    }
  };

  return (
    <div className="container page-enter" style={{ paddingBottom: '4rem' }}>
      <header className="page-header">
        <span className="eyebrow">Explore kitchens</span>
        <h1>Restaurants &amp; menus</h1>
        <p>Filter by cuisine, availability, or search for your favorite dish across all partner kitchens.</p>
      </header>

      <search>
        <div className="filter-bar">
          <div className="filter-search">
            <Search size={18} className="filter-search-icon" aria-hidden="true" />
            <label htmlFor="restaurant-search" className="visually-hidden">Search restaurants or dishes</label>
            <input
              id="restaurant-search"
              type="search"
              className="form-input"
              placeholder="Search restaurants, cuisines, or dishes…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', minWidth: 190 }}>
            <label htmlFor="cuisine-filter" className="visually-hidden">Filter by cuisine</label>
            <SlidersHorizontal size={16} color="var(--text-muted)" aria-hidden="true" />
            <select
              id="cuisine-filter"
              className="form-select"
              value={cuisine}
              onChange={(e) => setCuisine(e.target.value)}
            >
              <option value="">All cuisines</option>
              {cuisines.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <label className="checkbox-row" style={{ whiteSpace: 'nowrap' }}>
            <input
              type="checkbox"
              checked={openOnly}
              onChange={(e) => setOpenOnly(e.target.checked)}
            />
            <span>Open now only</span>
          </label>

          {hasFilters && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={clearFilters}>
              <X size={15} aria-hidden="true" />
              <span>Clear</span>
            </button>
          )}
        </div>
      </search>

      {error && (
        <div className="alert alert-error" role="alert">
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <Loading variant="cards" message="Searching restaurants..." />
      ) : restaurants.length === 0 ? (
        <div className="empty-state">
          <span className="empty-state-icon"><Utensils size={24} /></span>
          <h3>No matching restaurants</h3>
          <p>Try widening your search query or clearing the selected filters.</p>
          {hasFilters && (
            <button type="button" className="btn btn-secondary" onClick={clearFilters}>
              Clear all filters
            </button>
          )}
        </div>
      ) : (
        <>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: '1.15rem' }}>
            Showing {restaurants.length} restaurant{restaurants.length === 1 ? '' : 's'}
            {cuisine ? ` in ${cuisine}` : ''}
          </p>
          <div className="card-grid-3">
            {restaurants.map((restaurant) => (
              <RestaurantCard key={restaurant.id} restaurant={restaurant} />
            ))}
          </div>
        </>
      )}

      {!loading && matchingDishes.length > 0 && (
        <section style={{ marginTop: '3.5rem' }}>
          <div className="section-header" style={{ marginBottom: '1.25rem' }}>
            <div>
              <span className="eyebrow">Matching dishes</span>
              <h2 className="section-title" style={{ fontSize: '1.6rem' }}>
                Dishes matching &ldquo;{debouncedSearch.trim()}&rdquo;
              </h2>
            </div>
          </div>
          <div className="card-grid-4">
            {matchingDishes.map((dish) => (
              <FoodCard
                key={dish.id}
                item={dish}
                showRestaurantLink
                restaurantOpen={dish.restaurantAvailable}
                quantityInCart={getCartQty(dish.id)}
                onAdd={handleAddDish}
                onUpdateQty={updateQuantity}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
