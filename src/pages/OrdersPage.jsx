// Shared student order tracking
// Owner: 2410376

import { Link } from "react-router";
import { useCart } from "../hooks/useCart.js";
import { Loading } from "../components/Status.jsx";
import { STATUSES } from "../services/orders.js";
import OrderActions from "../components/OrderActions.jsx";
import { useOnlineStatus } from "../hooks/useOnlineStatus.js";

import "./OrdersPage.css";



function formatPlacedTime(timestamp) {
  const date = timestamp?.toDate?.();
  
  if (!date) return "Syncing…";

  return date.toLocaleString("en-MY", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function OrdersPage() {
  const online = useOnlineStatus();
  const {
    orders,
    ordersLoading,
    ordersError,
  } = useCart();

  if (ordersLoading) {
    return <Loading />;
  }

  if (ordersError) {
    return (
      <p role="alert">
        Could not load orders: {ordersError}
      </p>
    );
  }

  return (
    <section className="student-orders">
      <h2 className="section-title">My orders</h2>

      <p className="muted">
        {online
          ? "Status updates appear here live."
          : "You are offline. Showing saved orders; statuses may be outdated."}
      </p>

      {orders.length === 0 ? (
        <p className="muted">
          No orders yet. <Link to="/">Browse vendors</Link>
        </p>
      ) : (
        <ul className="order-list">
          {orders.map((order) => {
            const currentIndex = STATUSES.indexOf(order.status);

            return (
              <li key={order.id} className="card student-order-card">
                <h3>
                  {order.vendorName} · pickup {order.pickupTime}
                </h3>

                <p className="student-order-items">
                  {(order.items || [])
                    .map((item) => `${item.qty}× ${item.name}`)
                    .join(", ")}
                </p>

                <p className="student-order-meta">
                  Placed {formatPlacedTime(order.createdAt)}
                  {" · "}
                  Mahallah {order.mahallah}
                </p>

                <p className="student-order-total">
                  RM {Number(order.total).toFixed(2)}
                </p>

                <ol
                  className="order-progress"
                  aria-label={`Order progress: ${order.status}`}
                >
                  {STATUSES.map((status, index) => {
                    const reached =
                      currentIndex >= 0 && index <= currentIndex;

                    const current = index === currentIndex;

                    return (
                      <li
                        key={status}
                        className={
                          reached
                            ? "order-progress-step is-reached"
                            : "order-progress-step"
                        }
                        aria-current={current ? "step" : undefined}
                      >
                        {status}
                      </li>
                    );
                  })}
                </ol>

                {order.status === "Received" && (
                  <OrderActions key={order.id} order={order} />
                )}

                {currentIndex === -1 && (
                  <p className="muted">
                    Current status: {order.status || "Unknown"}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export default OrdersPage;