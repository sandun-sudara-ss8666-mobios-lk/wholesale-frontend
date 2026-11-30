import { shopStorageKey } from "./storefrontLocation.js";

const isBrowser = () => typeof window !== "undefined";

export const saveGuestToken = (guestToken) => {
  if (!isBrowser() || !guestToken) return;
  localStorage.setItem(shopStorageKey("guest_token"), guestToken);
};

export const getGuestToken = () => {
  if (!isBrowser()) return null;
  return localStorage.getItem(shopStorageKey("guest_token"));
};

export const clearGuestToken = () => {
  if (!isBrowser()) return;
  localStorage.removeItem(shopStorageKey("guest_token"));
};

export const getGuestId = getGuestToken;
export const getOrCreateGuestId = getGuestToken;
export const clearGuestId = clearGuestToken;
