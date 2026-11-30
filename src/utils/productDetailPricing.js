// Keep original product money together; API catalogue amounts may already be
// converted into shop currency. This adapter is only for product presentation.
export function productDetailPricing(product) {
  if (!product || Array.isArray(product)) return product;
  const source = product.source_pricing;
  return {
    ...product,
    currency: source?.currency || product.price_currency || product.shop?.display_currency,
    unit_price: source?.amount ?? product.unit_price,
    discount: source?.discount ?? product.discount,
    discount_type: source?.discount_type ?? product.discount_type,
    combination: (product.combination || []).map((variant) => ({
      ...variant,
      price: variant.source_pricing?.amount ?? variant.price,
    })),
  };
}
