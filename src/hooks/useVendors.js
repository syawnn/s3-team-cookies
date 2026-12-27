// Shared café data: Firestore shops and menus
// Owner: 2410376

import { useEffect, useState } from "react";
import {
  collection,
  onSnapshot,
  query,
  where,
} from "firebase/firestore";
import { db } from "../firebase.js";

export function useVendors() {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    let failed = false;
    let shops = [];

    const menus = new Map();
    const menuListeners = new Map();

    setLoading(true);
    setError(null);

    function handleError(err) {
      if (!active) return;

      failed = true;
      setError(err.message);
      setLoading(false);
    }

    function publishVendors() {
      if (!active || failed) return;

      // Wait until every café's menu has loaded.
      if (shops.some((shop) => !menus.has(shop.id))) return;

      const nextVendors = shops.map((shop) => ({
        ...shop,
        menu: menus.get(shop.id),
      }));

      nextVendors.sort((a, b) =>
        (a.name || "").localeCompare(b.name || "")
      );

      setVendors(nextVendors);
      setLoading(false);
    }

    const approvedShops = query(
      collection(db, "vendors"),
      where("approved", "==", true)
    );

    const stopShops = onSnapshot(
      approvedShops,
      (snapshot) => {
        if (!active || failed) return;

        shops = snapshot.docs.map((document) => ({
          ...document.data(),
          id: document.id,
        }));

        const currentIds = new Set(shops.map((shop) => shop.id));

        // Stop listening to cafés removed from the approved list.
        for (const [id, unsubscribe] of menuListeners) {
          if (!currentIds.has(id)) {
            unsubscribe();
            menuListeners.delete(id);
            menus.delete(id);
          }
        }

        for (const shop of shops) {
          if (menuListeners.has(shop.id)) continue;

          const stopMenu = onSnapshot(
            collection(db, "vendors", shop.id, "menu"),
            (menuSnapshot) => {
              if (!active || failed) return;

              const items = menuSnapshot.docs.map((document) => ({
                ...document.data(),
                id: document.id,
                vendorId: shop.id,
                vendorName: shop.name,
              }));

              items.sort((a, b) =>
                a.id.localeCompare(b.id, undefined, {
                  numeric: true,
                })
              );

              menus.set(shop.id, items);
              publishVendors();
            },
            handleError
          );

          menuListeners.set(shop.id, stopMenu);
        }

        publishVendors();
      },
      handleError
    );

    return () => {
      active = false;
      stopShops();

      for (const unsubscribe of menuListeners.values()) {
        unsubscribe();
      }
    };
  }, [reloadKey]);

  const reload = () => setReloadKey((current) => current + 1);

  return {
    vendors,
    loading,
    error,
    reload,
  };
}