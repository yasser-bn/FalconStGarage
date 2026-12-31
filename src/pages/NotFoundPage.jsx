import { openingShot } from "../content/photos";
import PageScene from "../ds/PageScene";
import { pagePath } from "../lib/routes";

export default function NotFoundPage({ lang }) {
  const isAr = lang === "ar";
  return (
    <PageScene
      id="not-found-heading"
      title={isAr ? "الصفحة غير موجودة" : "Page not found"}
      intro={isAr ? "الرابط الذي فتحته غير متاح." : "The page you opened is not available."}
      photo={openingShot("engine-diagnostics")}
    >
      <div className="page-actions"><a className="btn btn-primary" href={pagePath(lang, "home")}>{isAr ? "العودة للرئيسية" : "Go to the home page"}</a></div>
    </PageScene>
  );
}
