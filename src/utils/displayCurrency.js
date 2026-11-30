export const DEFAULT_DISPLAY_CURRENCY = 'LKR';
const supportedCurrencies = new Set(Intl.supportedValuesOf('currency'));

export const normalizeDisplayCurrency = (code) =>
  supportedCurrencies.has(code) ? code : DEFAULT_DISPLAY_CURRENCY;

export const selectShopCurrency = (state) =>
  normalizeDisplayCurrency(state.shop?.shopData?.shop?.display_currency);
