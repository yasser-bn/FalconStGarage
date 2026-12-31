import LocalInfo from "../sections/LocalInfo";
import Visit from "../sections/Visit";

export default function ContactPage({ lang }) {
  return (
    <>
      <Visit lang={lang} />
      <LocalInfo lang={lang} />
    </>
  );
}
