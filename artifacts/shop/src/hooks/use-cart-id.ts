import { useState, useEffect } from 'react';

const CART_KEY = 'lumen_cart_id';

export function useCartId() {
  const [cartId, setCartIdState] = useState<string | null>(() => {
    return localStorage.getItem(CART_KEY);
  });

  const setCartId = (id: string) => {
    localStorage.setItem(CART_KEY, id);
    setCartIdState(id);
  };

  const clearCartId = () => {
    localStorage.removeItem(CART_KEY);
    setCartIdState(null);
  };

  return { cartId, setCartId, clearCartId };
}
