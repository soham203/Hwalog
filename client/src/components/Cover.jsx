// Cover art with a fixed 2:3 frame. When there is no image (or it fails to
// load) the title itself becomes the cover, so nothing looks broken.

import { useState } from "react";
import { coverThumb } from "../lib/library";
import { useUi } from "../context/uiContext";

const CoverImage = ({ src, title, blurred, size }) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className="size-full flex items-end p-3 bg-bg-elevated">
        <span className="font-heading font-semibold text-base leading-tight text-text-secondary line-clamp-5 break-words">
          {title}
        </span>
      </div>
    );
  }

  return (
    <img
      src={coverThumb(src, size)}
      alt=""
      loading="lazy"
      onError={() => setFailed(true)}
      className={`size-full object-cover transition duration-300 ${
        blurred ? "blur-xl scale-110" : "group-hover:scale-[1.03]"
      }`}
    />
  );
};

const Cover = ({ src, title, isNSFW, size = 512, badge = true }) => {
  const { adult } = useUi();
  return (
    <div className="relative aspect-[2/3] rounded-lg overflow-hidden bg-bg-elevated">
      <CoverImage key={src} src={src} title={title} blurred={isNSFW && adult === "blur"} size={size} />
      {isNSFW && badge && (
        <span className="absolute top-2 left-2 rounded bg-black/70 px-1.5 py-0.5 text-xs font-semibold text-white">
          18+
        </span>
      )}
    </div>
  );
};

export default Cover;
