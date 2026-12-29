import { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext(null);
const CART_KEY = 'zaykaos_cart';

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(CART_KEY)) || [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  }, [items]);

  const addItem = (product, quantity = 1, variant = null, addons = []) => {
    setItems(prev => {
      const key = `${product.id}-${variant?.id || 'default'}`;
      const existing = prev.find(i => i.key === key);
      const amount = Math.max(1, Number(quantity) || 1);
      if (existing) {
        return prev.map(i => i.key === key ? { ...i, quantity: Number(i.quantity) + amount } : i);
      }
      return [...prev, {
        key,
        product,
        variant,
        addons,
        quantity: amount,
        price: Number(variant?.price ?? product.basePrice) || 0,
      }];
    });
  };

  const removeItem = (key) => setItems(prev => prev.filter(i => i.key !== key));

  const updateQuantity = (key, quantity) => {
    const amount = Math.floor(Number(quantity));
    if (!Number.isFinite(amount) || amount <= 0) return removeItem(key);
    setItems(prev => prev.map(i => i.key === key ? { ...i, quantity: amount } : i));
  };

  const clearCart = () => setItems([]);

  const total = items.reduce((sum, i) => {
    const addonsTotal = i.addons?.reduce((subtotal, addon) => subtotal + (Number(addon.price) || 0), 0) || 0;
    return sum + ((Number(i.price) || 0) + addonsTotal) * (Number(i.quantity) || 0);
  }, 0);

  const count = items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <CartContext.Provider value={{ items, addItem, removeItem, updateQuantity, clearCart, total, count }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
