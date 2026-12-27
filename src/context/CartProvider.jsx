// Shared cart and live student orders
// Owner: 2410376

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import { CartContext } from "./cart-context.js";
import { useLocalStorage } from "../hooks/useLocalStorage.js";
import { useAuth } from "../hooks/useAuth.js";

import {
  placeOrders,
  subscribeToMyOrders,
} from "../services/orders.js";

const EMPTY_ORDERS = Object.freeze([]);

export function CartProvider({ children }) {
  const [cart, setCart] = useLocalStorage("campuseats-cart", []);
  const { user } = useAuth();
  const uid = user?.uid;

  const [orderState, setOrderState] = useState({
    uid: null,
    orders: [],
    error: null,
  });

  useEffect(() => {
    if (!uid) return;

    let active = true;

    const unsubscribe = subscribeToMyOrders(
      uid,
      (orders) => {
        if (active) {
          setOrderState({ uid, orders, error: null });
        }
      },
      (err) => {
        if (active) {
          setOrderState({
            uid,
            orders: [],
            error: err.message,
          });
        }
      }
    );

    return () => {
      active = false;
      unsubscribe();
    };
  }, [uid]);

  const hasCurrentOrders = Boolean(uid) && orderState.uid === uid;

  const orders = hasCurrentOrders
    ? orderState.orders
    : EMPTY_ORDERS;

  const ordersError = hasCurrentOrders
    ? orderState.error
    : null;

  const ordersLoading = Boolean(uid) && !hasCurrentOrders;

  const addToCart = useCallback(
    (item, vendorId, vendorName) => {
      const cartItem = {
        ...item,
        vendorId: vendorId ?? item.vendorId,
        vendorName: vendorName ?? item.vendorName,
      };

      setCart((previous) => {
        const existing = previous.find(
          (line) => line.item.id === cartItem.id
        );

        if (existing) {
          return previous.map((line) =>
            line.item.id === cartItem.id
              ? { ...line, qty: line.qty + 1 }
              : line
          );
        }

        return [...previous, { item: cartItem, qty: 1 }];
      });
    },
    [setCart]
  );

  const changeQty = useCallback(
    (itemId, delta) => {
      setCart((previous) =>
        previous
          .map((line) =>
            line.item.id === itemId
              ? { ...line, qty: line.qty + delta }
              : line
          )
          .filter((line) => line.qty > 0)
      );
    },
    [setCart]
  );

  const removeFromCart = useCallback(
    (itemId) => {
      setCart((previous) =>
        previous.filter((line) => line.item.id !== itemId)
      );
    },
    [setCart]
  );

  const placeOrder = useCallback(
    async (details) => {
      await placeOrders(user, cart, details);

      // Clear only after every order has saved successfully.
      setCart([]);
    },
    [user, cart, setCart]
  );

  const { count, total } = useMemo(
    () => ({
      count: cart.reduce(
        (sum, line) => sum + line.qty,
        0
      ),
      total: cart.reduce(
        (sum, line) => sum + line.item.price * line.qty,
        0
      ),
    }),
    [cart]
  );

  const value = useMemo(
    () => ({
      cart,
      orders,
      ordersLoading,
      ordersError,
      count,
      total,
      addToCart,
      changeQty,
      removeFromCart,
      placeOrder,
    }),
    [
      cart,
      orders,
      ordersLoading,
      ordersError,
      count,
      total,
      addToCart,
      changeQty,
      removeFromCart,
      placeOrder,
    ]
  );

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}