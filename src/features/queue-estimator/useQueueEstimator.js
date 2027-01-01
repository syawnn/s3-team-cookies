// Feature: Queue Estimator
// Owner: 2417740

import { useEffect, useState } from "react";
import {
  collection,
  onSnapshot,
  query,
  where,
} from "firebase/firestore";
import { db } from "../../firebase.js";

export function useQueueEstimator(vendorId, prepMinutes = 5) {
  const [openOrdersCount, setOpenOrdersCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [fromCache, setFromCache] = useState(false);
  const [hasPendingWrites, setHasPendingWrites] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!vendorId) {
      setLoading(false);
      return;
    }

    const queueQuery = query(
      collection(db, "vendors", vendorId, "queueEntries"),
      where("status", "in", ["Received", "Preparing"])
    );

    // includeMetadataChanges: lets us detect offline cache & pending writes
    const unsubscribe = onSnapshot(
      queueQuery,
      { includeMetadataChanges: true },
      (snapshot) => {
        setError("");
        setOpenOrdersCount(snapshot.size);
        setFromCache(snapshot.metadata.fromCache);
        setHasPendingWrites(snapshot.metadata.hasPendingWrites);
        setLoading(false);
        setError(null);
      },
      (err) => {
        setError(err.message || "Could not load the queue.");
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [vendorId]);

  const minutes = Number(prepMinutes);
  const minutesPerOrder = Number.isFinite(minutes) && minutes > 0 ? minutes : 5;
  const estimatedMinutes = (openOrdersCount + 1) * minutesPerOrder;

  return {
    openOrdersCount,
    estimatedMinutes,
    loading,
    error,
    fromCache,
    hasPendingWrites,
  };
}