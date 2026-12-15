import { useState } from "react";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "../../firebase.js";

const COMMON_ALLERGENS = [
  "milk",
  "eggs",
  "peanuts",
  "tree_nuts",
  "soy",
  "gluten",
  "fish",
  "shellfish",
  "sesame",
];

export default function HalalAllergenEditor({ item, vendorId }) {
  const [halalStatus, setHalalStatus] = useState(
    item.halalStatus || "unknown"
  );

  const [allergens, setAllergens] = useState(
    item.allergens || []
  );

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  function toggleAllergen(allergen) {
    setAllergens((prev) =>
      prev.includes(allergen)
        ? prev.filter((a) => a !== allergen)
        : [...prev, allergen]
    );
  }

  async function handleSave(e) {
    e.preventDefault();

    setSaving(true);
    setMessage("");

    try {
      await updateDoc(
        doc(db, "vendors", vendorId, "menu", item.id),
        {
          halalStatus,
          allergens,
        }
      );

      setMessage("Information updated successfully!");
    } catch (error) {
      console.error("Error updating halal information:", error);
      setMessage("Failed to update. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSave} className="card halal-editor">
      <h3>Update Halal & Allergen Information</h3>

      <p>
        <strong>{item.name}</strong>
      </p>

      <label>
        Halal Status
      </label>

      <select
        value={halalStatus}
        onChange={(e) => setHalalStatus(e.target.value)}
      >
        <option value="unknown">Unknown</option>
        <option value="certified">Halal Certified</option>
        <option value="self_declared">
          Halal (Vendor Declared)
        </option>
        <option value="not_certified">
          Not Halal Certified
        </option>
      </select>

      <p>
        <strong>Select allergens:</strong>
      </p>

      <div className="filter-options">
        {COMMON_ALLERGENS.map((allergen) => (
          <label key={allergen}>
            <input
              type="checkbox"
              checked={allergens.includes(allergen)}
              onChange={() => toggleAllergen(allergen)}
            />
            {allergen}
          </label>
        ))}
      </div>

      <button
        type="submit"
        className="btn"
        disabled={saving}
      >
        {saving ? "Saving..." : "Save Information"}
      </button>

      {message && <p className="muted">{message}</p>}
    </form>
  );
}
