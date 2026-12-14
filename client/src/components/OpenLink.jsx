// Button-styled link to where a series is read. Renders nothing when there is
// no link, or when this device can't open it.

import { isKotatsuLink, readHref } from "../lib/readLink";

const OpenLink = ({ item, className, children = "Open" }) => {
  const href = readHref(item?.readLink);
  if (!href) return null;
  const external = isKotatsuLink(item.readLink) ? {} : { target: "_blank", rel: "noopener noreferrer" };
  return (
    <a href={href} {...external} aria-label={`Open ${item.title} where you read it`} className={className}>
      {children} <span aria-hidden="true">↗</span>
    </a>
  );
};

export default OpenLink;
