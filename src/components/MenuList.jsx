import { memo, useMemo, useState } from "react";

import MenuItemCard from "./MenuItemCard.jsx";
import AllergenFilter from "../features/halal-allergens/AllergenFilter.jsx";

import { useFavourites } from "../features/favourites/useFavourites.js";
import { useAuth } from "../hooks/useAuth.js";

const EMPTY_ITEMS = Object.freeze([]);

function MenuList({
  items = EMPTY_ITEMS,
  vendorId,
  onAdd,
  isOpen = true,
}) {
  const [excludedAllergens, setExcludedAllergens] = useState([]);
  const { user } = useAuth();
  const favourites = useFavourites(user?.uid, vendorId);

  const filteredItems = useMemo(
    () =>
      items.filter((item) => {
        const allergens = (item.allergens || []).map(
          (allergen) => allergen.toLowerCase()
        );

        return !excludedAllergens.some((allergen) =>
          allergens.includes(allergen)
        );
      }),
    [items, excludedAllergens]
  );

  return (
    <div>
      {user && favourites.error && (
        <p role="alert">{favourites.error}</p>
      )}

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
              item={
                isOpen
                  ? item
                  : { ...item, available: false }
              }
              onAdd={onAdd}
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

export default memo(MenuList);