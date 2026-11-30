import test from "node:test";
import assert from "node:assert/strict";
import { listProducts, readProduct } from "../src/service/product/storefrontCatalog.js";

test("catalog reads follow shop publication and current effective values", async t => {
  process.env.NEXT_PUBLIC_BASE_URL = "http://localhost/api/v1";
  globalThis.window = { location: { hostname: "a.localhost" } };
  t.after(() => { delete globalThis.window; });
  const listings = new Map();
  const master = { id: "tea", title: "Tea", description: "Leaf tea", images: ["tea.jpg"],
    sellingPrice: "100.00", currency: "LKR", stock: 3, categoryId: 2,
    variants: [{ id: 7, variation: "Large", sellingPrice: "120.00", stock: 2 }] };
  t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(options.cache, "no-store");
    const [, shop, product] = url.pathname.match(/^\/api\/v1\/wholesale\/store\/([ab])\/products(?:\/(tea))?$/);
    const item = listings.has(shop) ? { ...master, ...listings.get(shop) } : null;
    if (product) return item ? Response.json(item) : new Response(null, { status: 404 });
    return Response.json({ items: item ? [item] : [], page: 1, total: Number(Boolean(item)), limit: 24 });
  });
  const items = async shop => {
    window.location.hostname = shop + ".localhost";
    return (await listProducts()).data.data;
  };
  assert.deepEqual(await items("a"), []);
  assert.deepEqual(await items("b"), []);
  listings.set("a", {});
  assert.equal((await items("a"))[0].unit_price, 100);
  assert.deepEqual(await items("b"), []);
  listings.set("b", { title: "Gift tea", images: ["gift.jpg"], sellingPrice: "145.00" });
  const [b] = await items("b");
  assert.deepEqual([b.name, b.thumbnail, b.unit_price], ["Gift tea", "gift.jpg", 145]);
  assert.equal((await items("a"))[0].name, "Tea");
  listings.delete("a");
  await assert.rejects(readProduct({ product_id: "tea" }), { status: 404 });
  master.stock--;
  assert.equal((await items("b"))[0].current_stock, 2);
  assert.equal((await readProduct({ product_id: "tea" })).data.combination[0].price, 120);
});
