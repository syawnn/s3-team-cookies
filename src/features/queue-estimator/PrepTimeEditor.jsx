// Feature: Queue Estimator
// Owner: 2417740
import { useState } from "react";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "../../firebase.js";

export default function PrepTimeEditor({ vendorId, currentPrepMinutes = 5 }) {
  const [minutes, setMinutes] = useState(currentPrepMinutes);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      await updateDoc(doc(db, "vendors", vendorId), {
        prepMinutes: Number(minutes),
      });
      setSaved(true);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSave} className="card" style={{ margin: "0.75rem 0" }}>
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
      <button type="submit" disabled={saving}>
        {saving ? "Saving..." : "Update prep time"}
      </button>
      {saved && <span className="muted" style={{ marginLeft: "0.5rem" }}>Saved!</span>}
    </form>
  );
}