import { describe, it, expect } from "vitest";
import { getRatingSummary } from "../features/ratings/ratingSummary.js";

describe("getRatingSummary", () => {
  it("handles a cafe with no reviews", () => {
    expect(getRatingSummary([])).toEqual({
      average: null,
      count: 0,
    });
  });

  it("shows one decimal place for a single review", () => {
    expect(getRatingSummary([{ rating: 5 }])).toEqual({
      average: "5.0",
      count: 1,
    });
  });

  it("calculates and rounds the average of multiple reviews", () => {
    const reviews = [
      { rating: 5 },
      { rating: 4 },
      { rating: 1 },
    ];

    expect(getRatingSummary(reviews)).toEqual({
      average: "3.3",
      count: 3,
    });
  });
});