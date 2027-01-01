
import { useState } from "react";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "../../firebase.js";
import { useHalalAllergens } from "./useHalalAllergens";

export default function HalalAllergenEditor({ item, vendorId }) {
  const [halalStatus, setHalalStatus] = useState(
    item.halalStatus || "unknown"
  );

  const [allergens, setAllergens] = useState(
    item.allergens || []
  );

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const { data, loading, error } = useHalalAllergens();

  // Select or deselect an allergen
  function toggleAllergen(allergen) {
    setAllergens((prev) =>
      prev.includes(allergen)
        ? prev.filter((a) => a !== allergen)
        : [...prev, allergen]
    );
  }

  // Save Halal and allergen information to Firestore
  function handleSave(e) {
    e.preventDefault();

    if (saving) return;

    setSaving(true);
    setMessage("");

    const itemRef = doc(
      db,
      "vendors",
      vendorId,
      "menu",
      item.id
    );

    updateDoc(itemRef, {
      halalStatus,
      allergens,
    })
      .catch((error) => {
        console.error(
          "Error updating halal information:",
          error
        );

        setMessage(
          "Unable to sync update. Please check your connection."
        );
      })
      .finally(() => {
        setSaving(false);
      });

    setMessage(
      "Update submitted. Waiting to sync when online."
    );

    setSaving(false);
  }

  return (
    <form onSubmit={handleSave} className="card halal-editor">
      <h3>Update Halal & Allergen Information</h3>

      <p>
        <strong>{item.name}</strong>
      </p>

      {/* Halal Status */}
      <label htmlFor="halalStatus">
        Halal Status
      </label>

      <select
        id="halalStatus"
        value={halalStatus}
        onChange={(e) => setHalalStatus(e.target.value)}
      >
        {!loading &&
          !error &&
          data.halalStatuses.map((status) => (
            <option
              key={status.value}
              value={status.value}
            >
              {status.label}
            </option>
          ))}
      </select>

      {/* Allergen Selection */}
      <p>
        <strong>Select allergens:</strong>
      </p>

      {loading && (
        <p className="muted">
          Loading allergen options...
        </p>
      )}

      {error && (
        <p className="muted">
          Unable to load allergen options.
          Please reconnect to the internet.
        </p>
      )}

      {!loading && !error && (
        <div className="filter-options">
          {data.allergens.map((allergen) => (
            <label key={allergen.value}>
              <input
                type="checkbox"
                checked={allergens.includes(allergen.value)}
                onChange={() =>
                  toggleAllergen(allergen.value)
                }
              />

              {allergen.label}
            </label>
          ))}
        </div>
      )}

      {/* Save Button */}
      <button
        type="submit"
        className="btn"
        disabled={saving || loading || error}
      >
        {saving ? "Saving..." : "Save Information"}
      </button>

      {/* Status Message */}
      {message && (
        <p className="muted" role="status">
          {message}
        </p>
      )}
    </form>
  );
}
