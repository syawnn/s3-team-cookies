// Feature: Queue Estimator
// Owner: 2417740
import { useEffect, useState } from "react";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { db } from "../../firebase.js";

export function useQueueEstimator(vendorId, prepMinutes = 5) {
  const [openOrdersCount, setOpenOrdersCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!vendorId) return;

    const q = query(
      collection(db, "orders"),
      where("vendorId", "==", vendorId),
      where("status", "in", ["placed", "pending", "preparing"]),
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        setOpenOrdersCount(snapshot.size);
        setLoading(false);
      },
      (err) => {
        console.error("Queue estimator error:", err);
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, [vendorId]);

  const estimatedMinutes = (openOrdersCount + 1) * Number(prepMinutes || 5);

  return { openOrdersCount, estimatedMinutes, loading };
}
