const HALAL_LABELS = {
  certified: "Halal Certified",
  self_declared: "Halal (Vendor Declared)",
  not_certified: "Not Halal Certified",
  unknown: "Halal Status Unknown",
  Halal: "Halal (Vendor Declared)",
  "Not Halal": "Not Halal Certified",
};

export default function AllergenBadges({ item }) {
  const rawStatus = item.halalStatus || "unknown";

  const halalStatus =
    rawStatus === "Halal"
      ? "self_declared"
      : rawStatus === "Not Halal"
        ? "not_certified"
        : HALAL_LABELS[rawStatus]
          ? rawStatus
          : "unknown";

  const allergens = Array.isArray(item.allergens)
    ? item.allergens
    : [];

  return (
    <div className="halal-allergen-info">
      <span className={`halal-badge halal-${halalStatus}`}>
        {halalStatus === "certified" ? "✓ " : ""}
        {HALAL_LABELS[halalStatus]}
      </span>

      <div className="allergen-section">
        <strong>Contains / May Contain:</strong>

        {allergens.length > 0 ? (
          <div className="allergen-tags">
            {allergens.map((allergen) => (
              <span
                key={allergen}
                className="allergen-tag"
              >
                {allergen.replaceAll("_", " ")}
              </span>
            ))}
          </div>
        ) : (
          <p className="muted">
            No allergen information provided.
          </p>
        )}
      </div>
    </div>
  );
}
