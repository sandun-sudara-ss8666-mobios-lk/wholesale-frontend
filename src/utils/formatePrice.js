import { normalizeDisplayCurrency } from './displayCurrency.js';

const formatters = new Map();

// Format monetary values using the currency minor-unit precision.
export const formatPrice = (value, showCurrency = true, displayCurrency = 'LKR') => {
  const code = normalizeDisplayCurrency(displayCurrency);
  if (!formatters.has(code)) {
    const digits = new Intl.NumberFormat('en', { style: 'currency', currency: code }).resolvedOptions().maximumFractionDigits;
    formatters.set(code, new Intl.NumberFormat('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits }));
  }
  const numberFormatter = formatters.get(code);
  const number = Number(value);
  const formatted = numberFormatter.format(Number.isFinite(number) ? number : 0);
  return showCurrency ? `${normalizeDisplayCurrency(displayCurrency)} ${formatted}` : formatted;
};

export default formatPrice;
