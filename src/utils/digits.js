// ----------------------------------------------------------------------
// Persian (۰-۹) and Arabic-Indic (٠-٩) digits → ASCII 0-9.
// Inputs accept any of them; the backend always receives ASCII digits.
// ----------------------------------------------------------------------

const DIGIT_MAP = {
  '۰': '0',
  '۱': '1',
  '۲': '2',
  '۳': '3',
  '۴': '4',
  '۵': '5',
  '۶': '6',
  '۷': '7',
  '۸': '8',
  '۹': '9',
  '٠': '0',
  '١': '1',
  '٢': '2',
  '٣': '3',
  '٤': '4',
  '٥': '5',
  '٦': '6',
  '٧': '7',
  '٨': '8',
  '٩': '9',
};

const NON_ASCII_DIGIT = /[۰-۹٠-٩]/g;

/** Replace Persian/Arabic digits with ASCII digits; other characters stay. */
export function toEnglishDigits(value) {
  if (value === null || value === undefined) return '';
  return String(value).replace(NON_ASCII_DIGIT, (d) => DIGIT_MAP[d]);
}

/** Keep only digits (any script), returned as ASCII, cut to `maxLength`. */
export function onlyDigits(value, maxLength) {
  const digits = toEnglishDigits(value).replace(/\D/g, '');
  return maxLength ? digits.slice(0, maxLength) : digits;
}
