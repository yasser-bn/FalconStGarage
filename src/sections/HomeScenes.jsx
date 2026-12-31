import { useEffect, useRef } from "react";
import DashLamp from "../ds/DashLamp";
import OpenStatus from "../ds/OpenStatus";
import Photo from "../ds/Photo";
import QuoteLink from "../ds/QuoteLink";
import { CONFIG, T } from "../content/copy";
import { homePhoto } from "../content/photos";
import { CHECKER_COPY, SYMPTOMS } from "../content/symptoms";
import { track } from "../lib/analytics";
import { homePath, pagePath } from "../lib/routes";
import { useSceneSteps } from "../lib/useSceneSteps";
import ServicesScene from "./ServicesScene";

// One sign for each answer: do not drive, book soon, no rush.
const HOME_SIGNS = ["oil-light", "engine-light", "service-due"].map((id) => SYMPTOMS.find((sign) => sign.id === id));

// Each scene has its own track: its panel rests there, then scrolls away. Panels never overlap.
// The veils and edges are the light going down on one picture and up on the next, see motion.css.
function Scene({ name, labelledBy, eager = false, sizes = "100vw", light, children }) {
  return (
    <div className={`track track-${name}`}>
      <section className={`scene scene-${name} on-ink`} aria-labelledby={labelledBy}>
        <Photo {...homePhoto(name)} sizes={sizes} className="scene-media" eager={eager}>
          {light}
          <i className="veil veil-in" /><i className="veil veil-out" />
          <i className="edge edge-top" /><i className="edge edge-bottom" />
        </Photo>
        <div className="container scene-text">{children}</div>
      </section>
    </div>
  );
}

// Keyboard focus on a control half scrolled away: rest its scene, so the whole control is in view.
function showFocusedScene({ target }) {
  const scene = target.closest(".scene");
  if (!scene || !target.matches(":focus-visible") || getComputedStyle(scene).position !== "sticky") return;
  requestAnimationFrame(() => {
    const { top, bottom } = target.getBoundingClientRect();
    if (top < 0 || bottom > window.innerHeight) scene.parentElement.scrollIntoView({ behavior: "instant" });
  });
}

/** The five full-screen scenes of the home page. */
export default function HomeScenes({ lang }) {
  const t = T[lang];
  const book = (placement) => (
    <QuoteLink className="btn btn-primary" lang={lang} pathname={homePath(lang)} onClick={() => track("quote_cta_clicked", { lang, pageType: "home", placement })}>{t.openingCta}</QuoteLink>
  );
  const check = pagePath(lang, "check");
  // Collection is only offered when the owner lists areas.
  const collects = Boolean(CONFIG.collectionAreas?.[lang]?.length);
  const { levels } = CHECKER_COPY[lang];
  const signs = useRef(null);
  const scenes = useRef(null);
  useSceneSteps(scenes);
  // The dashboard lamps light together once, the first time the list is fully in view.
  useEffect(() => {
    const list = signs.current;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      list.classList.add("is-lit");
      observer.disconnect();
    }, { threshold: 0.9 });
    observer.observe(list);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={scenes} className="scenes" onFocus={showFocusedScene}>
      <Scene name="opening" labelledBy="hero-heading" sizes="122vh" eager light={<><i className="opening-shade" /><i className="opening-beam" /></>}>
        <h1 id="hero-heading">{t.heroTitle}</h1>
        <p>{t.heroBody}</p>
        {book("hero")}
        <div className="opening-status"><OpenStatus lang={lang} /></div>
      </Scene>

      <Scene name="found" labelledBy="found-heading">
        <h2 id="found-heading">{t.foundTitle}</h2>
        <p>{t.foundBody}</p>
      </Scene>

      <ServicesScene lang={lang} />

      <Scene name="warning" labelledBy="light-heading">
        <h2 id="light-heading">{t.lightTitle}</h2>
        <div>
          <p>{t.lightBody}</p>
          <ul ref={signs} className="signs">
            {HOME_SIGNS.map((sign) => (
              <li key={sign.id}>
                <a href={`${check}?sign=${sign.id}#check`} data-sign={sign.id} data-level={sign.level}>
                  <DashLamp sign={sign.id} />
                  <span className="sign-name">{sign[lang]}</span>{" "}
                  <span className="sign-verdict">{levels[sign.level].title}</span>
                </a>
              </li>
            ))}
          </ul>
          <a className="link scene-more" href={check}>{t.fullCheck}</a>
        </div>
      </Scene>

      <Scene name="keys" labelledBy="keys-heading">
        <h2 id="keys-heading">{t.keysTitle}</h2>
        <p>{collects ? t.keysCollectBody : t.keysBody}</p>
        <div className="scene-actions">
          {book("keys")}
          {collects && <a className="link scene-aside" href={pagePath(lang, "collection")}>{t.areasLink}</a>}
        </div>
      </Scene>
    </div>
  );
}
