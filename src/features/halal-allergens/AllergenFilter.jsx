import { useState } from "react";

const COMMON_ALLERGENS = [
  { value: "milk", label: "Milk" },
  { value: "eggs", label: "Eggs" },
  { value: "peanuts", label: "Peanuts" },
  { value: "tree_nuts", label: "Tree Nuts" },
  { value: "soy", label: "Soy" },
  { value: "gluten", label: "Gluten" },
  { value: "fish", label: "Fish" },
  { value: "shellfish", label: "Shellfish" },
  { value: "sesame", label: "Sesame" },
];

export default function AllergenFilter({ onFilter }) {
  const [selectedAllergens, setSelectedAllergens] = useState([]);
  const [isOpen, setIsOpen] = useState(false);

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
          <div className="allergen-dropdown-options">
            {COMMON_ALLERGENS.map((allergen) => (
              <label key={allergen.value} className="allergen-option">
                <input
                  type="checkbox"
                  checked={selectedAllergens.includes(allergen.value)}
                  onChange={() => handleChange(allergen.value)}
                />
                {allergen.label}
              </label>
            ))}
          </div>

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
          Avoiding: {selectedAllergens
            .map((value) =>
              COMMON_ALLERGENS.find((a) => a.value === value)?.label
            )
            .join(", ")}
        </p>
      )}
    </div>
  );
}
