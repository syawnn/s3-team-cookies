// Feature: Queue Estimator
// Owner: 2417740
import { useQueueEstimator } from "./useQueueEstimator.js";

export default function QueueBadge({ vendorId, prepMinutes }) {
  const { openOrdersCount, estimatedMinutes, loading } = useQueueEstimator(
    vendorId,
    prepMinutes
  );

  if (loading) return <p className="muted">Checking queue...</p>;

  return (
    <div className="card" style={{ margin: "0.75rem 0", padding: "0.75rem 1rem" }}>
      <strong>Estimated wait: about {estimatedMinutes} minutes</strong>
      <p className="muted" style={{ margin: "0.25rem 0 0" }}>
        {openOrdersCount} order(s) ahead of you · ~{prepMinutes || 5} mins per order
      </p>
    </div>
  );
}