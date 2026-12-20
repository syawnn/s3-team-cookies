
import { useState } from "react";
import MenuItemCard from "./MenuItemCard.jsx";
import { useCart } from "../hooks/useCart.js";
import AllergenFilter from "../features/halal-allergens/AllergenFilter.jsx";
import { useFavourites } from "../features/favourites/useFavourites.js";
import { useAuth } from "../hooks/useAuth.js";

function MenuList({ items = [] }, vendorId) {
  const { addToCart } = useCart();
  const [excludedAllergens, setExcludedAllergens] = useState([]);
  const { user } = useAuth();
  const favourites = useFavourites(user?.uid, vendorId);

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
      {user && favourites.error && <p role="alert">{favourites.error}</p>}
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
              isFavourite={favourites.isFavourite(item.id)}
              onToggleFavourite={
                user && favourites.ready
                ? () => favourites.toggleFavourite(item.id)
                : undefined
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default MenuList;
