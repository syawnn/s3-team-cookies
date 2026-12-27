// Feature: Ratings and Reviews
// Owner: 2410376

export function getRatingSummary(reviews) {
  if (reviews.length === 0) {
    return {
      average: null,
      count: 0,
    };
  }

  const total = reviews.reduce(
    (sum, review) => sum + review.rating,
    0
  );

  return {
    average: (total / reviews.length).toFixed(1),
    count: reviews.length,
  };
}