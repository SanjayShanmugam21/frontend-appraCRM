/**
 * Centralized frontend validation rules aligned with backend Zod validators.
 * Every function returns either an error string or "" when valid.
 */

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DIGITS_ONLY_REGEX = /^\d+$/;
const OTP_REGEX = /^\d{4}$/;

const ALLOWED_CONTROL_KEYS = new Set([
  "Backspace",
  "Delete",
  "Tab",
  "Enter",
  "Escape",
  "ArrowLeft",
  "ArrowRight",
  "ArrowUp",
  "ArrowDown",
  "Home",
  "End",
]);

/**
 * Strips every non-digit character (handles typing, paste, and autofill).
 */
export const sanitizeDigitsOnly = (value, maxLength = 15) =>
  String(value ?? "")
    .replace(/\D/g, "")
    .slice(0, maxLength);

/**
 * Allows only non-negative numbers with at most one decimal point.
 * Blocks letters, e/E, +, -, spaces, and symbols.
 */
export const sanitizeDecimalNumber = (value) => {
  const cleaned = String(value ?? "").replace(/[^0-9.]/g, "");
  const dotIndex = cleaned.indexOf(".");
  if (dotIndex === -1) return cleaned;
  return (
    cleaned.slice(0, dotIndex + 1) +
    cleaned.slice(dotIndex + 1).replace(/\./g, "")
  );
};

/**
 * KeyDown guard for strict digits-only fields (phone, OTP).
 */
export const blockNonDigitKeys = (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || ALLOWED_CONTROL_KEYS.has(e.key)) {
    return;
  }
  if (!/^\d$/.test(e.key)) {
    e.preventDefault();
  }
};

/**
 * KeyDown guard for non-negative decimal fields (expectedValue).
 */
export const blockNonDecimalKeys = (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || ALLOWED_CONTROL_KEYS.has(e.key)) {
    return;
  }
  if (e.key === "." && !String(e.currentTarget.value).includes(".")) {
    return;
  }
  if (!/^\d$/.test(e.key)) {
    e.preventDefault();
  }
};

export const validateEmail = (value, { required = false } = {}) => {
  const trimmed = String(value || "").trim();
  if (!trimmed) return required ? "Email address is required" : "";
  if (trimmed.length > 150) return "Email cannot exceed 150 characters";
  if (!EMAIL_REGEX.test(trimmed)) return "Please provide a valid email address";
  return "";
};

export const validatePhone = (value, { required = false } = {}) => {
  const trimmed = String(value || "").trim();
  if (!trimmed) return required ? "Phone number is required" : "";
  if (!DIGITS_ONLY_REGEX.test(trimmed)) {
    return "Phone number must contain numbers only";
  }
  if (trimmed.length < 7 || trimmed.length > 15) {
    return "Phone number must be between 7 and 15 digits";
  }
  return "";
};

export const validateName = (
  value,
  { label = "Name", min = 1, max = 100, required = true } = {}
) => {
  const trimmed = String(value || "").trim();
  if (!trimmed) return required ? `${label} is required` : "";
  if (trimmed.length < min) {
    return `${label} must be at least ${min} character${min > 1 ? "s" : ""}`;
  }
  if (trimmed.length > max) {
    return `${label} cannot exceed ${max} characters`;
  }
  return "";
};

export const validateOptionalText = (
  value,
  { label = "Field", max = 500 } = {}
) => {
  const trimmed = String(value || "").trim();
  if (trimmed.length > max) {
    return `${label} cannot exceed ${max} characters`;
  }
  return "";
};

export const validateRequiredText = (
  value,
  { label = "Field", min = 1, max = 500 } = {}
) => {
  const trimmed = String(value || "").trim();
  if (!trimmed) return `${label} is required`;
  if (trimmed.length < min) {
    return `${label} must be at least ${min} character${min > 1 ? "s" : ""}`;
  }
  if (trimmed.length > max) {
    return `${label} cannot exceed ${max} characters`;
  }
  return "";
};

export const validateExpectedValue = (value) => {
  if (value === "" || value === null || value === undefined) return "";
  const num = Number(value);
  if (!Number.isFinite(num)) return "Expected value must be a valid number";
  if (num < 0) return "Expected value cannot be negative";
  if (num > 1_000_000_000) return "Expected value seems unrealistically high";
  return "";
};

export const validateDateTime = (value, { required = false, label = "Date & time" } = {}) => {
  const trimmed = String(value || "").trim();
  if (!trimmed) return required ? `${label} is required` : "";
  if (Number.isNaN(Date.parse(trimmed))) {
    return `Please provide a valid ${label.toLowerCase()}`;
  }
  return "";
};

export const validateOtp = (value) => {
  const trimmed = String(value || "").trim();
  if (!trimmed) return "4-digit OTP is required";
  if (!OTP_REGEX.test(trimmed)) return "OTP must be exactly 4 digits";
  return "";
};

export const validateNewPassword = (value) => {
  if (!value) return "New password is required";
  if (value.length < 8) return "New password must be at least 8 characters long";
  if (value.length > 128) return "New password cannot exceed 128 characters";
  return "";
};

export const validateConfirmPassword = (password, confirmPassword) => {
  if (!confirmPassword) return "Please confirm your new password";
  if (password !== confirmPassword) return "Passwords do not match";
  return "";
};

/**
 * Helper to turn backend Zod errors [{ field, message }] into a flat { [field]: message } map.
 */
export const mapServerErrors = (errors = []) => {
  const mapped = {};
  for (const err of errors) {
    if (err?.field && !mapped[err.field]) {
      mapped[err.field] = err.message;
    }
  }
  return mapped;
};
