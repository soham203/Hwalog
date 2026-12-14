// Keep in step with MIN_PASSWORD in server/controllers/authController.js
export const MIN_PASSWORD = 6;

// What's wrong with a new password, or "" when it's fine
export const passwordProblem = (password, repeated) => {
  if (password.length < MIN_PASSWORD) return `Use at least ${MIN_PASSWORD} characters for the new password.`;
  if (password !== repeated) return "The two new passwords don't match.";
  return "";
};
