// Round profile picture, or the first letter of the name when there is none.
// Decorative: the name or a label is always next to it or on its link.

const Avatar = ({ src, name, className = "" }) => (
  <span
    aria-hidden="true"
    className={`shrink-0 rounded-full overflow-hidden bg-bg-elevated grid place-items-center font-semibold ${className}`}
  >
    {src ? (
      <img src={src} alt="" className="size-full object-cover" />
    ) : (
      name?.trim().charAt(0).toUpperCase() || "U"
    )}
  </span>
);

export default Avatar;
