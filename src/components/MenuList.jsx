
import { useState } from "react";
import MenuItemCard from "./MenuItemCard.jsx";
import { useCart } from "../hooks/useCart.js";
import AllergenFilter from "../features/halal-allergens/AllergenFilter.jsx";

function MenuList({ items = [] }) {
  const { addToCart } = useCart();

  const [selectedAllergens, setSelectedAllergens] = useState([]);

  // Filter out food containing selected allergens.
  const filteredItems = items.filter((item) => {
    const allergens = item.allergens || [];

    return !selectedAllergens.some((selected) =>
      allergens.some(
        (allergen) =>
          allergen.toLowerCase() === selected.toLowerCase()
      )
    );
  });

  if (items.length === 0) {
    return (
      <p className="muted">
        No items on this menu yet.
      </p>
    );
  }

  return (
    <section>
      {/* Allergen Filter */}
      <AllergenFilter
        items={items}
        onFilter={setSelectedAllergens}
      />

      <h3 className="section-title">Menu</h3>

      {/* Filtered Menu Items */}
      {filteredItems.length === 0 ? (
        <p className="muted">
          No menu items match your dietary preferences.
          Try removing some filters.
        </p>
      ) : (
        <div className="grid">
          {filteredItems.map((item) => (
            <MenuItemCard
              key={item.id}
              item={item}
              onAdd={addToCart}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default MenuList;
