// ============================================================
// Auth Controller
// ============================================================
// Handles all authentication logic:
//   register → hash password, create user, return tokens
//   login    → verify credentials, return tokens
//   refresh  → issue new access token using refresh token cookie
//   logout   → clear refresh token from DB and cookie
//   changePassword → needs the current password
//   forgotPassword → email a one-time reset link
//   resetPassword  → set a new password using that link
//
// Token strategy:
//   - Access token: short-lived (15 min), sent in response body
//   - Refresh token: long-lived (7 days), stored in httpOnly cookie.
//     Each logged-in device has its own, listed in user.sessions as a hash.
// ============================================================

const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { isMailConfigured, sendPasswordReset } = require("../lib/mailer");
const SITE_URL = require("../lib/siteUrl");

const MIN_PASSWORD = 6; // same as the User model, which only ever sees the hash
const SESSION_LIFETIME = 7 * 24 * 60 * 60 * 1000;
const MAX_SESSIONS = 10; // logging in on one more device ends the oldest session
const RESET_LIFETIME = 60 * 60 * 1000;
const RESET_COOLDOWN = 60 * 1000;

const isValidPassword = (password) =>
  typeof password === "string" && password.length >= MIN_PASSWORD;
const PASSWORD_MESSAGE = `Password must be at least ${MIN_PASSWORD} characters.`;

const hashToken = (token) => crypto.createHash("sha256").update(token).digest("hex");

// Helper: generate access token (short-lived)
const generateAccessToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: "15m" });
};

// Helper: a new refresh token, and the session entry that makes it valid
const createSession = (userId) => {
  const token = jwt.sign({ userId }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: SESSION_LIFETIME / 1000,
    jwtid: crypto.randomUUID(), // two logins in the same second must still differ
  });
  return { token, session: { tokenHash: hashToken(token), startedAt: new Date() } };
};

// Helper: log this device in, leaving the user's other devices logged in
const startSession = async (res, user) => {
  const { token, session } = createSession(user._id);
  await User.updateOne(
    { _id: user._id },
    { $push: { sessions: { $each: [session], $slice: -MAX_SESSIONS } } }
  );
  setRefreshCookie(res, token);
};

// Helper: set refresh token as httpOnly cookie
const setRefreshCookie = (res, token) => {
  res.cookie("refreshToken", token, {
    httpOnly: true,       // JavaScript can't access this cookie (XSS protection)
    secure: process.env.NODE_ENV === "production", // HTTPS only in production
    sameSite: "strict",   // Prevents CSRF attacks
    maxAge: SESSION_LIFETIME,
  });
};

// ── REGISTER ────────────────────────────────────────────────
exports.register = async (req, res) => {
  try {
    const { username, email, password } = req.body;
    if (typeof username !== "string" || typeof email !== "string") {
      return res.status(400).json({ message: "Username and email are required." });
    }
    if (!isValidPassword(password)) {
      return res.status(400).json({ message: PASSWORD_MESSAGE });
    }

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [{ email }, { username }],
    });
    if (existingUser) {
      const field = existingUser.email === email ? "Email" : "Username";
      return res.status(409).json({ message: `${field} already in use.` });
    }

    // Hash the password (salt rounds = 12)
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create the user
    const user = await User.create({
      username,
      email,
      password: hashedPassword,
    });

    const accessToken = generateAccessToken(user._id);
    await startSession(res, user);

    res.status(201).json({
      message: "Account created successfully!",
      accessToken,
      user: user.toPublic(),
    });
  } catch (error) {
    // Handle Mongoose validation errors
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ message: messages.join(", ") });
    }
    console.error("Register error:", error);
    res.status(500).json({ message: "Server error during registration." });
  }
};

// ── LOGIN ───────────────────────────────────────────────────
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (typeof email !== "string" || typeof password !== "string") {
      return res.status(400).json({ message: "Enter your email and password." });
    }

    // Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    // Compare provided password with stored hash
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const accessToken = generateAccessToken(user._id);
    await startSession(res, user);

    res.json({
      message: "Login successful!",
      accessToken,
      user: user.toPublic(),
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: "Server error during login." });
  }
};

// ── REFRESH TOKEN ───────────────────────────────────────────
exports.refresh = async (req, res) => {
  try {
    const token = req.cookies.refreshToken;

    if (!token) {
      return res.status(401).json({ message: "No refresh token provided." });
    }

    // Verify the refresh token
    const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);

    // Check that this device hasn't been logged out
    const user = await User.findOne({
      _id: decoded.userId,
      "sessions.tokenHash": hashToken(token),
    });
    if (!user) {
      return res.status(401).json({ message: "Invalid refresh token." });
    }

    // Issue new access token
    const accessToken = generateAccessToken(user._id);

    // Include the user so every device picks up a changed name or picture
    res.json({ accessToken, user: user.toPublic() });
  } catch (error) {
    return res.status(401).json({ message: "Invalid or expired refresh token." });
  }
};

