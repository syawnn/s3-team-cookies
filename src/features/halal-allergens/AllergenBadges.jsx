const HALAL_LABELS = {
  certified: "Halal Certified",
  self_declared: "Halal (Vendor Declared)",
  not_certified: "Not Halal Certified",
  unknown: "Halal Status Unknown",
};

export default function AllergenBadges({ item }) {
  const halalStatus = item.halalStatus || "unknown";
  const allergens = item.allergens || [];

  return (
    <div className="halal-allergen-info">
      <span
        className={`halal-badge halal-${halalStatus}`}
        title="Halal information provided for this menu item"
      >
        {halalStatus === "certified" ? "✓ " : ""}
        {HALAL_LABELS[halalStatus] || HALAL_LABELS.unknown}
      </span>

      <div className="allergen-section">
        <strong>Contains / May Contain:</strong>

        {allergens.length > 0 ? (
          <div className="allergen-tags">
            {allergens.map((allergen) => (
              <span key={allergen} className="allergen-tag">
                {allergen}
              </span>
            ))}
          </div>
        ) : (
          <p className="muted">No allergen information provided.</p>
        )}
      </div>
    </div>
  );
}
