import React from 'react';
import { Plus, Minus, Leaf, Sparkles } from 'lucide-react';
import ImageWithFallback from './ImageWithFallback';
import { formatCurrency } from '../utils/format';

export default function FoodCard({
  item,
  restaurantName,
  horizontal = false,
  quantityInCart = 0,
  onAdd,
  onUpdateQty,
  restaurantOpen = true,
  showRestaurantLink = false,
}) {
  const canOrder = Boolean(item.isAvailable) && Boolean(restaurantOpen);

  return (
    <article
      className={`food-card ${horizontal ? 'food-card-horizontal' : ''} ${!canOrder ? 'food-card-unavailable' : ''}`}
    >
      <div className="food-card-media">
        <ImageWithFallback
          src={item.imageUrl}
          alt={item.name}
          fallbackLabel={item.categoryName || 'Dish'}
        />
      </div>

      <div className="food-card-body">
        <div className="food-card-top">
          <div>
            {showRestaurantLink && (restaurantName || item.restaurantName) && (
              <div className="food-card-restaurant">{restaurantName || item.restaurantName}</div>
            )}
            <h3 className="food-card-title">{item.name}</h3>
          </div>
          <div style={{ display: 'flex', gap: '0.35rem', flexShrink: 0, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
            {item.isVegetarian && (
              <span className="badge badge-success" title="Vegetarian">
                <Leaf size={11} aria-hidden="true" /> Veg
              </span>
            )}
            {item.isPopular && (
              <span className="badge badge-terracotta">
                <Sparkles size={11} aria-hidden="true" /> Popular
              </span>
            )}
          </div>
        </div>

        {item.description && <p className="food-card-desc">{item.description}</p>}

        <div className="food-card-footer">
          <span className="food-price">{formatCurrency(item.price)}</span>

          {!item.isAvailable ? (
            <span className="badge badge-neutral">Unavailable</span>
          ) : !restaurantOpen ? (
            <span className="badge badge-neutral">Kitchen closed</span>
          ) : quantityInCart > 0 && onUpdateQty ? (
            <div className="qty-stepper" aria-label={`Quantity for ${item.name}`}>
              <button
                type="button"
                onClick={() => onUpdateQty(item.id, quantityInCart - 1)}
                aria-label={`Decrease quantity of ${item.name}`}
              >
                <Minus size={14} aria-hidden="true" />
              </button>
              <span aria-live="polite">{quantityInCart}</span>
              <button
                type="button"
                onClick={() => onUpdateQty(item.id, quantityInCart + 1)}
                aria-label={`Increase quantity of ${item.name}`}
              >
                <Plus size={14} aria-hidden="true" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => onAdd?.(item)}
            >
              <Plus size={15} aria-hidden="true" />
              <span>Add</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
