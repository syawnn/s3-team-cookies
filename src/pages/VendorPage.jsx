import { Link, useParams } from "react-router";
import { useVendors } from "../hooks/useVendors.js";
import { useAuth } from "../hooks/useAuth.js";
import MenuList from "../components/MenuList.jsx";
import { Loading, ErrorMessage } from "../components/Status.jsx";
import QueueBadge from "../features/queue-estimator/QueueBadge.jsx";
import PrepTimeEditor from "../features/queue-estimator/PrepTimeEditor.jsx";
import VendorInsights from "../features/vendorInsights/VendorInsights.jsx";

// The :id part of /vendor/:id arrives through useParams().
function VendorPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { vendors, loading, error, reload } = useVendors();

  if (loading) return <Loading />;
  if (error) return <ErrorMessage message={error} onRetry={reload} />;

  const vendor = vendors.find((v) => v.id === id);
  if (!vendor) {
    return (
      <section>
        <h2 className="section-title">Vendor not found</h2>
        <p className="muted">
          There is no vendor called “{id}”. <Link to="/">Back to vendors</Link>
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

      {/* Queue Estimator (Feature #3 — 2417740) */}
      <QueueBadge vendorId={vendor.id} prepMinutes={vendor.prepMinutes} />
      {user?.uid && user.uid === vendor.ownerUid && (
        <PrepTimeEditor
          vendorId={vendor.id}
          currentPrepMinutes={vendor.prepMinutes}
        />
      )}

      {/* Vendor Insights (Feature #6 - 2415896)*/}
      {user?.uid && user.uid === vendor.ownerUid && (
        <VendorInsights vendorId={vendor.id} vendorName={vendor.name} />
      )}

      <MenuList items={vendor.menu} 
      isOpen={vendor.isOpen !== false}
      onAdd={(item) => addToCart(item, vendor.id, vendor.name)}
      />
    </section>
  );
}

export default VendorPage;
