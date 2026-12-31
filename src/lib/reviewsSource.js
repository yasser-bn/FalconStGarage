import { createContext, createElement, useContext, useEffect, useState } from "react";
import config from "../../site.config.js";
import { withBase } from "./base";

const EMPTY = { status: "disabled", rating: null, count: 0, reviews: [], fetchedAt: null };
const ReviewsContext = createContext(EMPTY);

export function ReviewsProvider({ children }) {
  const [reviews, setReviews] = useState(EMPTY);
  useEffect(() => {
    if (!config.reviews) return undefined;
    const controller = new AbortController();
    fetch(withBase("/api/reviews"), { signal: controller.signal })
      .then((response) => response.ok ? response.json() : Promise.reject(new Error("reviews unavailable")))
      .then((data) => setReviews({ ...EMPTY, ...data }))
      .catch(() => {});
    return () => controller.abort();
  }, []);
  return createElement(ReviewsContext.Provider, { value: reviews }, children);
}

export function useReviews() {
  return useContext(ReviewsContext);
}
