import { useState } from "react";

const COMMON_ALLERGENS = [
  "Milk",
  "Eggs",
  "Peanuts",
  "Tree Nuts",
  "Soy",
  "Wheat",
  "Fish",
  "Shellfish",
  "Sesame",
];

export default function AllergenFilter({ items, onFilter }) {
  const [selectedAllergens, setSelectedAllergens] = useState([]);

  function handleChange(allergen) {
    const updated = selectedAllergens.includes(allergen)
      ? selectedAllergens.filter((a) => a !== allergen)
      : [...selectedAllergens, allergen];

    setSelectedAllergens(updated);
    onFilter(updated);
  }

  function clearFilters() {
    setSelectedAllergens([]);
    onFilter([]);
  }

  return (
    <div className="card allergen-filter">
      <h3>Dietary Preferences</h3>

      <p className="muted">
        Select allergens you want to avoid.
      </p>

      <div className="filter-options">
        {COMMON_ALLERGENS.map((allergen) => (
          <label key={allergen}>
            <input
              type="checkbox"
              checked={selectedAllergens.includes(allergen)}
              onChange={() => handleChange(allergen)}
            />

            {allergen}
          </label>
        ))}
      </div>

      <button
        type="button"
        className="btn btn-outline"
        onClick={clearFilters}
      >
        Clear Filters
      </button>
    </div>
  );
}
