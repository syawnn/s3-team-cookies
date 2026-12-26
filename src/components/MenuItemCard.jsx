import AllergenBadges from "../features/halal-allergens/AllergenBadges.jsx";

function MenuItemCard({ item, onAdd, isFavourite, onToggleFavourite }) {
  return (
    <article className="card menu-card">
      <div className="thumb" aria-hidden="true">
        {item.name.charAt(0)}
      </div>

      <p className="tag">{item.category}</p>
      <h3>{item.name}</h3>
      <p className="muted">{item.description}</p>

      <AllergenBadges item={item} />

      <p className="price">
        RM {Number(item.price).toFixed(2)}
      </p>

      <button
        className="btn"
        disabled={!item.available}
        onClick={() => onAdd(item)}
      >
        {item.available ? "Add to cart" : "Sold out"}
      </button>
      {onToggleFavourite && (
        <button
          type="button"
          className="btn"
          style={{ marginTop: "8px" }}
          aria-label={`Favourite ${item.name}`}
          aria-pressed={isFavourite}
          onClick={onToggleFavourite}
        >
          <span aria-hidden="true">{isFavourite ? "♥" : "♡"}</span>
        </button>
      )}
    </article>
  );
}

export default MenuItemCard;