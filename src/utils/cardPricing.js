import { calculateDiscountedPrice } from "./priceCalculations.js";

// The API may adapt catalogue amounts to shop currency. Its original snapshot
// remains authoritative for displaying the product's own currency on cards.
export function productCardPricing(card, product = {}) {
  const source = card.source_pricing || product.source_pricing;
  const currency =
    source?.currency ||
    product.price_currency ||
    product.shop?.display_currency;
  const unitPrice = source?.amount ?? product.unit_price;
  if (unitPrice == null || unitPrice === "") return { ...card, currency };
  const discountType =
    source?.discount_type ?? product.discount_type ?? card.discountType;
  const discount = source?.discount ?? product.discount ?? card.discount ?? 0;
  const amount = Number(unitPrice);
  const price = calculateDiscountedPrice(
    amount,
    discountType,
    Number(discount),
  );
  return {
    ...card,
    currency,
    price,
    currentPrice: price,
    discount,
    discountType,
    strikePrice: card.strikePrice != null ? amount : null,
    oldPrice: card.oldPrice != null ? amount : null,
  };
}
