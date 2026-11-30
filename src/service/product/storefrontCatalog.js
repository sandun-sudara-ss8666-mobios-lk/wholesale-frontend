import { extractShopSlugFromSubdomain } from "../../utils/storefrontLocation.js";

function productView(item, slug) {
  const { id, title, description, images, sellingPrice, stock, currency, categoryId, variants } = item;
  return {
    id, name: title, title, description, short_description: description, images,
    thumbnail: images[0], image: images.map(name => ({ name })),
    slug: title.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || id,
    attributeValue: variants.map(v => ({ attribute: { name: "Variant" }, value: v.variation })),
    unit_price: Number(sellingPrice), price_currency: currency, currency, current_stock: stock, shop_slug: slug,
    minimum_order_qty: 1, is_shipping_available: true, category: { id: categoryId },
    combination: variants.map(({ id, variation, sku, image, stock, sellingPrice }) => ({
      id, variation, sku, image, stock, price: Number(sellingPrice),
    })),
  };
}

async function requestCatalog(productId, filters = {}) {
  const slug = extractShopSlugFromSubdomain();
  if (!slug) throw new Error("Open the product from its shop.");
  const base = process.env.NEXT_PUBLIC_BASE_URL.replace(/\/$/, "");
  const url = new URL(base + "/wholesale/store/" + encodeURIComponent(slug) + "/products" +
    (productId == null ? "" : "/" + encodeURIComponent(productId)));
  for (const [key, value] of Object.entries(filters)) {
    if (value != null && value !== "") url.searchParams.set(key, value);
  }
  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok) throw Object.assign(new Error(response.status === 404
    ? "This product is no longer available in this shop." : "Unable to load products. Please try again."), { status: response.status });
  const data = await response.json();
  if (slug !== extractShopSlugFromSubdomain()) throw new Error("The shop changed. Reload this page.");
  return { data, slug };
}

export async function listProducts(options = {}) {
  const { data, slug } = await requestCatalog(null, {
    page: options.page || 1, limit: Math.min(options.limit || 24, 100),
    q: options.name || options.search,
    categoryId: options.sub_sub_sub_category_id || options.sub_sub_category_id ||
      options.sub_category_id || (options.category_id === "all" ? null : options.category_id),
  });
  return { data: { data: data.items.map(item => productView(item, slug)), total: data.total, page: data.page, limit: data.limit } };
}

export async function readProduct({ product_id }) {
  if (!product_id) throw new Error("Missing product.");
  const { data, slug } = await requestCatalog(product_id);
  return { data: productView(data, slug) };
}
