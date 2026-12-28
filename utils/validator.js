function parsePositiveInt(value) {
  if (value === undefined || value === null || value === "") return null;
  if (typeof value === "boolean") return null;
  const str = String(value).trim();
  if (!/^\d+$/.test(str)) return null;
  const num = Number(str);
  return Number.isSafeInteger(num) && num > 0 ? num : null;
}

function parseNonNegativeNumber(value) {
  if (value === undefined || value === null || value === "") return null;
  if (typeof value === "boolean") return null;
  const num = Number(value);
  return Number.isFinite(num) && num >= 0 ? num : null;
}

function parsePositiveNumber(value) {
  const num = parseNonNegativeNumber(value);
  return num !== null && num > 0 ? num : null;
}

function isValidEmail(email) {
  if (typeof email !== "string") return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function isValidDate(dateStr) {
  if (typeof dateStr !== "string") return false;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr.trim())) return false;
  const date = new Date(dateStr.trim() + "T00:00:00Z");
  return !Number.isNaN(date.getTime());
}

function cleanString(value) {
  if (typeof value !== "string") return "";
  return value.trim();
}

module.exports = {
  parsePositiveInt,
  parseNonNegativeNumber,
  parsePositiveNumber,
  isValidEmail,
  isValidDate,
  cleanString,
};