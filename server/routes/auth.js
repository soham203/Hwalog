// ============================================================
// Auth Routes
// ============================================================
// Maps HTTP endpoints to auth controller functions.
// None of these routes require authentication (they ARE the auth).
// ============================================================

const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");

// POST /api/auth/register — Create new account
router.post("/register", authController.register);

// POST /api/auth/login — Login with email + password
router.post("/login", authController.login);

// POST /api/auth/refresh — Get new access token using refresh cookie
router.post("/refresh", authController.refresh);

// POST /api/auth/logout — Clear refresh token
router.post("/logout", authController.logout);

module.exports = router;
