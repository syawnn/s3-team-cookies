// Feature: Ratings and Reviews
// Owner: 2410376

import { readFileSync } from "node:fs";
import { before, beforeEach, after, test } from "node:test";
import {
  initializeTestEnvironment,
  assertFails,
  assertSucceeds,
} from "@firebase/rules-unit-testing";
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
} from "firebase/firestore";

let environment;

const shopId = "2410376-the-daily-bite";

function database(uid) {
  return uid
    ? environment.authenticatedContext(uid).firestore()
    : environment.unauthenticatedContext().firestore();
}

function reviewRef(db, uid) {
  return doc(db, "vendors", shopId, "reviews", uid);
}

function validReview(uid) {
  return {
    studentUid: uid,
    rating: 5,
    comment: "Great food and friendly service.",
    updatedAt: serverTimestamp(),
  };
}

before(async () => {
  environment = await initializeTestEnvironment({
    projectId: "demo-ratings-tests",
    firestore: {
      host: "127.0.0.1",
      port: 8080,
      rules: readFileSync(
        new URL("../firestore.rules", import.meta.url),
        "utf8"
      ),
    },
  });
});

beforeEach(async () => {
  await environment.clearFirestore();

  await environment.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();

    await setDoc(doc(db, "users", "student-a"), {
      role: "student",
    });

    await setDoc(doc(db, "users", "student-b"), {
      role: "student",
    });

    await setDoc(doc(db, "users", "vendor-a"), {
      role: "vendor",
    });

    await setDoc(doc(db, "vendors", shopId), {
      approved: true,
      ownerUid: "vendor-a",
    });

    await setDoc(reviewRef(db, "student-a"), {
      studentUid: "student-a",
      rating: 4,
      comment: "Good food.",
      updatedAt: Timestamp.now(),
    });
  });
});

after(async () => {
  await environment?.cleanup();
});

test("Visitors can read reviews for an approved shop", async () => {
  const db = database();

  await assertSucceeds(
    getDocs(collection(db, "vendors", shopId, "reviews"))
  );
});

test("A student can create their own review", async () => {
  const db = database("student-b");

  await assertSucceeds(
    setDoc(reviewRef(db, "student-b"), validReview("student-b"))
  );
});

test("A student can update their own review", async () => {
  const db = database("student-a");

  await assertSucceeds(
    updateDoc(reviewRef(db, "student-a"), {
      rating: 3,
      comment: "The food was good but service was slow.",
      updatedAt: serverTimestamp(),
    })
  );
});

test("A student can delete their own review", async () => {
  const db = database("student-a");

  await assertSucceeds(deleteDoc(reviewRef(db, "student-a")));
});

test("Another student cannot edit the author's review", async () => {
  const db = database("student-b");

  await assertFails(
    updateDoc(reviewRef(db, "student-a"), {
      comment: "Changed by someone else.",
      updatedAt: serverTimestamp(),
    })
  );
});

test("Another student cannot delete the author's review", async () => {
  const db = database("student-b");

  await assertFails(deleteDoc(reviewRef(db, "student-a")));
});

test("A vendor cannot submit a review", async () => {
  const db = database("vendor-a");

  await assertFails(
    setDoc(reviewRef(db, "vendor-a"), validReview("vendor-a"))
  );
});

test("A visitor cannot submit a review", async () => {
  const db = database();

  await assertFails(
    setDoc(reviewRef(db, "visitor"), validReview("visitor"))
  );
});

for (const rating of [0, 6, 2.5]) {
  test(`Invalid rating ${rating} is rejected`, async () => {
    const db = database("student-b");

    await assertFails(
      setDoc(reviewRef(db, "student-b"), {
        ...validReview("student-b"),
        rating,
      })
    );
  });
}

test("A student cannot claim another student's identity", async () => {
  const db = database("student-b");

  await assertFails(
    setDoc(reviewRef(db, "student-b"), {
      ...validReview("student-b"),
      studentUid: "student-a",
    })
  );
});

test("A review cannot contain unexpected fields", async () => {
  const db = database("student-b");

  await assertFails(
    setDoc(reviewRef(db, "student-b"), {
      ...validReview("student-b"),
      approved: true,
    })
  );
});

test("An empty comment is rejected", async () => {
  const db = database("student-b");

  await assertFails(
    setDoc(reviewRef(db, "student-b"), {
      ...validReview("student-b"),
      comment: "",
    })
  );
});