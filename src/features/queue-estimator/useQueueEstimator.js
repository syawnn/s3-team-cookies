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
  const [state, setState] = useState({
    vendorId: null,
    count: 0,
    error: null,
  });

  useEffect(() => {
    if (!vendorId) return;

    let active = true;

    const queueQuery = query(
      collection(db, "vendors", vendorId, "queueEntries"),
      where("status", "in", ["Received", "Preparing"])
    );

    const unsubscribe = onSnapshot(
      queueQuery,
      (snapshot) => {
        if (!active) return;

        setState({
          vendorId,
          count: snapshot.size,
          error: null,
        });
      },
      (err) => {
        if (!active) return;

        setState({
          vendorId,
          count: 0,
          error: err.message,
        });
      }
    );

    return () => {
      active = false;
      unsubscribe();
    };
  }, [vendorId]);

  const current = state.vendorId === vendorId;
  const loading = Boolean(vendorId) && !current;
  const openOrdersCount = current ? state.count : 0;
  const error = current ? state.error : null;

  const minutes = Number(prepMinutes);
  const minutesPerOrder =
    Number.isFinite(minutes) && minutes > 0 ? minutes : 5;

  const estimatedMinutes =
    (openOrdersCount + 1) * minutesPerOrder;

  return {
    openOrdersCount,
    estimatedMinutes,
    minutesPerOrder,
    loading,
    error,
  };
}