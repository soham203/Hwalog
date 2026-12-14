const API_BASE_URL = import.meta.env.VITE_API_URL || "";

// The user's own cover when there is one, otherwise the MangaDex cover
export const coverOf = (item) =>
  item?.customCover ? `${API_BASE_URL}/api/covers/${item.customCover}` : item?.coverUrl;

const MAX_WIDTH = 800;
const MAX_HEIGHT = 1200;
const MAX_FILE = 30 * 1024 * 1024;

// Shrink a chosen photo to cover size before uploading. A 10 MB photo ends up
// around 100-300 KB, which keeps the library fast and the database small.
export const prepareCover = async (file) => {
  if (file.size > MAX_FILE) throw new Error("That image is over 30 MB. Choose a smaller one.");

  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error("That file couldn't be opened as an image. Try a JPG, PNG or WebP.");
  }

  const scale = Math.min(1, MAX_WIDTH / bitmap.width, MAX_HEIGHT / bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext("2d");
  // JPEG has no transparency: use the app's cover background instead of black
  context.fillStyle = "#272a2f";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.imageSmoothingQuality = "high";
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
  if (!blob) throw new Error("That image couldn't be prepared. Try another one.");
  return blob;
};
