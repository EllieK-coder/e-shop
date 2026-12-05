// Reusable validation rules. Each returns an error message, or "" if valid.
// They take plain values, not page elements, so any page can reuse them.

function validateRequired(value, fieldName) {
  return value.trim() === "" ? `${fieldName} is required.` : "";
}

function validateEmail(value) {
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailPattern.test(value) ? "" : "Please enter a valid email address.";
}

function validateMinLength(value, min, fieldName) {
  return value.length >= min ? "" : `${fieldName} must be at least ${min} characters.`;
}

function validatePasswordsMatch(password, confirmPassword) {
  return password === confirmPassword ? "" : "Passwords do not match.";
}

/* ===== Password strength ===== */

function getPasswordChecks(password) {
  return {
    length: password.length >= 8,
    upper: /[A-Z]/.test(password),
    lower: /[a-z]/.test(password),
    number: /[0-9]/.test(password),
    special: /[^A-Za-z0-9]/.test(password),
  };
}

// 0–5: how many of the checks pass
function getPasswordStrength(password) {
  return Object.values(getPasswordChecks(password)).filter(Boolean).length;
}

function validateStrongPassword(password) {
  const labels = {
    length: "8+ characters",
    upper: "an uppercase letter",
    lower: "a lowercase letter",
    number: "a number",
    special: "a special character",
  };

  const checks = getPasswordChecks(password);
  const missing = Object.keys(checks)
    .filter((key) => !checks[key])
    .map((key) => labels[key]);

  return missing.length === 0 ? "" : `Password needs ${missing.join(", ")}.`;
}

/* ===== Card details (checkout) ===== */

function validateCardNumber(value) {
  // People type "1234 5678 ...", so drop the spaces first
  const digits = value.replace(/\s/g, "");

  if (!/^\d{16}$/.test(digits)) {
    return "Card number must be 16 digits.";
  }
  return "";
}

function validateExpiry(value) {
  // "08/27" → match[1] = "08", match[2] = "27"
  const match = value.match(/^(\d{2})\/(\d{2})$/);
  if (!match) {
    return "Use the format MM/YY.";
  }

  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);

  if (month < 1 || month > 12) {
    return "Month must be between 01 and 12.";
  }

  // A card is valid until the END of its expiry month,
  // so compare with the first day of the NEXT month.
  const firstDayAfterExpiry = new Date(year, month, 1);
  if (firstDayAfterExpiry <= new Date()) {
    return "This card has expired.";
  }
  return "";
}

function validateCvv(value) {
  if (!/^\d{3,4}$/.test(value)) {
    return "CVV must be 3 or 4 digits.";
  }
  return "";
}