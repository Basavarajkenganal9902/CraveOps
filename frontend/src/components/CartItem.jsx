import React from 'react';
import { Minus, Plus, Trash2 } from 'lucide-react';
import ImageWithFallback from './ImageWithFallback';
import { formatCurrency } from '../utils/format';

export default function CartItem({ item, onUpdateQuantity, onRemove }) {
  const lineTotal = Number(item.price) * item.quantity;

  return (
    <div className="cart-item-row">
      <div className="cart-item-thumb">
        <ImageWithFallback src={item.imageUrl} alt={item.name} fallbackLabel="Dish" />
      </div>

      <div className="cart-item-info">
        <div className="cart-item-name">{item.name}</div>
        <div className="cart-item-unit">{formatCurrency(item.price)} each</div>
      </div>

      <div className="cart-item-actions">
        <div className="qty-stepper">
          <button
            type="button"
            onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
            aria-label={`Decrease quantity of ${item.name}`}
          >
            <Minus size={14} aria-hidden="true" />
          </button>
          <span aria-live="polite">{item.quantity}</span>
          <button
            type="button"
            onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
            aria-label={`Increase quantity of ${item.name}`}
          >
            <Plus size={14} aria-hidden="true" />
          </button>
        </div>

        <strong style={{ minWidth: 68, textAlign: 'right', fontSize: '0.96rem' }}>
          {formatCurrency(lineTotal)}
        </strong>

        <button
          type="button"
          className="icon-btn"
          onClick={() => onRemove(item.id)}
          aria-label={`Remove ${item.name} from cart`}
        >
          <Trash2 size={16} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
