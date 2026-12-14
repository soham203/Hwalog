// The HwaLog mark. Every place that shows the logo uses this file, and
// public/favicon.svg is the same drawing for the browser tab.

const LogoMark = ({ className = "size-9" }) => (
  <svg viewBox="0 0 36 36" className={`shrink-0 ${className}`} aria-hidden="true">
    <rect width="36" height="36" rx="8" className="fill-accent" />
    <path d="M11.5 10v16M24.5 10v16M11.5 18h13" strokeWidth="4.5" fill="none" className="stroke-on-accent" />
  </svg>
);

export default LogoMark;
