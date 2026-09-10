const crypto = require("crypto");

/**
 * Hashes a plain-text password using SHA-256 algorithm.
 * Returns hexadecimal digest string.
 */
const hashPassword = (password) => {
  if (!password) return "";
  return crypto.createHash("sha256").update(password.toString()).digest("hex");
};

module.exports = { hashPassword };
