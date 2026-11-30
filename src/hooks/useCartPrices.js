import { extractShopSlugFromSubdomain } from "@/utils/storefrontLocation.js";
import { useCallback, useContext, useEffect, useState } from 'react';
import { post } from '@/lib/api/apiManager.js';
import { ProductContext } from '@/utils/ProductProvider.jsx';
import { useShopCurrency } from './useShopCurrency.js';
import { cartLineIdentity, cartRowPricing, findCartQuoteLine } from '@/utils/cartRowPricing.js';

// Selected rows reuse the order summary quote. Quote the remaining rows only
// for display, without changing the selected products or payable total.
export default function useCartPrices(items) {
  const { summary, selectedProducts } = useContext(ProductContext);
  const shopCurrency = useShopCurrency();
  const [extraQuote, setExtraQuote] = useState(null);
  const missing = items.flatMap(item => {
    const identity = cartLineIdentity(item);
    const selected = selectedProducts.find(row => {
      const other = cartLineIdentity(row);
      return other.product_id === identity.product_id && other.variation_id === identity.variation_id;
    });
    const qty = Number(selected?.quantity ?? item.quantity ?? 1);
    if (!identity.product_id || findCartQuoteLine(summary.lines, item, qty)) return [];
    return [{ ...identity, qty }];
  });
  const requestKey = JSON.stringify({ shop_slug: extractShopSlugFromSubdomain(), product: missing, currency: shopCurrency });

  useEffect(() => {
    if (summary.loading) return;
    const { product, shop_slug } = JSON.parse(requestKey);
    if (!product.length) return;
    let active = true;
    setExtraQuote({ key: requestKey, loading: true });
    post({ path: '/orders/quote', requestBody: { shop_slug, product, shipping_method: 'PICK_UP' }, auth: false })
      .then(({ data }) => {
        if (active) setExtraQuote({ key: requestKey, lines: data.lines || [], currency: data.currency, loading: false });
      })
      .catch(() => {
        if (active) setExtraQuote({ key: requestKey, lines: [], loading: false });
      });
    return () => { active = false; };
  }, [requestKey, summary.loading]);

  return useCallback((item, quantity) => {
    const extra = extraQuote?.key === requestKey ? extraQuote : null;
    const lines = [
      ...(!summary.loading && summary.currency === shopCurrency ? summary.lines || [] : []),
      ...(extra?.currency === shopCurrency ? extra.lines || [] : []),
    ];
    return cartRowPricing(item, quantity, shopCurrency, lines,
      Boolean(summary.loading || extra?.loading || (missing.length && !extra)));
  }, [summary, shopCurrency, extraQuote, requestKey, missing.length]);
}
