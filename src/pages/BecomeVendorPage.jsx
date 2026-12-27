// Shared feature: student café applications
// Owner: 2410376

import { useEffect, useState } from "react";
import { Link } from "react-router";

import { useAuth } from "../hooks/useAuth.js";
import { Loading } from "../components/Status.jsx";
import {
  submitVendorApplication,
  subscribeToMyShops,
} from "../services/vendorApplications.js";

import "./BecomeVendorPage.css";

function BecomeVendorPage() {
  const { user, role } = useAuth();
  const uid = user?.uid;

  const [values, setValues] = useState({
    name: "",
    location: "",
    openHours: "",
  });

  const [shopState, setShopState] = useState({
    uid: null,
    shops: [],
    error: null,
  });

  const [busy, setBusy] = useState(false);
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    if (!uid) return;

    let active = true;

    const unsubscribe = subscribeToMyShops(
      uid,
      (shops) => {
        if (active) {
          setShopState({ uid, shops, error: null });
        }
      },
      (err) => {
        if (active) {
          setShopState({
            uid,
            shops: [],
            error: err.message,
          });
        }
      }
    );

    return () => {
      active = false;
      unsubscribe();
    };
  }, [uid]);

  function handleChange(event) {
    const { name, value } = event.target;

    setValues((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (busy) return;

    setBusy(true);
    setSubmitError("");

    try {
      await submitVendorApplication(user, values);
    } catch (err) {
      setSubmitError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (!uid) {
    return <p>Please <Link to="/login">log in</Link> first.</p>;
  }

  if (shopState.uid !== uid) {
    return <Loading />;
  }

  if (shopState.error) {
    return <p role="alert">{shopState.error}</p>;
  }

  const myShop =
    shopState.shops.find((shop) => shop.approved === true) ??
    shopState.shops[0];

  if (myShop) {
    return (
      <section className="card vendor-application-page">
        <p className="application-eyebrow">SELL ON CAMPUSEATS</p>
        <h2>{myShop.name}</h2>

        {myShop.approved ? (
          <>
            <p role="status">Your café has been approved.</p>

            {role === "vendor" ? (
              <Link className="btn" to="/dashboard">
                Open dashboard
              </Link>
            ) : (
              <p>
                Your vendor access is being updated. If this
                message remains, contact the admin.
              </p>
            )}
          </>
        ) : (
          <>
            <span className="application-pending">
              Pending approval
            </span>

            <p>
              Your application was submitted. An admin will
              review your café before it appears in the vendor list.
            </p>

            <Link to="/">Back to cafés</Link>
          </>
        )}
      </section>
    );
  }

  if (role !== "student") {
    return (
      <section className="card vendor-application-page">
        <h2>Sell food</h2>
        <p>Only student accounts can submit a café application.</p>
      </section>
    );
  }

  return (
    <section className="card vendor-application-page">
      <p className="application-eyebrow">SELL ON CAMPUSEATS</p>
      <h2>Open your café</h2>

      <p className="muted">
        Tell us about your café. After admin approval,
        you can manage its menu and orders from your dashboard.
      </p>

      <form
        className="vendor-application-form"
        onSubmit={handleSubmit}
      >
        <fieldset disabled={busy}>
          <legend>Café details</legend>

          <label>
            Café name
            <input
              name="name"
              value={values.name}
              onChange={handleChange}
              maxLength={100}
              placeholder="Your café name"
              required
            />
          </label>

          <label>
            Location
            <input
              name="location"
              value={values.location}
              onChange={handleChange}
              maxLength={160}
              placeholder="e.g. Student Center"
              required
            />
          </label>

          <label>
            Opening hours
            <input
              name="openHours"
              value={values.openHours}
              onChange={handleChange}
              maxLength={100}
              placeholder="e.g. 8:00 am – 9:00 pm"
              required
            />
          </label>

          <button className="btn" type="submit">
            {busy ? "Submitting…" : "Submit application"}
          </button>
        </fieldset>

        {submitError && <p role="alert">{submitError}</p>}
      </form>
    </section>
  );
}

export default BecomeVendorPage;