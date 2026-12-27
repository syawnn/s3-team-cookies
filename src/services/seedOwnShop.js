// Shared setup: Group shops
// Owner: 2410376

import { doc, runTransaction } from "firebase/firestore";
import { auth, db } from "../firebase.js";

export async function loadSeedShops() {
  const response = await fetch("/api/vendors.json", {
    cache: "no-cache",
  });

  if (!response.ok) {
    throw new Error("Could not load vendors.json.");
  }

  const shops = await response.json();

  if (!Array.isArray(shops)) {
    throw new Error("The café data must be an array.");
  }

  return shops;
}

export async function seedOwnShop(shopId, ownerUid) {
  const uid = ownerUid.trim();
  const adminUid = auth.currentUser?.uid;

  if (!adminUid) {
    throw new Error("Sign in with your admin account first.");
  }

  if (!uid || uid.includes("/")) {
    throw new Error("Enter a valid vendor account UID.");
  }

  const shops = await loadSeedShops();
  const shop = shops.find((entry) => entry.id === shopId);

  if (
    !shop ||
    typeof shop.id !== "string" ||
    shop.id.includes("/") ||
    typeof shop.name !== "string" ||
    !Array.isArray(shop.menu) ||
    shop.menu.length === 0
  ) {
    throw new Error("Choose a café with a valid menu.");
  }

  // Keep each transaction comfortably within Firestore's write limit.
  if (shop.menu.length > 400) {
    throw new Error("This café has too many items for this seed page.");
  }

  const ids = shop.menu.map((item) => item.id);

  if (
    ids.some(
      (id) => typeof id !== "string" || !id || id.includes("/")
    ) ||
    new Set(ids).size !== ids.length
  ) {
    throw new Error("Menu IDs must be valid and unique.");
  }

  const adminRef = doc(db, "users", adminUid);
  const ownerRef = doc(db, "users", uid);
  const vendorRef = doc(db, "vendors", shop.id);
  const menuRefs = ids.map((id) =>
    doc(db, "vendors", shop.id, "menu", id)
  );

  await runTransaction(db, async (transaction) => {
    const admin = await transaction.get(adminRef);
    const owner = await transaction.get(ownerRef);
    const existingShop = await transaction.get(vendorRef);

    if (!admin.exists() || admin.data().role !== "admin") {
      throw new Error("Use an admin account to create group shops.");
    }

    if (!owner.exists() || owner.data().role !== "vendor") {
      throw new Error("This UID must have an existing vendor profile.");
    }

    if (existingShop.exists()) {
      throw new Error(
        "This café already exists. No data was overwritten."
      );
    }

    // Complete all reads before creating any documents.
    for (const menuRef of menuRefs) {
      const existingItem = await transaction.get(menuRef);

      if (existingItem.exists()) {
        throw new Error(
          "Menu data already exists. No data was overwritten."
        );
      }
    }

    const { id, menu, ...details } = shop;

    transaction.set(vendorRef, {
      ...details,
      ownerUid: uid,
      approved: true,
      prepMinutes: details.prepMinutes ?? 5,
    });

    menu.forEach(({ id: itemId, ...item }) => {
      transaction.set(
        doc(db, "vendors", id, "menu", itemId),
        item
      );
    });
  });

  return {
    name: shop.name,
    count: shop.menu.length,
  };
}