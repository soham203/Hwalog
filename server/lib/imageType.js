// Trust the file's first bytes, not the type the request claims.
// Returns the image's content type, or null if it isn't a JPG, PNG or WebP.
const detectImageType = (data) => {
  if (!Buffer.isBuffer(data) || data.length < 12) return null;
  if (data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff) return "image/jpeg";
  if (data.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex"))) return "image/png";
  if (data.toString("latin1", 0, 4) === "RIFF" && data.toString("latin1", 8, 12) === "WEBP") {
    return "image/webp";
  }
  return null;
};

module.exports = detectImageType;
