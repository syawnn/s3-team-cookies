// Shared admin: café application approval
// Owner: 2410376

import { useEffect, useState } from "react";
import {
  approveVendorApplication,
  subscribeToPendingShops,
} from "../services/vendorApplications.js";

import "./PendingShopApplications.css";

function PendingShopApplications() {
  const [pending, setPending] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [savingId, setSavingId] = useState(null);
  const [message, setMessage] = useState("");
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    let active = true;

    const unsubscribe = subscribeToPendingShops(
      (shops) => {
        if (!active) return;

        setPending(shops);
        setLoadError("");
        setLoading(false);
      },
      (err) => {
        if (!active) return;

        setLoadError(err.message);
        setLoading(false);
      }
    );

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  async function handleApprove(shop) {
    if (savingId) return;

    setSavingId(shop.id);
    setMessage("");
    setSaveError("");

    try {
      await approveVendorApplication(shop.id);
      setMessage(
        `${shop.name} approved. Its owner now has vendor access.`
      );
    } catch (err) {
      setSaveError(err.message);
    } finally {
      setSavingId(null);
    }
  }

  return (
    <section className="pending-applications">
      <div className="pending-applications-heading">
        <div>
          <h2>Café applications</h2>
          <p className="muted">
            Review applications before cafés appear publicly.
          </p>
        </div>

        {!loading && !loadError && (
          <span className="pending-applications-count">
            {pending.length} pending
          </span>
        )}
      </div>

      {loading && <p>Loading applications…</p>}
      {loadError && <p role="alert">{loadError}</p>}
      {saveError && <p role="alert">{saveError}</p>}
      {message && <p role="status">{message}</p>}

      {!loading && !loadError && pending.length === 0 && (
        <div className="card pending-empty">
          <p>No café applications are waiting for approval.</p>
        </div>
      )}

      {!loadError && (
        <ul className="pending-applications-list">
          {pending.map((shop) => (
            <li className="card pending-shop-card" key={shop.id}>
              <div className="pending-shop-details">
                <h3>{shop.name}</h3>
                <p>{shop.location}</p>
                <p className="muted">{shop.openHours}</p>

                <p className="pending-owner">
                  Applicant UID: <code>{shop.ownerUid}</code>
                </p>
              </div>

              <button
                type="button"
                className="btn"
                disabled={savingId !== null}
                onClick={() => handleApprove(shop)}
              >
                {savingId === shop.id
                  ? "Approving…"
                  : "Approve café"}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default PendingShopApplications;