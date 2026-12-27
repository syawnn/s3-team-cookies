// Feature: Queue Estimator
// Owner: 2417740
import { useEffect, useState } from "react";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { db } from "../../firebase.js";

export function useQueueEstimator(vendorId, prepMinutes = 5) {
  const [openOrdersCount, setOpenOrdersCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [fromCache, setFromCache] = useState(false);
  const [hasPendingWrites, setHasPendingWrites] = useState(false);

  useEffect(() => {
    if (!vendorId) return;

    const q = query(
      collection(db, "orders"),
      where("vendorId", "==", vendorId),
      where("status", "in", ["placed", "pending", "preparing"]),
    );

    // includeMetadataChanges: lets us detect offline cache & pending writes
    const unsubscribe = onSnapshot(
      q,
      { includeMetadataChanges: true },
      (snapshot) => {
        setOpenOrdersCount(snapshot.size);
        setFromCache(snapshot.metadata.fromCache);
        setHasPendingWrites(snapshot.metadata.hasPendingWrites);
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

  return {
    openOrdersCount,
    estimatedMinutes,
    loading,
    fromCache,
    hasPendingWrites,
  };
}
