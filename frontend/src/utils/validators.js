/**
 * Validate Chinese mobile phone number (11 digits, starts with 1)
 * @param {string} phone
 * @returns {boolean}
 */
export function isValidPhone(phone) {
  return /^1[3-9]\d{9}$/.test(phone)
}
