/**
 * Parse boolean input safely from either multipart string ("true"/"false") or JSON boolean.
 * @param {boolean|string|undefined} value
 * @param {boolean} defaultValue
 * @returns {boolean}
 */
export const parseBoolean = (value, defaultValue = true) => {
  if (value === undefined || value === null || value === "") return defaultValue;
  if (typeof value === "boolean") return value;
  return String(value).toLowerCase() !== "false";
};

/**
 * Parse a JSON array or return an array directly, with fallback.
 * @param {string|Array|undefined} value
 * @param {Array} fallback
 * @returns {Array}
 */
export const parseArrayField = (value, fallback = []) => {
  if (Array.isArray(value)) return value;
  if (!value || typeof value !== "string") return fallback;
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
};

/**
 * Resolve JWT signing/verification secret consistently across auth routes and middleware.
 */
export const getJwtSecret = () => process.env.JWT_SECRET || "your_secret_key";
