// Shared vendor dashboard
// Owner: 2410376

import { useState } from "react";
import { Link } from "react-router";
import { doc, updateDoc } from "firebase/firestore";

import { db } from "../firebase.js";
import { useAuth } from "../hooks/useAuth.js";
import { useVendors } from "../hooks/useVendors.js";

import { Loading, ErrorMessage } from "../components/Status.jsx";
import VendorOrders from "../components/VendorOrders.jsx";

import PrepTimeEditor from "../features/queue-estimator/PrepTimeEditor.jsx";
import VendorInsights from "../features/vendorInsights/VendorInsights.jsx";
import HalalAllergenEditor from "../features/halal-allergens/HalalAllergenEditor.jsx";
import RatingsSection from "../features/ratings/RatingsSection.jsx";

import "./DashboardPage.css";
import MenuManager from "../components/MenuManager.jsx";

function DashboardPage() {
  const { user } = useAuth();
  const { vendors, loading, error, reload } = useVendors();

  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  const vendor = vendors.find(
    (shop) => shop.ownerUid === user?.uid
  );

  async function handleOpenChange(event) {
    const isOpen = event.target.checked;

    setSaving(true);
    setSaveError("");

    try {
      await updateDoc(doc(db, "vendors", vendor.id), {
        isOpen,
      });
    } catch (err) {
      setSaveError(
        `Could not update opening status: ${err.message}`
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <Loading />;
  }

  if (error) {
    return <ErrorMessage message={error} onRetry={reload} />;
  }

  if (!vendor) {
    return (
      <section className="card">
        <h2 className="section-title">Vendor dashboard</h2>

        <p>
          No approved café is linked to this account. Ask the setup
          lead to check your café’s ownerUid.
        </p>
      </section>
    );
  }

  return (
    <section className="vendor-dashboard">
      <div className="card dashboard-overview">
        <div>
          <p className="dashboard-eyebrow">
            YOUR CAFÉ WORKSPACE
          </p>

          <h2 className="section-title">{vendor.name}</h2>

          <p className="muted dashboard-location">
            {vendor.location} · {vendor.openHours}
          </p>

          <Link
            className="dashboard-view-link"
            to={`/vendor/${vendor.id}`}
          >
            View café page →
          </Link>
        </div>

        <label className="dashboard-open-toggle">
          <input
            type="checkbox"
            checked={vendor.isOpen === true}
            disabled={saving}
            onChange={handleOpenChange}
          />

          <span>
            {vendor.isOpen
              ? "Open for orders"
              : "Currently closed"}
          </span>
        </label>

        {saveError && <p role="alert">{saveError}</p>}
      </div>

      <VendorOrders
        key={`orders-${vendor.id}-${user.uid}`}
        ownerUid={user.uid}
        vendorId={vendor.id}
      />

      <MenuManager key={vendor.id} vendor={vendor} />

      <section className="card">
        <h3>Preparation time</h3>

        <PrepTimeEditor
          key={vendor.id}
          vendorId={vendor.id}
          currentPrepMinutes={vendor.prepMinutes}
        />
      </section>

      <VendorInsights
        key={`insights-${vendor.id}`}
        vendorId={vendor.id}
        vendorName={vendor.name}
      />

      <section className="card dashboard-allergens">
  <div className="dashboard-allergens-heading">
    <div>
      <h3>Halal &amp; Allergens</h3>
      <p className="muted">
        Select a menu item to update its information.
      </p>
    </div>

    <span className="dashboard-item-count">
      {vendor.menu.length} items
    </span>
  </div>

  {vendor.menu.length === 0 ? (
    <p>No menu items yet.</p>
  ) : (
    <div className="dashboard-allergen-list">
      {vendor.menu.map((item) => (
        <details className="dashboard-allergen-item" key={item.id}>
          <summary>
            <span className="dashboard-allergen-name">
              <strong>{item.name}</strong>
              <span>
                {item.allergens?.length ?? 0} allergens recorded
              </span>
            </span>
          </summary>

          <div className="dashboard-allergen-content">
            <HalalAllergenEditor
              item={item}
              vendorId={vendor.id}
            />
          </div>
        </details>
      ))}
    </div>
  )}
</section>

      <RatingsSection
        key={`reviews-${vendor.id}`}
        vendorId={vendor.id}
      />
    </section>
  );
}

export default DashboardPage;