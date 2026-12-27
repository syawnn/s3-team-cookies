// Feature: Ratings and Reviews
// Owner: 2410376

import { useEffect, useState } from "react";
import { useOnlineStatus } from "../../hooks/useOnlineStatus.js";

export default function RatingsGuide() {
  const online = useOnlineStatus();
  const [guide, setGuide] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function loadGuide() {
      setError(false);

      try {
        const response = await fetch("/data/ratings-guide.json", {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Could not load the ratings guide.");
        }

        const data = await response.json();

        if (
          typeof data.title !== "string" ||
          typeof data.description !== "string" ||
          typeof data.offlineNote !== "string"
        ) {
          throw new Error("Invalid ratings guide.");
        }

        if (!controller.signal.aborted) {
          setGuide(data);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(true);
        }
      }
    }

    loadGuide();

    return () => controller.abort();
  }, [online]);

  if (!guide) {
    return (
      <p className="muted" role="status">
        {error
          ? "Ratings guide unavailable. Connect online to load it on this device."
          : "Loading ratings guide…"}
      </p>
    );
  }

  return (
    <aside className="card ratings-guide">
      <h4>{guide.title}</h4>
      <p>{guide.description}</p>

      {!online && (
        <p className="muted">
          Saved guide · {guide.offlineNote}
        </p>
      )}
    </aside>
  );
}