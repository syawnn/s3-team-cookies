// Shared dashboard: menu management
// Owner: 2410376

import {
  collection,
  deleteDoc,
  doc,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import { db } from "../firebase.js";

export async function addMenuItem(vendorId, values) {
  const name = values.name.trim();
  const description = values.description.trim();
  const category = values.category.trim();
  const price = Number(values.price);

  if (!name || !category) {
    throw new Error("Enter the item name and category.");
  }

  if (!Number.isFinite(price) || price <= 0) {
    throw new Error("Enter a price greater than RM 0.");
  }

  const menuRef = collection(db, "vendors", vendorId, "menu");
  const generatedId = doc(menuRef).id;
  const matric = vendorId.split("-")[0];
  const itemId = `${matric}-${generatedId}`;

  await setDoc(doc(menuRef, itemId), {
    name,
    description,
    category,
    price: Math.round(price * 100) / 100,
    available: true,
    halalStatus: "unknown",
    allergens: [],
  });
}

export function setItemAvailable(vendorId, itemId, available) {
  return updateDoc(
    doc(db, "vendors", vendorId, "menu", itemId),
    { available }
  );
}

export function deleteMenuItem(vendorId, itemId) {
  return deleteDoc(
    doc(db, "vendors", vendorId, "menu", itemId)
  );
}