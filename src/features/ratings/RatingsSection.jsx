// Feature: Ratings and Reviews
// Owner: 2410376

import { useEffect, useState } from "react";
import { Link } from "react-router";
import { useAuth } from "../../hooks/useAuth.js";
import {
  deleteReview,
  saveReview,
  subscribeToReviews,
} from "./reviewsService.js";
import "./RatingsSection.css";

function ReviewForm({ vendorId, user, existingReview }) {
  const [rating, setRating] = useState(existingReview?.rating ?? 5);
  const [comment, setComment] = useState(existingReview?.comment ?? "");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    setError("");

    try {
      await saveReview(vendorId, user.uid, rating, comment);
      setMessage("Your review was saved.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    if (!window.confirm("Delete your review?")) return;

    setBusy(true);
    setMessage("");
    setError("");

    try {
      await deleteReview(vendorId, user.uid);
      setRating(5);
      setComment("");
      setMessage("Your review was deleted.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card ratings-form">
      <h4>{existingReview ? "Edit your review" : "Write a review"}</h4>

      <fieldset disabled={busy}>
        <legend>Your rating and review</legend>

        <label>
          Rating
          <select
            value={rating}
            onChange={(event) => setRating(Number(event.target.value))}
          >
            {[5, 4, 3, 2, 1].map((score) => (
              <option key={score} value={score}>
                {score} {score === 1 ? "star" : "stars"}
              </option>
            ))}
          </select>
        </label>

        <label>
          Review
          <textarea
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            minLength={3}
            maxLength={500}
            rows={4}
            required
            placeholder="How was the food and service?"
          />
        </label>

        <p className="muted">{comment.length}/500 characters</p>

        <button type="submit">
          {busy ? "Please wait…" : "Save review"}
        </button>

        {existingReview && (
          <button type="button" onClick={handleDelete}>
            Delete my review
          </button>
        )}
      </fieldset>

      {message && <p role="status">{message}</p>}
      {error && <p role="alert">{error}</p>}
    </form>
  );
}

export default function RatingsSection({ vendorId }) {
  const { user, role, loading: authLoading } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    return subscribeToReviews(
      vendorId,
      (items) => {
        setReviews(items);
        setError("");
        setLoading(false);
      },
      (err) => {
        setError(err.message);
        setLoading(false);
      }
    );
  }, [vendorId]);

  if (loading) return <p>Loading reviews…</p>;

  if (error) {
    return (
      <section className="card">
        <h3>Ratings and Reviews</h3>
        <p role="alert">Could not load reviews: {error}</p>
      </section>
    );
  }

  const ownReview = reviews.find((review) => review.id === user?.uid);

  const average = reviews.length
    ? (
        reviews.reduce((total, review) => total + review.rating, 0) /
        reviews.length
      ).toFixed(1)
    : null;

  const sortedReviews = [...reviews].sort(
    (a, b) =>
      (b.updatedAt?.toMillis?.() ?? 0) -
      (a.updatedAt?.toMillis?.() ?? 0)
  );

  return (
    <section className="ratings-section">
      <h3 className="section-title">Ratings and Reviews</h3>

      <p>
        {average
          ? `★ ${average}/5 · ${reviews.length} review${reviews.length === 1 ? "" : "s"}`
          : "No reviews yet."}
      </p>

      {authLoading ? (
        <p>Checking your account…</p>
      ) : !user ? (
        <p>
          <Link to="/login">Log in</Link> with a student account to review.
        </p>
      ) : role === "student" ? (
        <ReviewForm
          key={`${vendorId}-${user.uid}`}
          vendorId={vendorId}
          user={user}
          existingReview={ownReview}
        />
      ) : (
        <p className="muted">
          You can read reviews. Use a student account to write one.
        </p>
      )}

      {sortedReviews.map((review) => (
        <article className="card ratings-review" key={review.id}>
          <h4>
            {review.id === user?.uid ? "Your review" : "Student review"}
          </h4>

          <p
            className="ratings-stars"
            aria-label={`${review.rating} out of 5 stars`}
          >
            {"★".repeat(review.rating)}
            {"☆".repeat(5 - review.rating)}
          </p>

          <p style={{ whiteSpace: "pre-wrap" }}>{review.comment}</p>

          <p className="muted">
            {review.updatedAt?.toDate
              ? review.updatedAt.toDate().toLocaleString("en-MY")
              : "Waiting to sync…"}
          </p>
        </article>
      ))}
    </section>
  );
}