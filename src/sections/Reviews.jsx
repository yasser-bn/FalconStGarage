import RatingStars from "../ds/RatingStars";
import { MAPS_URL, T } from "../content/copy";
import { track } from "../lib/analytics";
import { useReviews } from "../lib/reviewsSource";

/** Shows nothing until real Google reviews are connected. */
export default function Reviews({ lang }) {
  const isAr = lang === "ar";
  const t = T[lang];
  const reviews = useReviews();
  if (reviews.status !== "ok" && reviews.status !== "stale") return null;
  const formatDate = (value) => {
    const date = new Date(value || NaN);
    return Number.isNaN(date.getTime()) ? "" : new Intl.DateTimeFormat(isAr ? "ar-AE" : "en-AE", { dateStyle: "medium" }).format(date);
  };
  return (
    <section id="reviews" className="section reviews" aria-labelledby="reviews-heading">
      <div className="container">
        <div className="section-head">
          <h2 id="reviews-heading">{t.reviewsHeading}</h2>
          <div className="reviews-score">
            <strong>{reviews.rating}</strong>
            <div>
              <RatingStars value={reviews.rating || 0} size={18} lang={lang} />
              <p>{reviews.count} {t.googleReviewsLabel}{reviews.fetchedAt && <>, {isAr ? "بتاريخ" : "as of"} {formatDate(reviews.fetchedAt)}</>}</p>
            </div>
          </div>
        </div>
        <ul className="reviews-list">
          {reviews.reviews.map((review) => (
            <li key={`${review.name}-${review.date}`}>
              <RatingStars value={review.stars || 0} lang={lang} />
              <blockquote>{review.comment ? `“${review.comment}”` : t.reviewNoComment}</blockquote>
              <p>{review.name}{formatDate(review.date) && <>, {formatDate(review.date)}</>}</p>
            </li>
          ))}
        </ul>
        {MAPS_URL && <a className="link" href={MAPS_URL} target="_blank" rel="noopener noreferrer" onClick={() => track("google_reviews_clicked", { lang, pageType: "home", placement: "reviews" })}>{t.googleReviewsCta}</a>}
      </div>
    </section>
  );
}
