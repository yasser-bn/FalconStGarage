import { CONFIG, T, WHY_US } from "../content/copy";

export default function WhyUs({ lang }) {
  const t = T[lang];
  return (
    <section id="why" className="band on-ink why" aria-labelledby="why-heading">
      <div className="container">
        <h2 id="why-heading">{t.whyHeading}</h2>
        <ul className="process" role="list">
          {WHY_US[lang].map(({ label, description }) => <li key={label}><h3>{label}</h3><p>{description}</p></li>)}
        </ul>
        {CONFIG.makes.length > 0 && (
          <div className="makes">
            <h3>{t.makes}</h3>
            <ul role="list">{CONFIG.makes.map((make) => <li key={make}><bdi dir="ltr">{make}</bdi></li>)}</ul>
          </div>
        )}
      </div>
    </section>
  );
}
