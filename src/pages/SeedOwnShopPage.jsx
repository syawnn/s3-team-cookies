// Shared setup: Group shops
// Owner: 2410376

import { useState } from "react";
import {
  loadSeedShops,
  seedOwnShop,
} from "../services/seedOwnShop.js";

function SeedOwnShopPage() {
  const [shops, setShops] = useState([]);
  const [shopId, setShopId] = useState("");
  const [ownerUid, setOwnerUid] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const selectedShop = shops.find((shop) => shop.id === shopId);

  async function handleLoad() {
    setBusy(true);
    setError("");
    setMessage("");
    setConfirmed(false);
    setShopId("");
    setOwnerUid("");
    setShops([]);

    try {
      setShops(await loadSeedShops());
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function handleShopChange(event) {
    setShopId(event.target.value);
    setOwnerUid("");
    setConfirmed(false);
    setError("");
    setMessage("");
  }

  async function handleSeed(event) {
    event.preventDefault();

    if (!selectedShop || !confirmed) return;

    setBusy(true);
    setError("");
    setMessage("");

    try {
      const result = await seedOwnShop(shopId, ownerUid);

      setMessage(
        `Created ${result.name} with ${result.count} menu items.`
      );

      setShopId("");
      setOwnerUid("");
      setConfirmed(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="card">
      <h2 className="section-title">Set up group cafés</h2>

      <p>
        Create each café and its menu, then link it to the correct
        vendor account. Existing cafés will not be overwritten.
      </p>

      <button type="button" onClick={handleLoad} disabled={busy}>
        Load cafés
      </button>

      <form onSubmit={handleSeed}>
        <p>
          <label htmlFor="seed-shop">Café</label>
          <select
            id="seed-shop"
            value={shopId}
            onChange={handleShopChange}
            disabled={busy || shops.length === 0}
            required
          >
            <option value="">Choose a café</option>

            {shops.map((shop) => (
              <option key={shop.id} value={shop.id}>
                {shop.name} — {shop.id}
              </option>
            ))}
          </select>
        </p>

        {selectedShop && (
          <p>
            <strong>{selectedShop.name}</strong>
            {" · "}
            {selectedShop.menu?.length ?? 0} menu items
          </p>
        )}

        <p>
          <label htmlFor="shop-owner">Vendor account UID</label>
          <input
            id="shop-owner"
            value={ownerUid}
            onChange={(event) => {
              setOwnerUid(event.target.value);
              setConfirmed(false);
            }}
            disabled={busy || !selectedShop}
            autoComplete="off"
            required
          />
        </p>

        <p>
          Copy the full UID from Firebase Authentication. Check the
          account email belongs to this café’s owner.
        </p>

        <p>
          <label>
            <input
              type="checkbox"
              checked={confirmed}
              onChange={(event) => setConfirmed(event.target.checked)}
              disabled={busy || !selectedShop || !ownerUid.trim()}
            />
            {" "}I checked that this UID belongs to the selected
            café’s owner.
          </label>
        </p>

        <button
          type="submit"
          disabled={
            busy ||
            !selectedShop ||
            !ownerUid.trim() ||
            !confirmed
          }
        >
          {busy ? "Working…" : "Create café and menu"}
        </button>
      </form>

      {message && <p role="status">{message}</p>}
      {error && <p role="alert">{error}</p>}
    </section>
  );
}

export default SeedOwnShopPage;