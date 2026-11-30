import test from "node:test";
import assert from "node:assert/strict";
import { getGuestCart, saveGuestCart } from "../src/utils/guestCart.js";
import { shopStorageKey } from "../src/utils/storefrontLocation.js";

test("local shops keep separate carts and checkout keys across navigation", () => {
  const storage = () => {
    const values = new Map();
    return { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
  };
  globalThis.localStorage = storage();
  globalThis.window = { location: { hostname: "localhost", search: "?shop=a" }, sessionStorage: storage(), dispatchEvent() {} };
  try {
    const checkoutA = shopStorageKey("root");
    saveGuestCart([{ product: { id: 1, name: "A" } }]);
    window.location.search = "?shop=b";
    assert.notEqual(shopStorageKey("root"), checkoutA);
    assert.deepEqual(getGuestCart(), []);
    saveGuestCart([{ product: { id: 1, name: "B" } }]);
    window.location.search = "";
    assert.equal(getGuestCart()[0].product.name, "B");
    window.location.search = "?shop=a";
    assert.equal(getGuestCart()[0].product.name, "A");
  } finally {
    delete globalThis.window;
    delete globalThis.localStorage;
  }
});
