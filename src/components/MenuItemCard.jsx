
import AllergenBadges from "../features/halal-allergens/AllergenBadges.jsx";

// Displays an individual menu item.
function MenuItemCard({ item, onAdd }) {
  return (
    <article className="card menu-card">
      <div className="thumb" aria-hidden="true">
        {item.name.charAt(0)}
      </div>

      <p className="tag">{item.category}</p>

      <h3>{item.name}</h3>

      <p className="muted">{item.description}</p>

      <p className="price">
        RM {Number(item.price).toFixed(2)}
      </p>

      {/* Halal and Allergen Information */}
      <AllergenBadges item={item} />

      {/* Existing Add to Cart functionality */}
      <button
        className="btn"
        disabled={!item.available}
        onClick={() => onAdd(item)}
      >
        {item.available ? "Add to cart" : "Sold out"}
      </button>
    </article>
  );
}

export default MenuItemCard;
