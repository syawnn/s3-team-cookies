
import { Link, useParams } from "react-router";

import { useVendors } from "../hooks/useVendors.js";
import { useAuth } from "../hooks/useAuth.js";

import MenuList from "../components/MenuList.jsx";

import {
  Loading,
  ErrorMessage
} from "../components/Status.jsx";

// Existing Queue Estimator feature
import QueueBadge from "../features/queue-estimator/QueueBadge.jsx";
import PrepTimeEditor from "../features/queue-estimator/PrepTimeEditor.jsx";

// New Halal & Allergen feature
import HalalAllergenEditor from "../features/halal-allergens/HalalAllergenEditor.jsx";

function VendorPage() {
  const { id } = useParams();

  const { user } = useAuth();

  const {
    vendors,
    loading,
    error,
    reload
  } = useVendors();

  if (loading) return <Loading />;

  if (error) {
    return (
      <ErrorMessage
        message={error}
        onRetry={reload}
      />
    );
  }

  // Find the selected vendor.
  const vendor = vendors.find((v) => v.id === id);

  if (!vendor) {
    return (
      <section>
        <h2 className="section-title">
          Vendor not found
        </h2>

        <p className="muted">
          There is no vendor called "{id}".
          <Link to="/"> Back to vendors</Link>
        </p>
      </section>
    );
  }

  // Check whether the logged-in user owns this shop.
  const isVendorOwner =
    user?.uid && user.uid === vendor.ownerUid;

  return (
    <section>

      {/* Back to vendors */}
      <p>
        <Link to="/">← All vendors</Link>
      </p>

      {/* Vendor Information */}
      <h2 className="section-title">
        {vendor.name}
      </h2>

      <p className="muted">
        {vendor.location} · {vendor.openHours}
      </p>

      {/* ================================= */}
      {/* EXISTING FEATURE: QUEUE ESTIMATOR */}
      {/* ================================= */}

      <QueueBadge
        vendorId={vendor.id}
        prepMinutes={vendor.prepMinutes}
      />

      {/* Only shop owner can edit preparation time */}
      {isVendorOwner && (
        <PrepTimeEditor
          vendorId={vendor.id}
          currentPrepMinutes={vendor.prepMinutes}
        />
      )}

      {/* ================================ */}
      {/* EXISTING FEATURE: MENU DISPLAY */}
      {/* ================================ */}

      <MenuList items={vendor.menu || []} />

      {/* ================================= */}
      {/* NEW FEATURE: HALAL & ALLERGEN INFO */}
      {/* ================================= */}

      {isVendorOwner && (
        <section className="halal-management">

          <h3 className="section-title">
            Manage Halal & Allergen Information
          </h3>

          <p className="muted">
            Update the halal status and allergen
            information for your menu items.
          </p>

          {(vendor.menu || []).map((item) => (
            <HalalAllergenEditor
              key={item.id}
              item={item}
              vendorId={vendor.id}
            />
          ))}

        </section>
      )}

    </section>
  );
}

export default VendorPage;
