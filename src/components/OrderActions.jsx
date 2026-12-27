// Shared student orders: change pickup time and cancel
// Owner: 2410376

import { useState } from "react";
import {
  cancelOrder,
  changePickupTime,
} from "../services/orders.js";
import { useOnlineStatus } from "../hooks/useOnlineStatus.js";

function OrderActions({ order }) {
  const [draft, setDraft] = useState({
    source: order.pickupTime,
    value: order.pickupTime,
  });

  const [action, setAction] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Follow live changes without overwriting an unchanged local draft.
  const time =
    draft.source === order.pickupTime
      ? draft.value
      : order.pickupTime;

  const busy = action !== null;
  const online = useOnlineStatus();

  async function handleSaveTime() {
    if (busy || !online) return;

    setError("");
    setMessage("");

    if (!time || time < "07:00" || time > "22:00") {
      setError("Pickup must be between 7:00 am and 10:00 pm.");
      return;
    }

    setAction("saving");

    try {
      await changePickupTime(order.id, time);
      setMessage("Pickup time updated.");
    } catch (err) {
      setError(`Could not change pickup time: ${err.message}`);
    } finally {
      setAction(null);
    }
  }

  async function handleCancel() {
    if (busy || !online) return;

    const confirmed = window.confirm(
      `Cancel your order from ${order.vendorName}?`
    );

    if (!confirmed) return;

    setError("");
    setMessage("");
    setAction("cancelling");

    try {
      await cancelOrder(order.id);
    } catch (err) {
      setError(`Could not cancel order: ${err.message}`);
    } finally {
      setAction(null);
    }
  }

  return (
    <div className="student-order-actions">
      <p className="order-actions-hint">
        {online
          ? "You can change or cancel this order before preparation starts."
          : "You are viewing a saved order. Connect to change the pickup time or cancel."}
      </p>

      <div className="order-actions-controls">
        <label htmlFor={`pickup-${order.id}`}>
          Pickup time
        </label>

        <input
          id={`pickup-${order.id}`}
          type="time"
          min="07:00"
          max="22:00"
          value={time}
          disabled={busy || !online}
          onChange={(event) =>
            setDraft({
              source: order.pickupTime,
              value: event.target.value,
            })
          }
        />

        <button
          type="button"
          className="order-action-save"
          disabled={busy || !online || time === order.pickupTime}
          onClick={handleSaveTime}
        >
          {action === "saving" ? "Saving…" : "Save time"}
        </button>

        <button
          type="button"
          className="order-action-cancel"
          disabled={busy || !online}
          onClick={handleCancel}
        >
          {action === "cancelling" ? "Cancelling…" : "Cancel order"}
        </button>
      </div>

      {error && <p role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}
    </div>
  );
}

export default OrderActions;