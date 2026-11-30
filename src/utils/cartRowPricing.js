import { formatPrice } from './formatePrice.js';

export function cartLineIdentity(item) {
  const product = item?.product || {};
  const variant = item?.productAttributeCombination || product.productAttributeCombination;
  return { product_id: product.id || item?.product_id, variation_id: variant?.id || 0 };
}

export function findCartQuoteLine(lines, item, quantity) {
  const identity = cartLineIdentity(item);
  return lines?.find(line =>
    String(line.product_id) === String(identity.product_id) &&
    Number(line.variation_id || 0) === Number(identity.variation_id) &&
    Number(line.qty) === Number(quantity)
  );
}

export function cartRowPricing(item, quantity, shopCurrency, lines = [], loading = false) {
  const product = item?.product || {};
  const variant = item?.productAttributeCombination || product.productAttributeCombination;
  const hasVariant = Boolean(variant?.id);
  const source = hasVariant ? variant.source_pricing : product.source_pricing;
  const line = findCartQuoteLine(lines, item, quantity);
  const currency = line?.source_currency || source?.currency || product.price_currency || shopCurrency;
  const amount = line?.source_unit_price ?? source?.amount ?? (hasVariant ? variant.price : product.unit_price);
  const unitPrice = amount == null || amount === '' ? null : Number(amount);
  const subtotal = line?.source_subtotal ?? (unitPrice == null ? null : unitPrice * quantity);
  const converted = line?.subtotal ?? (currency === shopCurrency ? subtotal : null);
  const money = (value, code) => value != null && Number.isFinite(Number(value))
    ? formatPrice(value, true, code) : 'Unavailable';
  return {
    unitPriceText: money(unitPrice, currency),
    subtotalText: money(subtotal, currency),
    convertedText: converted == null && loading ? 'Calculating…' : money(converted, shopCurrency),
  };
}
