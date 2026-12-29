import React from 'react';
import { Link } from 'react-router-dom';
import { Star, Clock, ShoppingBag } from 'lucide-react';
import ImageWithFallback from './ImageWithFallback';
import { formatCurrency } from '../utils/format';

export default function RestaurantCard({ restaurant }) {
  const open = Boolean(restaurant.isAvailable);

  return (
    <Link to={`/restaurants/${restaurant.id}`} className="restaurant-card" aria-label={`View menu for ${restaurant.name}`}>
      <div className="restaurant-card-media">
        <ImageWithFallback
          src={restaurant.imageUrl}
          alt={restaurant.name}
          fallbackLabel={restaurant.cuisineType}
        />
        <div className="restaurant-card-badges">
          <span className={`badge ${open ? 'badge-success' : 'badge-neutral'}`}>
            {open ? 'Open now' : 'Closed'}
          </span>
          <span className="rating-pill">
            <Star size={13} fill="#C87558" color="#C87558" aria-hidden="true" />
            <span>{Number(restaurant.rating || 4.5).toFixed(1)}</span>
          </span>
        </div>
      </div>

      <div className="restaurant-card-body">
        <span className="restaurant-card-cuisine">{restaurant.cuisineType}</span>
        <h3 className="restaurant-card-title">{restaurant.name}</h3>
        <p className="restaurant-card-desc">
          {restaurant.description || `Freshly prepared ${restaurant.cuisineType} specialties delivered with care.`}
        </p>

        <div className="restaurant-card-meta">
          <span className="meta-item">
            <Clock size={14} aria-hidden="true" />
            <span>{restaurant.deliveryTimeMin}–{restaurant.deliveryTimeMax} min</span>
          </span>
          <span className="meta-item">
            <ShoppingBag size={14} aria-hidden="true" />
            <span>Min {formatCurrency(restaurant.minOrderAmount)}</span>
          </span>
        </div>
      </div>
    </Link>
  );
}
