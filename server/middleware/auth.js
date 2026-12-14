// ============================================================
// Auth Middleware — JWT Verification
// ============================================================
// This runs BEFORE any protected route handler.
// It checks the Authorization header for a valid JWT access token.
//
// How it works:
// 1. Grabs the token from "Authorization: Bearer <token>"
// 2. Verifies it using the JWT_SECRET
// 3. If valid → attaches the user's ID to req.user and calls next()
// 4. If invalid/missing → returns 401 Unauthorized
//
// Usage: router.get("/protected", authMiddleware, handlerFunction)
// ============================================================

const jwt = require("jsonwebtoken");

const authMiddleware = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Access denied. No token provided." });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach user info to the request object for downstream handlers
    req.user = { id: decoded.userId };
    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({ message: "Token expired. Please refresh." });
    }
    return res.status(401).json({ message: "Invalid token." });
  }
};

module.exports = authMiddleware;