// ── LOGOUT ──────────────────────────────────────────────────
exports.logout = async (req, res) => {
  try {
    const token = req.cookies.refreshToken;

    if (token) {
      // End this device's session only
      const tokenHash = hashToken(token);
      await User.updateOne({ "sessions.tokenHash": tokenHash }, { $pull: { sessions: { tokenHash } } });
    }

    // Clear the cookie regardless
    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
    });

    res.json({ message: "Logged out successfully." });
  } catch (error) {
    // Even if the session couldn't be ended, clear the cookie
    res.clearCookie("refreshToken");
    res.json({ message: "Logged out." });
  }
};

// ── CHANGE PASSWORD ─────────────────────────────────────────
exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "Account not found." });

    // Not a 401: the app would take that as an expired session
    if (!(await bcrypt.compare(String(currentPassword), user.password))) {
      return res.status(400).json({ message: "Your current password isn't right." });
    }
    if (!isValidPassword(newPassword)) {
      return res.status(400).json({ message: PASSWORD_MESSAGE });
    }

    // Replacing the whole list logs out every other device and keeps this one
    const { token, session } = createSession(user._id);
    user.password = await bcrypt.hash(newPassword, 12);
    user.sessions = [session];
    user.resetTokenHash = null;
    user.resetTokenExpires = null;
    await user.save();

    setRefreshCookie(res, token);
    res.json({ message: "Password changed.", accessToken: generateAccessToken(user._id) });
  } catch (error) {
    console.error("Change password error:", error);
    res.status(500).json({ message: "Failed to change your password." });
  }
};

// ── FORGOT PASSWORD ─────────────────────────────────────────
exports.forgotPassword = async (req, res) => {
  try {
    // While developing, the link can go to the terminal instead. Never on a
    // live site, where logs are kept and other people may read them.
    const printLink = !isMailConfigured && process.env.NODE_ENV !== "production";
    if (!isMailConfigured && !printLink) {
      console.error("Password reset requested, but SMTP_* isn't set in the environment.");
      return res.status(503).json({ message: "Password reset emails aren't set up on this site." });
    }

    const user = await User.findOne({ email: String(req.body.email) });
    const sentRecently = user?.resetTokenExpires > Date.now() + RESET_LIFETIME - RESET_COOLDOWN;
    if (user && !sentRecently) {
      const token = crypto.randomBytes(32).toString("hex");
      user.resetTokenHash = hashToken(token);
      user.resetTokenExpires = new Date(Date.now() + RESET_LIFETIME);
      await user.save();

      // After the # so the token never reaches server logs
      const link = `${SITE_URL}/reset-password#${token}`;
      if (printLink) {
        console.log(`\n🔑 Password reset link (email isn't set up):\n${link}\n`);
      } else {
        // Not awaited: the wait would reveal that the account exists
        sendPasswordReset(user.email, link).catch((error) =>
          console.error("Password reset email failed:", error.message)
        );
      }
    }

    // Same answer either way, so this can't be used to find out who has an account
    res.json({
      message: printLink
        ? "Email isn't set up yet. If that address has an account, the reset link is in the server's terminal window."
        : "If that address has an account, a reset link is on its way. It works for one hour.",
    });
  } catch (error) {
    console.error("Forgot password error:", error);
    res.status(500).json({ message: "Something went wrong. Try again." });
  }
};

// ── RESET PASSWORD ──────────────────────────────────────────
exports.resetPassword = async (req, res) => {
  try {
    const { token, password } = req.body;
    if (!isValidPassword(password)) {
      return res.status(400).json({ message: PASSWORD_MESSAGE });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    // Finding and clearing in one step means a link can only be used once
    const user = await User.findOneAndUpdate(
      { resetTokenHash: hashToken(String(token)), resetTokenExpires: { $gt: new Date() } },
      {
        password: hashedPassword,
        sessions: [], // logs out every device
        resetTokenHash: null,
        resetTokenExpires: null,
      }
    );
    if (!user) {
      return res.status(400).json({ message: "This link has expired or was already used." });
    }
    res.json({ message: "Password changed. Log in with your new one." });
  } catch (error) {
    console.error("Reset password error:", error);
    res.status(500).json({ message: "Failed to reset your password." });
  }
};
