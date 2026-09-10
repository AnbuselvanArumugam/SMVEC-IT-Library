const bcrypt = require("bcryptjs");
const crypto = require("crypto");

/**
 * Hashes a plain-text password using bcrypt with salt rounds (10).
 */
const hashPassword = (password) => {
  if (!password) return "";
  return bcrypt.hashSync(password.toString(), 10);
};

/**
 * Verifies a plain-text password against a stored hash.
 * Supports bcrypt hashes and legacy SHA-256 hashes for backward compatibility.
 */
const verifyPassword = (plainPassword, storedHash) => {
  if (!plainPassword || !storedHash) return false;
  if (storedHash.startsWith("$2a$") || storedHash.startsWith("$2b$") || storedHash.startsWith("$2y$")) {
    return bcrypt.compareSync(plainPassword.toString(), storedHash);
  }
  const legacyHash = crypto.createHash("sha256").update(plainPassword.toString()).digest("hex");
  return legacyHash === storedHash;
};

module.exports = { hashPassword, verifyPassword };

