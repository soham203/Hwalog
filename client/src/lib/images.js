const MAX_FILE = 30 * 1024 * 1024;

// Redraw a chosen photo as a small JPEG before uploading. A 10 MB photo ends up
// around 100-300 KB, which keeps the app fast and the database small.
// `layout` gets the photo's size and returns which part of it to use
// (sx, sy, sw, sh) and how big the result should be (width, height).
export const toJpeg = async (file, layout) => {
  if (file.size > MAX_FILE) throw new Error("That image is over 30 MB. Choose a smaller one.");

  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error("That file couldn't be opened as an image. Try a JPG, PNG or WebP.");
  }

  const { sx, sy, sw, sh, width, height } = layout(bitmap);
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  const context = canvas.getContext("2d");
  // JPEG has no transparency: use the app's elevated background instead of black
  context.fillStyle = "#272a2f";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.imageSmoothingQuality = "high";
  context.drawImage(bitmap, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
  if (!blob) throw new Error("That image couldn't be prepared. Try another one.");
  return blob;
};
