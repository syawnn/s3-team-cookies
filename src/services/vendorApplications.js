// Shared setup: student café applications and admin approval
// Owner: 2410376

import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  where,
} from "firebase/firestore";

import { auth, db } from "../firebase.js";

export function subscribeToMyShops(uid, onData, onError) {
  const myShops = query(
    collection(db, "vendors"),
    where("ownerUid", "==", uid)
  );

  return onSnapshot(
    myShops,
    (snapshot) => {
      onData(
        snapshot.docs.map((document) => ({
          ...document.data(),
          id: document.id,
        }))
      );
    },
    onError
  );
}

export function subscribeToPendingShops(onData, onError) {
  const pendingShops = query(
    collection(db, "vendors"),
    where("approved", "==", false)
  );

  return onSnapshot(
    pendingShops,
    (snapshot) => {
      onData(
        snapshot.docs.map((document) => ({
          ...document.data(),
          id: document.id,
        }))
      );
    },
    onError
  );
}

export async function submitVendorApplication(user, values) {
  if (!user || auth.currentUser?.uid !== user.uid) {
    throw new Error("Please sign in before applying.");
  }

  const name = values.name.trim();
  const location = values.location.trim();
  const openHours = values.openHours.trim();

  if (!name || !location || !openHours) {
    throw new Error("Fill in all three fields.");
  }

  if (
    name.length > 100 ||
    location.length > 160 ||
    openHours.length > 100
  ) {
    throw new Error("Please shorten the café details.");
  }

  const ownShopsQuery = query(
    collection(db, "vendors"),
    where("ownerUid", "==", user.uid)
  );

  const [profile, ownShops] = await Promise.all([
    getDoc(doc(db, "users", user.uid)),
    getDocs(ownShopsQuery),
  ]);

  if (!profile.exists() || profile.data().role !== "student") {
    throw new Error("Only student accounts can apply.");
  }

  if (!ownShops.empty) {
    throw new Error(
      "You already have a café or a pending application."
    );
  }

  // A fixed application ID avoids duplicate submissions
  // from repeated clicks or multiple tabs.
  const applicationRef = doc(
    db,
    "vendors",
    `application-${user.uid}`
  );

  await setDoc(applicationRef, {
    name,
    location,
    openHours,
    ownerUid: user.uid,
    approved: false,
    isOpen: false,
    prepMinutes: 5,
    createdAt: serverTimestamp(),
  });
}

export async function approveVendorApplication(vendorId) {
  const adminUid = auth.currentUser?.uid;

  if (!adminUid) {
    throw new Error("Please sign in as admin.");
  }

  const adminRef = doc(db, "users", adminUid);
  const vendorRef = doc(db, "vendors", vendorId);

  await runTransaction(db, async (transaction) => {
    const admin = await transaction.get(adminRef);
    const vendor = await transaction.get(vendorRef);

    if (!admin.exists() || admin.data().role !== "admin") {
      throw new Error("Only an admin can approve applications.");
    }

    if (!vendor.exists()) {
      throw new Error("This application no longer exists.");
    }

    const shop = vendor.data();

    if (shop.approved !== false) {
      throw new Error("This café is no longer pending approval.");
    }

    if (
      typeof shop.ownerUid !== "string" ||
      !shop.ownerUid ||
      shop.ownerUid.includes("/")
    ) {
      throw new Error("The application has an invalid owner UID.");
    }

    const ownerRef = doc(db, "users", shop.ownerUid);
    const owner = await transaction.get(ownerRef);

    if (!owner.exists() || owner.data().role !== "student") {
      throw new Error(
        "The applicant must have an existing student profile."
      );
    }

    // Both changes succeed together, or neither is saved.
    transaction.update(vendorRef, {
      approved: true,
    });

    transaction.update(ownerRef, {
      role: "vendor",
    });
  });
}