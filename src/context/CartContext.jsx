import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api from '../api/axios';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [cartCount, setCartCount] = useState(0);
  const [loading, setLoading] = useState(false);

  const refreshCart = useCallback(async () => {
    if (!isAuthenticated) {
      setCartCount(0);
      return null;
    }
    setLoading(true);
    try {
      const res = await api.get('/cart');
      const cart = res.data;
      const count = (cart?.cartItems || []).reduce((sum, item) => sum + (item.quantity || 0), 0);
      setCartCount(count);
      return cart;
    } catch {
      setCartCount(0);
      return null;
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  const addToCart = useCallback(async (bookId, quantity = 1) => {
    await api.post('/cart/items', { bookId, quantity });
    await refreshCart();
  }, [refreshCart]);

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  const value = useMemo(() => ({
    cartCount,
    loading,
    refreshCart,
    addToCart,
  }), [cartCount, loading, refreshCart, addToCart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  return useContext(CartContext);
}
