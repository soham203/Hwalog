// ============================================================
// User Model
// ============================================================
// Defines the shape of a user document in MongoDB.
// Fields:
//   - username: unique display name
//   - email: unique, used for login
//   - password: bcrypt-hashed, never stored as plain text
//   - avatar: key of the uploaded profile picture, if any
//   - sessions: one per logged-in device, so each can be logged out on its own
// ============================================================

const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, "Username is required"],
      unique: true,
      trim: true,
      minlength: [3, "Username must be at least 3 characters"],
      maxlength: [30, "Username cannot exceed 30 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, "Please enter a valid email address"],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [6, "Password must be at least 6 characters"],
    },
    // Key of the uploaded profile picture (see AvatarImage); empty = none
    avatar: {
      type: String,
      default: "",
    },
    // Holds a hash of each device's refresh token, never the token itself
    sessions: [{ _id: false, tokenHash: String, startedAt: Date }],
    // Only a hash of the emailed reset token, so a leaked database can't be
    // used to take over accounts
    resetTokenHash: {
      type: String,
      default: null,
    },
    resetTokenExpires: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true, // Adds createdAt and updatedAt automatically
  }
);

// What the app may see: never the password hash or sessions
userSchema.methods.toPublic = function () {
  return { id: this._id, username: this.username, email: this.email, avatar: this.avatar };
};

module.exports = mongoose.model("User", userSchema);
