const GUEST_TOKEN_KEY = "guest_token";

const isBrowser = () => typeof window !== "undefined";

export const saveGuestToken = (guestToken) => {
  if (!isBrowser() || !guestToken) return;
  localStorage.setItem(GUEST_TOKEN_KEY, guestToken);
};

export const getGuestToken = () => {
  if (!isBrowser()) return null;
  return localStorage.getItem(GUEST_TOKEN_KEY);
};

export const clearGuestToken = () => {
  if (!isBrowser()) return;
  localStorage.removeItem(GUEST_TOKEN_KEY);
};

export const getGuestId = getGuestToken;
export const getOrCreateGuestId = getGuestToken;
export const clearGuestId = clearGuestToken;
