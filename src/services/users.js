// Shared user profiles
// Owner: 2410376

import {
  doc,
  getDocFromCache,
  onSnapshot,
  runTransaction,
  serverTimestamp,
  Timestamp,
} from "firebase/firestore";

import { db } from "../firebase.js";

export async function ensureUserProfile(user, name) {
  // Registration must finish saving the entered name online.
  if (typeof name === "string") {
    if (!navigator.onLine) {
      throw new Error(
        "You need a connection to finish creating your account."
      );
    }

    return syncUserProfile(user, name);
  }

  let cachedProfile = null;

  try {
    cachedProfile = await getDocFromCache(
      doc(db, "users", user.uid)
    );
  } catch {
    // A first visit may have no cached profile.
  }

  // The profile listener will read the saved document offline.
  if (!navigator.onLine) return;

  if (cachedProfile?.exists()) {
    // Refresh missing details without blocking the cached account.
    void syncUserProfile(user).catch((error) => {
      console.warn("Profile details could not be refreshed:", error);
    });

    return;
  }

  // A new account needs its initial profile created online.
  return syncUserProfile(user);
}

async function syncUserProfile(user, name) {
  const profileRef = doc(db, "users", user.uid);

  const explicitName = typeof name === "string";
  const profileName = (
    explicitName ? name : user.displayName || ""
  ).trim();

  const email = user.email || "";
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

    // Preserve every existing account role.
    if (Object.keys(updates).length > 0) {
      transaction.update(profileRef, updates);
    }
  });
}

export function subscribeToProfile(uid, onData, onError) {
  return onSnapshot(
    doc(db, "users", uid),
    { includeMetadataChanges: true },
    (snapshot) => {
      onData(snapshot.exists() ? snapshot.data() : null);
    },
    onError
  );
}