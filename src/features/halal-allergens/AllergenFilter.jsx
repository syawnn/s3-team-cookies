
import { useState } from "react";
import { useHalalAllergens } from "./useHalalAllergens";

export default function AllergenFilter({ onFilter }) {
  const [selectedAllergens, setSelectedAllergens] = useState([]);
  const [isOpen, setIsOpen] = useState(false);

  const { data, loading, error } = useHalalAllergens();

  const commonAllergens = data.allergens || [];

  function handleChange(value) {
    const updated = selectedAllergens.includes(value)
      ? selectedAllergens.filter((item) => item !== value)
      : [...selectedAllergens, value];

    setSelectedAllergens(updated);
    onFilter(updated);
  }

  function clearFilters() {
    setSelectedAllergens([]);
    onFilter([]);
  }

  return (
    <div className="card allergen-filter">
      <div className="allergen-filter-header">
        <div>
          <h3>Dietary Preferences</h3>
          <p className="muted">
            Select allergens you want to avoid.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-outline allergen-dropdown-toggle"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
        >
          Filter Allergens
          <span>{isOpen ? "▲" : "▼"}</span>

          {selectedAllergens.length > 0 && (
            <span className="filter-count">
              {selectedAllergens.length}
            </span>
          )}
        </button>
      </div>

      {isOpen && (
        <div className="allergen-dropdown">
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
            <div className="allergen-dropdown-options">
              {commonAllergens.map((allergen) => (
                <label
                  key={allergen.value}
                  className="allergen-option"
                >
                  <input
                    type="checkbox"
                    checked={selectedAllergens.includes(
                      allergen.value
                    )}
                    onChange={() =>
                      handleChange(allergen.value)
                    }
                  />

                  {allergen.label}
                </label>
              ))}
            </div>
          )}

          <button
            type="button"
            className="btn btn-outline clear-filter-btn"
            onClick={clearFilters}
          >
            Clear Filters
          </button>
        </div>
      )}

      {selectedAllergens.length > 0 && (
        <p className="muted selected-filter-text">
          Avoiding:{" "}
          {selectedAllergens
            .map(
              (value) =>
                commonAllergens.find(
                  (allergen) => allergen.value === value
                )?.label || value
            )
            .join(", ")}
        </p>
      )}
    </div>
  );
}
