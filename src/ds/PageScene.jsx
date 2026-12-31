import Photo from "./Photo";

/**
 * A page's opening: one photograph on the end side melting into black, the words on black.
 * Without a photograph it is a typographic opening. The text is in flow so long copy can grow.
 */
export default function PageScene({ id, title, intro, photo, children }) {
  return (
    <section className={`page-scene on-ink${photo ? "" : " is-typographic"}`} aria-labelledby={id}>
      {photo && (
        <Photo {...photo} className={`page-media ${photo.className}`} eager>
          <i className="page-light" />
        </Photo>
      )}
      <div className="container page-text">
        <h1 id={id}>{title}</h1>
        {intro && <p>{intro}</p>}
        {children}
      </div>
    </section>
  );
}
