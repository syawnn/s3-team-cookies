import { useCallback } from "react";
import { Link, useParams } from "react-router";

import { useVendors } from "../hooks/useVendors.js";
import { useCart } from "../hooks/useCart.js";

import MenuList from "../components/MenuList.jsx";
import { Loading, ErrorMessage } from "../components/Status.jsx";

import QueueBadge from "../features/queue-estimator/QueueBadge.jsx";
import FavouritesSection from "../features/favourites/FavouritesSection.jsx";
import RatingsSection from "../features/ratings/RatingsSection.jsx";

function VendorPage() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const { vendors, loading, error, reload } = useVendors();

  const vendor = vendors.find((shop) => shop.id === id);
  const vendorId = vendor?.id;
  const vendorName = vendor?.name;

  // Keep every Hook above the conditional returns.
  const handleAdd = useCallback(
    (item) => {
      addToCart(item, vendorId, vendorName);
    },
    [addToCart, vendorId, vendorName]
  );

  if (loading) {
    return <Loading />;
  }

  if (error) {
    return <ErrorMessage message={error} onRetry={reload} />;
  }

  if (!vendor) {
    return (
      <section>
        <h2 className="section-title">Vendor not found</h2>

        <p className="muted">
          There is no vendor called "{id}".{" "}
          <Link to="/">Back to vendors</Link>
        </p>
      </section>
    );
  }

  return (
    <section>
      <p>
        <Link to="/">← All vendors</Link>
      </p>

      <h2 className="section-title">{vendor.name}</h2>

      <p className="muted">
        {vendor.location} · {vendor.openHours}
      </p>

      <QueueBadge
        vendorId={vendor.id}
        prepMinutes={vendor.prepMinutes}
      />

      <FavouritesSection
        vendorId={vendor.id}
        items={vendor.menu}
      />

      <MenuList
        items={vendor.menu}
        isOpen={vendor.isOpen !== false}
        onAdd={handleAdd}
        vendorId={vendor.id}
      />

      <RatingsSection
        key={vendor.id}
        vendorId={vendor.id}
      />
    </section>
  );
}

export default VendorPage;