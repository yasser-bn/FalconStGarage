import Icon from "./Icon";

export default function RatingStars({ value, max = 5, size = 16, lang = "en" }) {
  return (
    <span className="stars" role="img" aria-label={lang === "ar" ? `${value} من ${max}` : `${value} out of ${max}`}>
      {Array.from({ length: max }, (_, index) => <Icon key={index} name="star" size={size} strokeWidth={1.5} fill={index < Math.round(value) ? "currentColor" : "none"} />)}
    </span>
  );
}
