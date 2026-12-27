// Shared dashboard security tests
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
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import assert from "node:assert/strict";

let environment;

const shopId = "2410376-test-cafe";

function database(uid) {
  return uid
    ? environment.authenticatedContext(uid).firestore()
    : environment.unauthenticatedContext().firestore();
}

function orderRef(db, id = "existing-order") {
  return doc(db, "orders", id);
}

function queueRef(db, id = "existing-order") {
  return doc(db, "vendors", shopId, "queueEntries", id);
}

function menuRef(db, id = "test-item") {
  return doc(db, "vendors", shopId, "menu", id);
}

function orderData(studentUid = "student-a") {
  return {
    studentUid,
    studentName: "Test Student",
    mahallah: "Ali",
    pickupTime: "12:30",
    vendorId: shopId,
    vendorName: "Test Cafe",
    vendorOwnerUid: "vendor-a",
    items: [
      {
        itemId: "test-item",
        name: "Test drink",
        price: 5,
        qty: 1,
      },
    ],
    total: 5,
    status: "Received",
    createdAt: serverTimestamp(),
  };
}

function createOrderPair(db) {
  const batch = writeBatch(db);

  batch.set(orderRef(db, "new-order"), orderData());
  batch.set(queueRef(db, "new-order"), {
    status: "Received",
  });

  return batch.commit();
}

function changeStatusPair(db, status) {
  const batch = writeBatch(db);

  batch.update(orderRef(db), { status });
  batch.set(queueRef(db), { status });

  return batch.commit();
}

function cancelPair(db) {
  const batch = writeBatch(db);

  batch.delete(orderRef(db));
  batch.delete(queueRef(db));

  return batch.commit();
}

before(async () => {
  environment = await initializeTestEnvironment({
    projectId: "demo-dashboard-tests",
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

    for (const [uid, role] of [
      ["student-a", "student"],
      ["student-b", "student"],
      ["vendor-a", "vendor"],
      ["vendor-b", "vendor"],
      ["admin-a", "admin"],
    ]) {
      await setDoc(doc(db, "users", uid), { role });
    }

    await setDoc(doc(db, "vendors", shopId), {
      name: "Test Cafe",
      approved: true,
      isOpen: true,
      ownerUid: "vendor-a",
      prepMinutes: 5,
    });

    await setDoc(menuRef(db), {
      name: "Test drink",
      category: "Drinks",
      price: 5,
      available: true,
      halalStatus: "unknown",
      allergens: [],
    });

    await setDoc(orderRef(db), orderData());
    await setDoc(queueRef(db), { status: "Received" });
  });
});

after(async () => {
  await environment?.cleanup();
});

const cases = [
  [
    "Student can read their own order",
    "student-a",
    true,
    (db) => getDoc(orderRef(db)),
  ],
  [
    "Another student cannot read the order",
    "student-b",
    false,
    (db) => getDoc(orderRef(db)),
  ],
  [
    "Another vendor cannot read the order",
    "vendor-b",
    false,
    (db) => getDoc(orderRef(db)),
  ],
  [
    "Visitors cannot read private orders",
    null,
    false,
    (db) => getDoc(orderRef(db)),
  ],
  [
    "Students cannot list everyone's orders",
    "student-a",
    false,
    (db) => getDocs(collection(db, "orders")),
  ],
  [
    "Owner can query orders for the dashboard",
    "vendor-a",
    true,
    (db) =>
      getDocs(
        query(
          collection(db, "orders"),
          where("vendorOwnerUid", "==", "vendor-a")
        )
      ),
  ],
  [
    "Owner can query cafe orders for insights",
    "vendor-a",
    true,
    (db) =>
      getDocs(
        query(
          collection(db, "orders"),
          where("vendorId", "==", shopId)
        )
      ),
  ],
  [
    "Visitors can read the public queue",
    null,
    true,
    (db) =>
      getDocs(
        query(
          collection(db, "vendors", shopId, "queueEntries"),
          where("status", "in", ["Received", "Preparing"])
        )
      ),
  ],
  [
    "Owner can add a menu item",
    "vendor-a",
    true,
    (db) =>
      setDoc(menuRef(db, "new-item"), {
        name: "New drink",
        category: "Drinks",
        price: 6,
        available: true,
      }),
  ],
  [
    "Owner can change availability",
    "vendor-a",
    true,
    (db) => updateDoc(menuRef(db), { available: false }),
  ],
  [
    "Owner can update halal and allergens",
    "vendor-a",
    true,
    (db) =>
      updateDoc(menuRef(db), {
        halalStatus: "unknown",
        allergens: ["milk"],
      }),
  ],
  [
    "Owner can delete a menu item",
    "vendor-a",
    true,
    (db) => deleteDoc(menuRef(db)),
  ],
  [
    "Student cannot change menu availability",
    "student-a",
    false,
    (db) => updateDoc(menuRef(db), { available: false }),
  ],
  [
    "Another vendor cannot change this menu",
    "vendor-b",
    false,
    (db) => updateDoc(menuRef(db), { available: false }),
  ],
  [
    "Availability must be a boolean",
    "vendor-a",
    false,
    (db) => updateDoc(menuRef(db), { available: "yes" }),
  ],
  [
    "Owner cannot transfer cafe ownership",
    "vendor-a",
    false,
    (db) =>
      updateDoc(doc(db, "vendors", shopId), {
        ownerUid: "vendor-b",
      }),
  ],
  [
    "Owner cannot change approval",
    "vendor-a",
    false,
    (db) =>
      updateDoc(doc(db, "vendors", shopId), {
        approved: false,
      }),
  ],
  [
    "Student can create an order and queue entry together",
    "student-a",
    true,
    (db) => createOrderPair(db),
  ],
  [
    "Order creation without a queue entry is rejected",
    "student-a",
    false,
    (db) => setDoc(orderRef(db, "new-order"), orderData()),
  ],
  [
    "Owner can move order and queue to Preparing",
    "vendor-a",
    true,
    (db) => changeStatusPair(db, "Preparing"),
  ],
  [
    "Status update without queue update is rejected",
    "vendor-a",
    false,
    (db) =>
      updateDoc(orderRef(db), { status: "Preparing" }),
  ],
  [
    "Queue cannot claim a different order status",
    "vendor-a",
    false,
    (db) => setDoc(queueRef(db), { status: "Preparing" }),
  ],
  [
    "Owner cannot skip directly to Ready",
    "vendor-a",
    false,
    (db) => changeStatusPair(db, "Ready"),
  ],
  [
    "Student cannot change preparation status",
    "student-a",
    false,
    (db) => changeStatusPair(db, "Preparing"),
  ],
  [
    "Another vendor cannot change order status",
    "vendor-b",
    false,
    (db) => changeStatusPair(db, "Preparing"),
  ],
  [
    "Owner cannot alter the order total",
    "vendor-a",
    false,
    (db) => updateDoc(orderRef(db), { total: 1 }),
  ],
  [
    "Public queue cannot contain customer details",
    "vendor-a",
    false,
    (db) =>
      setDoc(queueRef(db), {
        status: "Received",
        studentName: "Private customer",
      }),
  ],
  [
    "A queue entry requires a matching order",
    "student-a",
    false,
    (db) =>
      setDoc(queueRef(db, "missing-order"), {
        status: "Received",
      }),
  ],
  [
    "Student can cancel a Received order and its queue entry",
    "student-a",
    true,
    (db) => cancelPair(db),
  ],
  [
    "Cancelling only the private order is rejected",
    "student-a",
    false,
    (db) => deleteDoc(orderRef(db)),
  ],
  [
    "Deleting only the queue entry is rejected",
    "student-a",
    false,
    (db) => deleteDoc(queueRef(db)),
  ],
  [
    "Student can change pickup time while Received",
    "student-a",
    true,
    (db) =>
      updateDoc(orderRef(db), { pickupTime: "13:00" }),
  ],
];

