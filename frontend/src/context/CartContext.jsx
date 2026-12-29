import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useToast } from './ToastContext';

const CartContext = createContext(null);
const CART_KEY = 'craveops_cart';
const TAX_RATE = 0.05;

function loadCart() {
  try {
    const raw = localStorage.getItem(CART_KEY);
    if (!raw) return { restaurant: null, items: [] };
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.items)) return { restaurant: null, items: [] };
    return parsed;
  } catch {
    return { restaurant: null, items: [] };
  }
}

export function CartProvider({ children }) {
  const [cart, setCart] = useState(loadCart);
  const toast = useToast();

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  const addItem = useCallback((restaurant, menuItem, quantity = 1) => {
    if (!menuItem?.isAvailable) {
      toast.error('This dish is currently unavailable.');
      return { ok: false };
    }
    if (restaurant && restaurant.isAvailable === false) {
      toast.error(`${restaurant.name} is currently closed.`);
      return { ok: false };
    }

    let replaced = false;
    setCart((prev) => {
      if (prev.restaurant && prev.restaurant.id !== restaurant.id && prev.items.length > 0) {
        replaced = true;
        return {
          restaurant: {
            id: restaurant.id,
            name: restaurant.name,
            imageUrl: restaurant.imageUrl,
            deliveryFee: Number(restaurant.deliveryFee ?? 0),
            minOrderAmount: Number(restaurant.minOrderAmount ?? 0),
          },
          items: [
            {
              id: menuItem.id,
              name: menuItem.name,
              price: Number(menuItem.price),
              imageUrl: menuItem.imageUrl,
              isAvailable: true,
              quantity,
            },
          ],
        };
      }

      const existing = prev.items.find((i) => i.id === menuItem.id);
      const nextItems = existing
        ? prev.items.map((i) =>
            i.id === menuItem.id ? { ...i, quantity: Math.min(i.quantity + quantity, 50) } : i
          )
        : [
            ...prev.items,
            {
              id: menuItem.id,
              name: menuItem.name,
              price: Number(menuItem.price),
              imageUrl: menuItem.imageUrl,
              isAvailable: true,
              quantity,
            },
          ];

      return {
        restaurant: {
          id: restaurant.id,
          name: restaurant.name,
          imageUrl: restaurant.imageUrl,
          deliveryFee: Number(restaurant.deliveryFee ?? 0),
          minOrderAmount: Number(restaurant.minOrderAmount ?? 0),
        },
        items: nextItems,
      };
    });

    if (replaced) {
      toast.info(`Started a new cart from ${restaurant.name}.`);
    } else {
      toast.success(`Added ${menuItem.name} to your cart.`);
    }
    return { ok: true, replaced };
  }, [toast]);

  const updateQuantity = useCallback((menuItemId, quantity) => {
    setCart((prev) => {
      if (quantity <= 0) {
        const remaining = prev.items.filter((i) => i.id !== menuItemId);
        return { restaurant: remaining.length ? prev.restaurant : null, items: remaining };
      }
      return {
        ...prev,
        items: prev.items.map((i) =>
          i.id === menuItemId ? { ...i, quantity: Math.min(quantity, 50) } : i
        ),
      };
    });
  }, []);

  const removeItem = useCallback((menuItemId) => {
    setCart((prev) => {
      const remaining = prev.items.filter((i) => i.id !== menuItemId);
      return { restaurant: remaining.length ? prev.restaurant : null, items: remaining };
    });
  }, []);

  const clearCart = useCallback(() => {
    setCart({ restaurant: null, items: [] });
  }, []);

  const totals = useMemo(() => {
    const subtotal = cart.items.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);
    const deliveryFee = cart.items.length && cart.restaurant ? Number(cart.restaurant.deliveryFee ?? 0) : 0;
    const taxAmount = Math.round(subtotal * TAX_RATE * 100) / 100;
    const totalAmount = subtotal + deliveryFee + taxAmount;
    const itemCount = cart.items.reduce((sum, item) => sum + item.quantity, 0);
    const minOrderAmount = cart.restaurant ? Number(cart.restaurant.minOrderAmount ?? 0) : 0;
    return {
      subtotal,
      deliveryFee,
      taxAmount,
      totalAmount,
      itemCount,
      minOrderAmount,
      meetsMinimum: subtotal >= minOrderAmount,
    };
  }, [cart]);

  const value = {
    restaurant: cart.restaurant,
    items: cart.items,
    ...totals,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
