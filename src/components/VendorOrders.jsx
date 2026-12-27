// Shared vendor dashboard: incoming orders
// Owner: 2410376

import { useEffect, useState } from "react";
import {
  STATUSES,
  subscribeToVendorOrders,
  updateOrderStatus,
} from "../services/orders.js";

function VendorOrders({ ownerUid, vendorId }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [savingId, setSavingId] = useState(null);
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    let active = true;

    const unsubscribe = subscribeToVendorOrders(
      ownerUid,
      (items) => {
        if (!active) return;

        setOrders(items);
        setError("");
        setLoading(false);
      },
      (err) => {
        if (!active) return;

        setError(err.message);
        setLoading(false);
      }
    );

    return () => {
      active = false;
      unsubscribe();
    };
  }, [ownerUid]);

  async function handleUpdate(orderId, nextStatus) {
    if (savingId) return;

    setSavingId(orderId);
    setSaveError("");

    try {
      await updateOrderStatus(orderId, nextStatus);
    } catch (err) {
      setSaveError(`Could not update order: ${err.message}`);
    } finally {
      setSavingId(null);
    }
  }

  const activeOrders = orders.filter(
    (order) =>
      order.vendorId === vendorId &&
      ["Received", "Preparing", "Ready"].includes(order.status)
  );

  return (
    <section className="card dashboard-orders">
      <h3>Incoming orders ({activeOrders.length})</h3>

      {loading && <p>Loading orders…</p>}
      {error && <p role="alert">{error}</p>}
      {saveError && <p role="alert">{saveError}</p>}

      {!loading && !error && activeOrders.length === 0 && (
        <p className="muted">No incoming orders yet.</p>
      )}

      {!error && (
        <ul className="cart-list">
          {activeOrders.map((order) => {
            const statusIndex = STATUSES.indexOf(order.status);
            const nextStatus = STATUSES[statusIndex + 1];

            return (
              <li key={order.id} className="cart-line">
                <div>
                  <p className="cart-name">
                    {order.studentName} · Pickup {order.pickupTime}
                  </p>

                  <p className="muted">
                    {(order.items || [])
                      .map((item) => `${item.qty}× ${item.name}`)
                      .join(", ")}
                  </p>

                  <p className="muted">
                    Mahallah {order.mahallah}
                    {" · "}
                    RM {Number(order.total).toFixed(2)}
                  </p>
                </div>

                <span className="tag">{order.status}</span>

                {nextStatus && (
                  <button
                    type="button"
                    className="btn btn-small"
                    disabled={savingId !== null}
                    onClick={() =>
                      handleUpdate(order.id, nextStatus)
                    }
                  >
                    {savingId === order.id
                      ? "Saving…"
                      : `Mark ${nextStatus}`}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export default VendorOrders;