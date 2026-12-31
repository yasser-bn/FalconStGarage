// Dashboard symbols for the three signs on the home page. They are never mirrored.
const PATHS = {
  "oil-light": "M11 10h11l11-4 2 3-10 9H11zM11 13 4 10 3 6h4l4 5M16 10V6m-3 0h6M35 13.5s-2 2.6-2 4a2 2 0 0 0 4 0c0-1.400-2-4-2-4z",
  "engine-light": "M9 8h5l2-2h10l3 3h3v4h3v-3h3v11h-3v-3h-3v3h-13l-4-4h-3v-3H6v4H3V9h3v4h3zM18 6V3m-4 0h9",
  "service-due": "M25.5 2.500a7 7 0 0 0-7 9.200L8 19a2.800 2.800 0 0 0 4 4l9.500-9.800A7 7 0 0 0 30 5.500l-4.200 4.200-4-1-1-4z",
};

export default function DashLamp({ sign }) {
  return (
    <span className="lamp" aria-hidden="true">
      <svg viewBox="0 0 40 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={PATHS[sign]} /></svg>
    </span>
  );
}
