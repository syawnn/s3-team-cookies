
import { useState } from "react";
import MenuItemCard from "./MenuItemCard.jsx";
import { useCart } from "../hooks/useCart.js";
import AllergenFilter from "../features/halal-allergens/AllergenFilter.jsx";

function MenuList({ items = [] }) {
  const { addToCart } = useCart();
  const [excludedAllergens, setExcludedAllergens] = useState([]);

  const filteredItems = items.filter((item) => {
    const allergens = (item.allergens || []).map((a) =>
      a.toLowerCase()
    );

    return !excludedAllergens.some((allergen) =>
      allergens.includes(allergen)
    );
  });

  return (
    <div>
      <AllergenFilter onFilter={setExcludedAllergens} />

      {filteredItems.length === 0 ? (
        <p className="muted">
          No menu items match your selected preferences.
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
    </div>
  );
}

export default MenuList;
