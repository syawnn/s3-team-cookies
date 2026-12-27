import { Link, useParams } from "react-router";
import { useVendors } from "../hooks/useVendors.js";
import { useAuth } from "../hooks/useAuth.js";
import MenuList from "../components/MenuList.jsx";
import { Loading, ErrorMessage } from "../components/Status.jsx";
import QueueBadge from "../features/queue-estimator/QueueBadge.jsx";
import PrepTimeEditor from "../features/queue-estimator/PrepTimeEditor.jsx";
import VendorInsights from "../features/vendorInsights/VendorInsights.jsx";
import HalalAllergenEditor from "../features/halal-allergens/HalalAllergenEditor.jsx";
import FavouritesSection from "../features/favourites/FavouritesSection.jsx";
import { useCart } from "../hooks/useCart.js";
import RatingsSection from "../features/ratings/RatingsSection.jsx";

// The :id part of /vendor/:id arrives through useParams().
function VendorPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { addToCart } = useCart();

  const {
    vendors,
    loading,
    error,
    reload
  } = useVendors();

  if (loading) return <Loading />;

  if (error) {
    return <ErrorMessage message={error} onRetry={reload} />;
  }

  // Find the selected vendor using its ID.
  const vendor = vendors.find((v) => v.id === id);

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

  // Check whether the logged-in user owns this shop.
  const isVendorOwner =
    Boolean(user?.uid) &&
    user.uid === vendor.ownerUid;

  return (
    <section>
      <p>
        <Link to="/">← All vendors</Link>
      </p>

      <h2 className="section-title">{vendor.name}</h2>

      <p className="muted">
        {vendor.location} · {vendor.openHours}
      </p>

      {/* Queue Estimator - Feature #3 */}
      <QueueBadge
        vendorId={vendor.id}
        prepMinutes={vendor.prepMinutes}
      />

      <FavouritesSection vendorId={vendor.id} items={vendor.menu || []} />

      {isVendorOwner && (
        <PrepTimeEditor
          vendorId={vendor.id}
          currentPrepMinutes={vendor.prepMinutes}
        />
      )}

      {/* Vendor Insights (Feature #6 - 2415896)*/}
      {user?.uid && user.uid === vendor.ownerUid && (
        <VendorInsights vendorId={vendor.id} vendorName={vendor.name} />
      )}

      {/* Halal & Allergens - Hannah's Feature */}
      {isVendorOwner && (
        <div className="halal-vendor-editor">
          <h3 className="section-title">
            Manage Halal & Allergens
          </h3>

          <p className="muted">
            Update halal status and allergen information
            for your menu items.
          </p>

          {(vendor.menu || []).map((item) => (
            <HalalAllergenEditor
              key={item.id}
              item={item}
              vendorId={vendor.id}
            />
          ))}
        </div>
      )}

      {/* Menu and Allergen Filtering */}
      <MenuList
        items={vendor.menu || []}
        isOpen={vendor.isOpen !== false}
        onAdd={(item) => addToCart(item, vendor.id, vendor.name)}
        vendorId={vendor.id}
      />

      {/* Ratings and Reviews — Owner: 2410376 */}
      <RatingsSection key={vendor.id} vendorId={vendor.id} />

      
    </section>
  );
}

export default VendorPage;