for (const [name, uid, allowed, action] of cases) {
  test(name, async () => {
    const assertion = allowed ? assertSucceeds : assertFails;
    await assertion(action(database(uid)));
  });
}

test("Student cannot cancel an order already Preparing", async () => {
  await environment.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();

    await updateDoc(orderRef(db), { status: "Preparing" });
    await updateDoc(queueRef(db), { status: "Preparing" });
  });

  await assertFails(cancelPair(database("student-a")));
});

test("Student cannot change pickup time after preparation starts", async () => {
  await environment.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();

    await updateDoc(orderRef(db), { status: "Preparing" });
    await updateDoc(queueRef(db), { status: "Preparing" });
  });

  await assertFails(
    updateDoc(orderRef(database("student-a")), {
      pickupTime: "13:00",
    })
  );
});

function applicationRef(db) {
  return doc(db, "vendors", "application-student-b");
}

function applicationData() {
  return {
    name: "Test Applicant Cafe",
    location: "Student Center",
    openHours: "8:00 am - 9:00 pm",
    ownerUid: "student-b",
    approved: false,
    isOpen: false,
    prepMinutes: 5,
    createdAt: serverTimestamp(),
  };
}

async function seedPendingApplication() {
  await environment.withSecurityRulesDisabled(async (context) => {
    await setDoc(
      applicationRef(context.firestore()),
      applicationData()
    );
  });
}

test("Student can submit their own pending cafe", async () => {
  const db = database("student-b");

  await assertSucceeds(
    setDoc(applicationRef(db), applicationData())
  );
});

test("Student cannot create a pre-approved cafe", async () => {
  const db = database("student-b");

  await assertFails(
    setDoc(applicationRef(db), {
      ...applicationData(),
      approved: true,
    })
  );
});

test("Student cannot submit a cafe owned by another account", async () => {
  const db = database("student-b");

  await assertFails(
    setDoc(applicationRef(db), {
      ...applicationData(),
      ownerUid: "student-a",
    })
  );
});

test("Student cannot overwrite an existing application", async () => {
  await seedPendingApplication();

  const db = database("student-b");

  await assertFails(
    setDoc(applicationRef(db), applicationData())
  );
});

test("Visitors cannot read a pending application", async () => {
  await seedPendingApplication();

  await assertFails(
    getDoc(applicationRef(database()))
  );
});

test("Student cannot approve their own application", async () => {
  await seedPendingApplication();

  await assertFails(
    updateDoc(applicationRef(database("student-b")), {
      approved: true,
    })
  );
});

test("Student cannot promote themselves to vendor", async () => {
  const db = database("student-b");

  await assertFails(
    updateDoc(doc(db, "users", "student-b"), {
      role: "vendor",
    })
  );
});

test("Admin can approve the cafe and assign vendor access together", async () => {
  await seedPendingApplication();

  const db = database("admin-a");
  const batch = writeBatch(db);

  batch.update(applicationRef(db), {
    approved: true,
  });

  batch.update(doc(db, "users", "student-b"), {
    role: "vendor",
  });

  await assertSucceeds(batch.commit());

  const shop = await getDoc(applicationRef(db));
  const owner = await getDoc(doc(db, "users", "student-b"));

  assert.equal(shop.data().approved, true);
  assert.equal(owner.data().role, "vendor");
});