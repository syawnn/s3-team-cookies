// Shared dashboard: menu management
// Owner: 2410376

import { useState } from "react";
import {
  addMenuItem,
  deleteMenuItem,
  setItemAvailable,
} from "../services/menu.js";

const EMPTY_FORM = {
  name: "",
  description: "",
  price: "",
  category: "",
};

function MenuManager({ vendor }) {
  const [values, setValues] = useState(EMPTY_FORM);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function saveChange(action, successMessage) {
    setBusy(true);
    setError("");
    setMessage("");

    try {
      await action();
      setMessage(successMessage);
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setBusy(false);
    }
  }

  function handleChange(event) {
    const { name, value } = event.target;

    setValues((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleAdd(event) {
    event.preventDefault();
    if (busy) return;

    const saved = await saveChange(
      () => addMenuItem(vendor.id, values),
      "New menu item added."
    );

    if (saved) {
      setValues(EMPTY_FORM);
    }
  }

  function handleDelete(item) {
    if (!window.confirm(`Delete "${item.name}" from your menu?`)) {
      return;
    }

    void saveChange(
      () => deleteMenuItem(vendor.id, item.id),
      "Menu item deleted."
    );
  }

  return (
    <section aria-label="Menu management">
      {error && <p role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}

      <div className="dashboard-menu-grid">
        <section className="card dashboard-menu-panel">
          <div className="dashboard-menu-heading">
            <h3>Your menu</h3>

            <span className="dashboard-item-count">
              {vendor.menu.length} items
            </span>
          </div>

          {vendor.menu.length === 0 ? (
            <p className="muted">
              Your menu is empty. Add your first item.
            </p>
          ) : (
            <ul className="dashboard-menu-list">
              {vendor.menu.map((item) => (
                <li
                  className="dashboard-menu-item"
                  key={item.id}
                >
                  <div className="dashboard-menu-description">
                    <strong>{item.name}</strong>

                    <span className="muted">
                      {item.category || "Uncategorised"}
                    </span>

                    <span className="dashboard-menu-price">
                      RM {Number(item.price).toFixed(2)}
                    </span>
                  </div>

                  <div className="dashboard-menu-actions">
                    <label className="dashboard-availability">
                      <input
                        type="checkbox"
                        checked={item.available === true}
                        disabled={busy}
                        onChange={(event) => {
                          const available = event.target.checked;

                          void saveChange(
                            () =>
                              setItemAvailable(
                                vendor.id,
                                item.id,
                                available
                              ),
                            `${item.name} availability updated.`
                          );
                        }}
                      />
                      Available
                    </label>

                    <button
                      type="button"
                      className="dashboard-menu-delete"
                      disabled={busy}
                      onClick={() => handleDelete(item)}
                    >
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <form
          className="card dashboard-add-panel"
          onSubmit={handleAdd}
        >
          <h3>Add an item</h3>

          <p className="muted">
            New items appear on your café page after saving.
          </p>

          <fieldset disabled={busy}>
            <legend className="dashboard-form-legend">
              Item details
            </legend>

            <label>
              Name
              <input
                name="name"
                value={values.name}
                onChange={handleChange}
                placeholder="e.g. Strawberry Matcha"
                maxLength={100}
                required
              />
            </label>

            <label>
              Description
              <textarea
                name="description"
                value={values.description}
                onChange={handleChange}
                placeholder="Describe the item"
                maxLength={500}
                rows={3}
              />
            </label>

            <label>
              Price (RM)
              <input
                name="price"
                type="number"
                min="0.01"
                step="0.01"
                value={values.price}
                onChange={handleChange}
                placeholder="0.00"
                required
              />
            </label>

            <label>
              Category
              <input
                name="category"
                value={values.category}
                onChange={handleChange}
                placeholder="e.g. Drinks or Western"
                maxLength={60}
                required
              />
            </label>

            <button type="submit" className="btn">
              {busy ? "Saving…" : "Add item"}
            </button>
          </fieldset>
        </form>
      </div>
    </section>
  );
}

export default MenuManager;