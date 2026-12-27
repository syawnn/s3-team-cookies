// Shared user profiles
// Owner: 2410376

import {
  doc,
  onSnapshot,
  runTransaction,
  serverTimestamp,
  Timestamp,
} from "firebase/firestore";

import { db } from "../firebase.js";

export async function ensureUserProfile(user, name) {
  const profileRef = doc(db, "users", user.uid);

  const explicitName = typeof name === "string";
  const profileName = (
    explicitName ? name : user.displayName || ""
  ).trim();

  const email = user.email || "";

  // Use the account's actual creation date when available.
  // Older profiles should not appear to have been created today.
  const creationTime = Date.parse(
    user.metadata?.creationTime || ""
  );

  const createdAt = Number.isFinite(creationTime)
    ? Timestamp.fromMillis(creationTime)
    : serverTimestamp();

  await runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(profileRef);

    if (!snapshot.exists()) {
      transaction.set(profileRef, {
        name: profileName,
        email,
        role: "student",
        createdAt,
      });

      return;
    }

    const existing = snapshot.data();
    const updates = {};

    if (
      profileName &&
      (explicitName || !existing.name) &&
      existing.name !== profileName
    ) {
      updates.name = profileName;
    }

    if (existing.email !== email) {
      updates.email = email;
    }

    if (existing.createdAt == null) {
      updates.createdAt = createdAt;
    }

    // Never change an existing role here.
    if (Object.keys(updates).length > 0) {
      transaction.update(profileRef, updates);
    }
  });
}

export function subscribeToProfile(uid, onData, onError) {
  return onSnapshot(
    doc(db, "users", uid),
    (snapshot) => {
      onData(snapshot.exists() ? snapshot.data() : null);
    },
    onError
  );
}