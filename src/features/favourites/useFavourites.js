// Feature: Favourites
// Owner: 2413672

import { useEffect, useState } from "react";
import { collection, deleteDoc, doc, onSnapshot, setDoc } from "firebase/firestore";
import { db } from "../../firebase.js";

function favouriteId(vendorId, itemId) {
  return encodeURIComponent(JSON.stringify([vendorId, itemId]));
}

export function useFavourites(uid, vendorId) {
  const [snapshot, setSnapshot] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!uid) return;

    return onSnapshot(
      collection(db, "users", uid, "favourites"),
      { includeMetadataChanges: true },
      (result) => {
        setSnapshot({
          uid,
          ids: new Set(result.docs.map((entry) => entry.id)),
          fromCache: result.metadata.fromCache,
        });
        setError("");
      },
      () => {
        setSnapshot(null);
        setError("Could not load your favourites.");
      }
    );
  }, [uid]);

  const ready = Boolean(uid && snapshot?.uid === uid);

  function isFavourite(itemId) {
    return ready && snapshot.ids.has(favouriteId(vendorId, itemId));
  }

  async function toggleFavourite(itemId) {
    if (!ready) return;

    const ref = doc(db, "users", uid, "favourites", favouriteId(vendorId, itemId));
    setError("");

    try {
      if (isFavourite(itemId)) {
        await deleteDoc(ref);
      } else {
        await setDoc(ref, { vendorId, itemId });
      }
    } catch {
      setError("Could not update your favourites. Please try again.");
    }
  }

  return {
    ready,
    error,
    fromCache: ready && snapshot.fromCache,
    isFavourite,
    toggleFavourite,
  };
}