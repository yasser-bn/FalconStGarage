import { useEffect, useRef, useState } from "react";
import { T } from "../content/copy";
import { RAIL, SERVICE_PHOTOS, serviceShot, serviceTile } from "../content/photos";
import { createChooser } from "../lib/chooser";
import { servicePath } from "../lib/routes";

// In the order shown. Each: page, then name and one line of help, in English then Arabic.
const HOME_SERVICES = [
  ["roadworthy", ["Vehicle inspection", "Check for faults before repair, renewal or purchase."], ["فحص المركبة", "فحص الأعطال قبل الإصلاح أو التجديد أو الشراء."]],
  ["engine-diagnostics", ["Diagnostics", "Computer checks for warning lights and starting problems."], ["تشخيص الأعطال", "فحص كمبيوتر للمبات التحذير ومشاكل التشغيل."]],
  ["battery-replacement", ["Battery", "Test and replace batteries when the car starts slowly."], ["البطارية", "فحص واستبدال البطارية عند بطء تشغيل السيارة."]],
  ["oil-change", ["Oil change", "Replace oil and filter and check fluids."], ["تغيير الزيت", "تغيير الزيت والفلتر وفحص السوائل."]],
  ["brake-repairs", ["Brakes", "Inspect brakes and replace pads."], ["المكابح", "فحص المكابح واستبدال الفحمات."]],
  ["tyres-wheels", ["Tyres", "Fit tyres, balance wheels and check alignment."], ["الإطارات", "تركيب الإطارات وترصيص العجلات وفحص الميزان."]],
  ["suspension", ["Suspension", "Check and repair suspension for a smoother ride."], ["نظام التعليق", "فحص وإصلاح نظام التعليق لقيادة أكثر سلاسة."]],
  ["air-conditioning", ["Air conditioning", "Diagnose and repair weak cabin cooling."], ["المكيف", "تشخيص وإصلاح ضعف تبريد المقصورة."]],
];

/**
 * The services. With a mouse on a wide screen: eight names beside one photograph of the
 * chosen service. Everywhere else, and without JavaScript: a grid of photographs.
 * home.css decides which; both are in the page, and hidden pictures are never fetched.
 */
export default function ServicesScene({ lang }) {
  const t = T[lang];
  const section = useRef(null);
  const shots = useRef([]);
  const chooser = useRef(null);
  const [shot, setShot] = useState({ chosen: 0, previous: null });
  // The other seven photographs are fetched once the scene is close.
  const [near, setNear] = useState(false);

  useEffect(() => {
    const rail = window.matchMedia(RAIL);
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && rail.matches) setNear(true);
    }, { rootMargin: "100% 0px" });
    // Watching again reports where the scene is now, after a resize into the rail.
    const watch = () => {
      observer.disconnect();
      observer.observe(section.current);
    };
    watch();
    rail.addEventListener("change", watch);
    chooser.current = createChooser({
      // A frame first, so a photograph asked for before the scene was near has its address.
      ready: (index) => new Promise(requestAnimationFrame).then(() => shots.current[index].decode()),
      show: (index) => setShot((now) => (now.chosen === index ? now : { chosen: index, previous: now.chosen })),
    });
    return () => {
      observer.disconnect();
      rail.removeEventListener("change", watch);
      chooser.current.cancel();
    };
  }, []);

  const pick = (how, index) => {
    setNear(true);
    chooser.current[how](index);
  };

  return (
    <div id="services" className="track track-services">
      <section ref={section} className="scene scene-services on-ink" aria-labelledby="services-heading">
        <div className="scene-media">
          <div className="service-shots">
            {HOME_SERVICES.map(([slug], index) => {
              const { width, height, focus: [x, y], zoom } = SERVICE_PHOTOS[slug];
              const state = index === shot.chosen ? "is-chosen" : index === shot.previous ? "is-previous" : "";
              const { src, srcSet, sizes } = serviceShot(slug);
              const wanted = index === 0 || near;
              return (
                <div key={slug} className={`service-shot ${state}`} data-service={slug} style={{ "--r": width / height, "--fx": x, "--fy": y, "--zoom": zoom }}>
                  <img ref={(node) => { shots.current[index] = node; }} sizes={wanted ? sizes : undefined} srcSet={wanted ? srcSet : undefined} src={wanted ? src : undefined} alt="" loading={index ? "eager" : "lazy"} />
                </div>
              );
            })}
          </div>
          <i className="veil veil-in" /><i className="veil veil-out" />
          <i className="edge edge-top" /><i className="edge edge-bottom" />
        </div>
        <div className="container scene-text">
          <div className="scene-column">
            <h2 id="services-heading">{t.navServices}</h2>
            <p>{t.servicesBody}</p>
            <ul>
              {HOME_SERVICES.map(([slug, en, ar], index) => {
                const [name, help] = lang === "ar" ? ar : en;
                return (
                  <li key={slug} className={index === shot.chosen ? "is-chosen" : undefined}>
                    <a href={servicePath(lang, slug)} onPointerEnter={() => pick("hover", index)} onFocus={() => pick("choose", index)}>
                      <img {...serviceTile(slug)} sizes="(max-width: 40rem) 45vw, 22vw" alt="" loading="lazy" />
                      <span className="service-name">{name}</span>{" "}
                      <span className="service-help">{help}</span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
