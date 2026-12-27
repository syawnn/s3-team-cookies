// Feature: Ratings and Reviews
// Owner: 2410376

import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import { db } from "../../firebase.js";

export function subscribeToReviews(vendorId, onReviews, onError) {
  const reviewsRef = collection(db, "vendors", vendorId, "reviews");

  return onSnapshot(
    reviewsRef,
    { includeMetadataChanges: true },
    (snapshot) => {
      const reviews = snapshot.docs.map((document) => ({
        ...document.data(),
        id: document.id,
        hasPendingWrites: document.metadata.hasPendingWrites,
      }));

      onReviews(reviews, {
        fromCache: snapshot.metadata.fromCache,
        hasPendingWrites: snapshot.metadata.hasPendingWrites,
      });
    },
    onError
  );
}

export function saveReview(vendorId, studentUid, rating, comment) {
  const score = Number(rating);
  const text = comment.trim();

  if (!Number.isInteger(score) || score < 1 || score > 5) {
    throw new Error("Choose a rating from 1 to 5.");
  }

  if (text.length < 3 || text.length > 500) {
    throw new Error("Write a review between 3 and 500 characters.");
  }

  const reviewRef = doc(
    db,
    "vendors",
    vendorId,
    "reviews",
    studentUid
  );

  return setDoc(reviewRef, {
    studentUid,
    rating: score,
    comment: text,
    updatedAt: serverTimestamp(),
  });
}

export function deleteReview(vendorId, studentUid) {
  const reviewRef = doc(
    db,
    "vendors",
    vendorId,
    "reviews",
    studentUid
  );

  return deleteDoc(reviewRef);
}