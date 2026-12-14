// The address people open HwaLog at. Render provides its own automatically.

module.exports =
  process.env.CLIENT_URL || process.env.RENDER_EXTERNAL_URL || "http://localhost:5173";
