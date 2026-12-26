// Feature: Favourites
// Owner: 2413672

import { useAuth } from "../../hooks/useAuth.js";
import { useCart } from "../../hooks/useCart.js";
import { useFavourites } from "./useFavourites.js";

export default function FavouritesSection({ vendorId, items = [] }) {
  const { user } = useAuth();
  const { addToCart } = useCart();
  const { ready, error, isFavourite } = useFavourites(user?.uid, vendorId);

  if (!user) return null;

  const savedItems = items.filter((item) => isFavourite(item.id));

  return (
    <section
      className="card"
      aria-labelledby="favourites-title"
      style={{ marginBlock: "12px", minWidth: 0 }}
    >
      <h3 id="favourites-title">Favourites</h3>

      {error ? (
        <p role="alert">{error}</p>
      ) : !ready ? (
        <p className="muted">Loading favourites…</p>
      ) : savedItems.length === 0 ? (
        <p className="muted">Tap a heart on the menu to save an item here.</p>
      ) : (
        <ul
          aria-label="Saved menu items"
          tabIndex={0}
          style={{
            display: "flex",
            gap: "12px",
            overflowX: "auto",
            listStyle: "none",
            padding: "4px 4px 10px",
            margin: "8px 0 0",
          }}
        >
          {savedItems.map((item) => (
            <li
              key={item.id}
              className="card"
              style={{
                flex: "0 0 160px",
                display: "grid",
                alignContent: "space-between",
                gap: "8px",
              }}
            >
              <strong>{item.name}</strong>
              <button
                type="button"
                className="btn"
                disabled={!item.available}
                onClick={() => addToCart(item)}
              >
                {item.available ? "Add to cart" : "Sold out"}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}