import { toJpeg } from "./images";

const API_BASE_URL = import.meta.env.VITE_API_URL || "";

// The user's own cover when there is one, otherwise the MangaDex cover
export const coverOf = (item) =>
  item?.customCover ? `${API_BASE_URL}/api/covers/${item.customCover}` : item?.coverUrl;

const MAX_WIDTH = 800;
const MAX_HEIGHT = 1200;

// Shrink a chosen image to cover size, keeping its shape
export const prepareCover = (file) =>
  toJpeg(file, ({ width, height }) => {
    const scale = Math.min(1, MAX_WIDTH / width, MAX_HEIGHT / height);
    return { sx: 0, sy: 0, sw: width, sh: height, width: width * scale, height: height * scale };
  });
