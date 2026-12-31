function reviewText(review) {
  const text = review?.comment?.trim() || "";
  return text.slice(0, 4000);
}

function reviewName(review) {
  return review?.reviewer?.displayName?.trim() || "Google reviewer";
}

export function mapReviews(payload, fetchedAt = new Date().toISOString()) {
  const reviews = Array.isArray(payload?.reviews) ? payload.reviews : [];
  const stars = (value) => ({ ONE: 1, TWO: 2, THREE: 3, FOUR: 4, FIVE: 5 }[value] || Number(value) || null);
  return {
    rating: Number.isFinite(Number(payload?.averageRating)) ? Number(payload.averageRating) : null,
    count: Number.isFinite(Number(payload?.totalReviewCount)) ? Number(payload.totalReviewCount) : 0,
    fetchedAt,
    reviews: reviews.slice(0, 6).map((review) => ({
      name: reviewName(review),
      initials: reviewName(review).split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase(),
      stars: stars(review.starRating),
      date: review.createTime || review.updateTime || null,
      comment: reviewText(review),
    })),
  };
}
