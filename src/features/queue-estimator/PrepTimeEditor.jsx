// Feature: Queue Estimator
// Owner: 2417740
import { useState } from "react";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "../../firebase.js";

export default function PrepTimeEditor({ vendorId, currentPrepMinutes = 5 }) {
  const [minutes, setMinutes] = useState(currentPrepMinutes);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  function handleSave(e) {
    e.preventDefault();
    setSaved(false);
    setError("");

    // Do NOT await: offline, the update queues locally and syncs when back online
    updateDoc(doc(db, "vendors", vendorId), {
      prepMinutes: Number(minutes),
    }).catch((err) => {
      setError(err.code); // e.g. rejected by rules after syncing
      setSaved(false);
    });

    setSaved(true);
  }

  return (
    <form
      onSubmit={handleSave}
      className="card"
      style={{ margin: "0.75rem 0" }}
    >
      <label>
        <strong>Avg. prep time per order (minutes): </strong>
        <input
          type="number"
          min="1"
          max="60"
          value={minutes}
          onChange={(e) => setMinutes(e.target.value)}
          style={{ width: "4rem", marginRight: "0.5rem" }}
        />
      </label>
      <button type="submit">Update prep time</button>
      {saved && (
        <span className="muted" style={{ marginLeft: "0.5rem" }}>
          Saved (will sync when online if offline)
        </span>
      )}
      {error && <p className="field-error">Not saved: {error}</p>}
    </form>
  );
}
