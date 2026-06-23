import { useState, useEffect } from 'react';

function withProtocol(url) {
  if (!url.startsWith('http://') && !url.startsWith('https://')) return `http://${url}`;
  return url;
}

const USER_SERVICE = withProtocol(import.meta.env.VITE_USER_SERVICE_URL || 'localhost:3001');
const CART_SERVICE = withProtocol(import.meta.env.VITE_CART_SERVICE_URL || 'localhost:3002');

export function useCheckoutData(userId, cartId) {
  const [state, setState] = useState({
    user: null,
    cart: null,
    loading: true,
    error: null,
    requestCount: 0,
    receivedBytes: { user: 0, cart: 0 },
  });

  useEffect(() => {
    let cancelled = false;

    async function fetchAll() {
      setState(s => ({ ...s, loading: true, error: null }));

      try {
        const [userRes, cartRes] = await Promise.all([
          fetch(`${USER_SERVICE}/users/${userId}`),
          fetch(`${CART_SERVICE}/carts/${cartId}`),
        ]);

        // Read as text first to measure raw byte size before parsing
        const [userText, cartText] = await Promise.all([
          userRes.text(),
          cartRes.text(),
        ]);

        if (cancelled) return;

        if (!userRes.ok) throw new Error(`User Service: ${userRes.status}`);
        if (!cartRes.ok) throw new Error(`Cart Service: ${cartRes.status}`);

        setState({
          user: JSON.parse(userText),
          cart: JSON.parse(cartText),
          loading: false,
          error: null,
          requestCount: 2,
          receivedBytes: {
            user: new TextEncoder().encode(userText).length,
            cart: new TextEncoder().encode(cartText).length,
          },
        });
      } catch (err) {
        if (!cancelled) setState(s => ({ ...s, loading: false, error: err.message }));
      }
    }

    fetchAll();
    return () => { cancelled = true; };
  }, [userId, cartId]);

  return state;
}
