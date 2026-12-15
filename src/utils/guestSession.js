const CONTACT_KEY = "last_guest_order_contact";

export function clearGuestToken() {
  if (typeof window !== "undefined") window.localStorage.removeItem("guest_token");
}

export function getCheckoutContact(user) {
  if (user?.id) return { name: user.name || user.f_name, email: user.email, phone: user.phone };
  try {
    clearGuestToken();
    return JSON.parse(window.localStorage.getItem(CONTACT_KEY)) || {};
  } catch {
    return {};
  }
}

export function rememberGuestContact({ contact_name, email, contact_phone }) {
  try {
    window.localStorage.setItem(CONTACT_KEY, JSON.stringify({
      name: contact_name, email, phone: contact_phone,
    }));
  } catch {
    // Storage may be unavailable even after an order succeeds.
  }
}
