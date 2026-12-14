import { toJpeg } from "./images";

const API_BASE_URL = import.meta.env.VITE_API_URL || "";

export const avatarOf = (user) =>
  user?.avatar ? `${API_BASE_URL}/api/profile/avatar/${user.avatar}` : "";

const MAX_SIZE = 400;

// Cut the largest square from the middle of the photo and shrink it
export const prepareAvatar = (file) =>
  toJpeg(file, ({ width, height }) => {
    const side = Math.min(width, height);
    const size = Math.min(MAX_SIZE, side);
    return {
      sx: (width - side) / 2,
      sy: (height - side) / 2,
      sw: side,
      sh: side,
      width: size,
      height: size,
    };
  });
