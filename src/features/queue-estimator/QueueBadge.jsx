// Feature: Queue Estimator
// Owner: 2417740
import { useEffect } from "react";
import { useQueueEstimator } from "./useQueueEstimator.js";

export default function QueueBadge({ vendorId, prepMinutes }) {
  const {
    openOrdersCount,
    estimatedMinutes,
    loading,
    error,
    fromCache,
    hasPendingWrites,
  } = useQueueEstimator(vendorId, prepMinutes);

  useEffect(() => {
    fetch("/data/queue-estimator.json")
      .then((res) => res.json())
      .catch(() => {});
  }, []);

  if (loading) {
    return <p className="muted">Checking queue…</p>;
  }

  if (error) {
    return (
      <p className="muted" role="status">
        Queue estimate is currently unavailable.
      </p>
    );
  }

  return (
    <div
      className="card"
      style={{ margin: "0.75rem 0", padding: "0.75rem 1rem" }}
    >
      <strong>Estimated wait: about {estimatedMinutes} minutes</strong>
      <p className="muted" style={{ margin: "0.25rem 0 0" }}>
        {openOrdersCount} order(s) ahead of you · ~{prepMinutes || 5} mins per
        order
      </p>
      {fromCache && (
        <p className="cache-note">Saved copy from your last visit.</p>
      )}
      {hasPendingWrites && (
        <small className="pending-note">Waiting to send</small>
      )}
    </div>
  );
}
