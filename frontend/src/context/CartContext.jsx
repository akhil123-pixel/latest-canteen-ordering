import React, { createContext, useState, useContext, useEffect } from 'react';

export const CartContext = createContext();

export function CartProvider({ children }) {
  const [cart, setCart] = useState(() => {
    try {
        const stored = localStorage.getItem('kmitCanteen_cart');
        return stored ? JSON.parse(stored) : [];
    } catch {
        return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('kmitCanteen_cart', JSON.stringify(cart));
  }, [cart]);

  const addToCart = (product) => {
    setCart((prev) => {
      const existingItem = prev.find((item) => (item.id || item._id) === (product.id || product._id));
      if (existingItem) {
        return prev.map((item) =>
          (item.id || item._id) === (product.id || product._id)
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId) => {
    setCart((prev) => prev.filter((item) => (item.id || item._id) !== productId));
  };

  const updateQuantity = (productId, delta) => {
    setCart((prev) => {
      const item = prev.find(i => (i.id || i._id) === productId);
      if (!item) return prev;
      
      const newQuantity = item.quantity + delta;
      
      if (newQuantity <= 0) {
        return prev.filter(i => (i.id || i._id) !== productId);
      }
      
      return prev.map(i => 
        (i.id || i._id) === productId ? { ...i, quantity: newQuantity } : i
      );
    });
  };

  const clearCart = () => setCart([]);

  const cartTotal = cart.reduce((total, item) => total + (item.price || 0) * (item.quantity || 0), 0);
  const cartCount = cart.reduce((count, item) => count + (item.quantity || 0), 0);

  return (
    <CartContext.Provider value={{
      cart,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      cartTotal,
      cartCount
    }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
