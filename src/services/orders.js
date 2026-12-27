// Shared orders: students and vendor dashboard
// Owner: 2410376

import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  where,
  writeBatch,
  updateDoc,
  
} from "firebase/firestore";
import { db } from "../firebase.js";

export const STATUSES = [
  "Received",
  "Preparing",
  "Ready",
  "Collected",
];

export async function placeOrders(user, cart, details) {
  if (!user) {
    throw new Error("Please sign in before ordering.");
  }

  if (!cart.length) {
    throw new Error("Your cart is empty.");
  }

  const byVendor = new Map();

  for (const line of cart) {
    const vendorId = line.item.vendorId;

    if (!vendorId || !Number.isInteger(line.qty) || line.qty < 1) {
      throw new Error(
        "Some cart items are outdated. Clear your cart and add them again."
      );
    }

    const lines = byVendor.get(vendorId) ?? [];
    lines.push(line);
    byVendor.set(vendorId, lines);
  }

  const batch = writeBatch(db);

  for (const [vendorId, lines] of byVendor) {
    const vendorSnapshot = await getDoc(
      doc(db, "vendors", vendorId)
    );

    if (!vendorSnapshot.exists()) {
      throw new Error("A café in your cart no longer exists.");
    }

    const vendor = vendorSnapshot.data();

    if (
      vendor.approved !== true ||
      vendor.isOpen !== true ||
      !vendor.ownerUid
    ) {
      throw new Error(
        `${vendor.name || "This café"} is not accepting orders.`
      );
    }

    const items = [];

    for (const { item, qty } of lines) {
      const menuSnapshot = await getDoc(
        doc(db, "vendors", vendorId, "menu", item.id)
      );

      if (!menuSnapshot.exists()) {
        throw new Error(`${item.name} is no longer on the menu.`);
      }

      const currentItem = menuSnapshot.data();
      const price = Number(currentItem.price);

      if (
        currentItem.available !== true ||
        !Number.isFinite(price) ||
        price <= 0
      ) {
        throw new Error(`${currentItem.name} is unavailable.`);
      }

      // Ask the student to review a changed price before ordering.
      if (price !== Number(item.price)) {
        throw new Error(
          `The price of ${currentItem.name} changed. Remove it and add it again.`
        );
      }

      items.push({
        itemId: item.id,
        name: currentItem.name,
        price,
        qty,
      });
    }

    const totalCents = items.reduce(
      (sum, item) => sum + Math.round(item.price * 100) * item.qty,
      0
    );

    const orderRef = doc(collection(db, "orders"));

    batch.set(orderRef, {
      studentUid: user.uid,
      studentName: details.name.trim(),
      mahallah: details.mahallah,
      pickupTime: details.pickupTime,
      vendorId,
      vendorName: vendor.name,
      vendorOwnerUid: vendor.ownerUid,
      items,
      total: totalCents / 100,
      status: "Received",
      createdAt: serverTimestamp(),
    });

    batch.set(
      doc(db, "vendors", vendorId, "queueEntries", orderRef.id),
      { status: "Received" }
    );
  }

  // Either every café's order is saved, or none are.
  await batch.commit();
}

function listenToOrders(orderQuery, onData, onError) {
  return onSnapshot(
    orderQuery,
    (snapshot) => {
      const orders = snapshot.docs.map((document) => ({
        ...document.data(),
        id: document.id,
      }));

      orders.sort(
        (a, b) =>
          (b.createdAt?.toMillis?.() ?? 0) -
          (a.createdAt?.toMillis?.() ?? 0)
      );

      onData(orders);
    },
    onError
  );
}

export function subscribeToMyOrders(uid, onData, onError) {
  return listenToOrders(
    query(
      collection(db, "orders"),
      where("studentUid", "==", uid)
    ),
    onData,
    onError
  );
}

export function subscribeToVendorOrders(ownerUid, onData, onError) {
  return listenToOrders(
    query(
      collection(db, "orders"),
      where("vendorOwnerUid", "==", ownerUid)
    ),
    onData,
    onError
  );
}

export async function updateOrderStatus(orderId, status) {
  if (!STATUSES.includes(status)) {
    throw new Error("Invalid order status.");
  }

  const orderRef = doc(db, "orders", orderId);
  const snapshot = await getDoc(orderRef);

  if (!snapshot.exists()) {
    throw new Error("This order no longer exists.");
  }

  const { vendorId } = snapshot.data();
  const batch = writeBatch(db);

  batch.update(orderRef, { status });

  batch.set(
    doc(db, "vendors", vendorId, "queueEntries", orderId),
    { status }
  );

  await batch.commit();
}

export function changePickupTime(orderId, pickupTime) {
  return updateDoc(doc(db, "orders", orderId), { pickupTime });
}

export async function cancelOrder(orderId) {
  const orderRef = doc(db, "orders", orderId);
  const snapshot = await getDoc(orderRef);

  if (!snapshot.exists()) {
    throw new Error("This order no longer exists.");
  }

  const { vendorId } = snapshot.data();
  const batch = writeBatch(db);

  batch.delete(orderRef);

  batch.delete(
    doc(db, "vendors", vendorId, "queueEntries", orderId)
  );

  await batch.commit();
}