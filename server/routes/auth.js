// ============================================================
// Auth Routes
// ============================================================
// Maps HTTP endpoints to auth controller functions.
// Only changing the password requires being logged in.
// ============================================================

const express = require("express");
const { rateLimit } = require("express-rate-limit");
const router = express.Router();
const authController = require("../controllers/authController");
const auth = require("../middleware/auth");

// Stops password guessing. Counted per account rather than per visitor, because
// a visitor's address can be faked or shared behind a host's proxies. Only failed
// attempts count, and devices that are already logged in aren't affected.
const loginLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  keyGenerator: (req) => String(req.body.email).trim().toLowerCase().slice(0, 254),
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Too many attempts for this account. Wait 15 minutes and try again." },
});

// POST /api/auth/register — Create new account
router.post("/register", authController.register);

// POST /api/auth/login — Login with email + password
router.post("/login", loginLimit, authController.login);

// POST /api/auth/refresh — Get new access token using refresh cookie
router.post("/refresh", authController.refresh);

// POST /api/auth/logout — Clear refresh token
router.post("/logout", authController.logout);

// PUT  /api/auth/password — Change password (logged in)
router.put("/password", auth, authController.changePassword);

// POST /api/auth/forgot-password — Email a one-time reset link
router.post("/forgot-password", authController.forgotPassword);

// POST /api/auth/reset-password — Set a new password with that link
router.post("/reset-password", authController.resetPassword);

module.exports = router;
