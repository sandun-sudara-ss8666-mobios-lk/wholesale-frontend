import { getShopErrorPath, isShopUnavailable } from "./shopAccessError.js";
import AuthService from "../service/auth/auth.js";
import store from "@/store/store.js";
import {
  setShopSlug,
  setVendorId,
  setShopData,
  setShopThemeId,
  clearShopData,
} from "../features/shopSlice.js";
import {
  setVendorData as setStoreVendorData,
  clearVendorData,
} from "../features/vendorSlice.js";
import { useSelector } from "react-redux";

/**
 * Root domain used to strip the subdomain and resolve the shop slug.
 * Configured via NEXT_PUBLIC_ROOT_DOMAIN environment variable.
 * Fallback ensures the function works even if the env var is missing.
 */
const ROOT_DOMAIN = process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'shopbuddy.lk';

/**
 * Extracts shop slug from the hostname using subdomain-based routing.
 *
 * Examples:
 *   sasa.dev.shop.bizbuddy.lk  → 'sasa'
 *   dev.shop.bizbuddy.lk       → null  (no subdomain — root domain)
 *
 * Local development fallback:
 *   If hostname is 'localhost' or '127.0.0.1', the slug is read from the
 *   ?shop=<slug> query parameter so developers can test without custom DNS.
 *   e.g. http://localhost:3000/?shop=sasa
 *
 * @param {string} [hostname] - Hostname to parse. Defaults to window.location.hostname.
 * @returns {string|null} - Shop slug, or null if none is present.
 */
export const extractShopSlugFromSubdomain = (hostname) => {
  const rawHost = hostname || (typeof window !== 'undefined' ? window.location.hostname : '');
  // Strip port if present (e.g. from request.headers.get('host'))
  const host = rawHost.split(':')[0].toLowerCase();

  // Local dev fallback: read ?shop= query param on plain localhost
  if (host === 'localhost' || host === '127.0.0.1') {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      return params.get('shop') || null;
    }
    return null;
  }

  // Local dev with subdomain: e.g. sasa.localhost
  if (host.endsWith('.localhost')) {
    const subdomain = host.slice(0, host.length - '.localhost'.length);
    return subdomain.length > 0 ? subdomain : null;
  }

  // Strip the root domain suffix (e.g. ".dev.shop.bizbuddy.lk")
  const suffix = '.' + ROOT_DOMAIN.toLowerCase();
  if (host.endsWith(suffix)) {
    const subdomain = host.slice(0, host.length - suffix.length);
    // Return only if a non-empty subdomain exists (guard against bare ROOT_DOMAIN with leading dot)
    return subdomain.length > 0 ? subdomain : null;
  }

  // Hostname IS exactly the root domain — no shop subdomain present
  if (host === ROOT_DOMAIN.toLowerCase()) {
    return null;
  }

  return null;
};

/**
 * @deprecated Use extractShopSlugFromSubdomain(hostname) instead.
 * This function reads the slug from the URL path segment and is kept only
 * for any remaining server-side code that has not been migrated yet.
 * DO NOT use in new client-side code.
 *
 * Extracts shop slug from URL path
 * Returns the shop slug for API requests
 * @param {string} pathname - Current URL pathname
 * @returns {string} - Shop slug in kebab-case format
 */
export const extractShopSlug = (pathname) => {
    console.log("pathname", pathname);  
  // Remove leading slash and get first segment
  const segments = pathname.split('/').filter(Boolean);
  const shopSegment = segments[0];
  console.log("shopSegment", shopSegment);
  
  // For other shop names, convert to kebab-case
  if(shopSegment) {
    return shopSegment.toLowerCase().replace(/([A-Z])/g, '-$1').replace(/^-/, '');
  }
};



/**
 * Gets vendor details by shop slug
 * @param {string} slug - Shop slug (e.g., 'tech-mart')
 * @param {function} navigate - React Router navigate function (optional)
 * @param {boolean} forceRefresh - If true, bypasses Redux cache and forces an API request
 * @returns {Promise} - API response with vendor details
 * @throws {Error} - Throws error for invalid vendor slugs
 */
export const getVendorIdByShopSlug = async (slug, navigate = null, forceRefresh = false) => {
  try {
    // Availability is authoritative on the backend; persisted Redux data is not authorization.
    console.log("Making API request with slug:", slug);
    const response = await AuthService.getVendorIdBySlug(slug);
    console.log("API response:", response);

    const vendorData = response?.data || response;
    const vendorId =
      vendorData?.id ||
      vendorData?.vendor_id ||
      response?.vendor_id ||
      response?.id;

    if (vendorId) {
      store.dispatch(setVendorId(vendorId));
    }
    if (vendorData) {
      store.dispatch(setShopData(vendorData));
      store.dispatch(setStoreVendorData(vendorData));
      console.log("Vendor data stored in Redux:", vendorData);
    }

    return response;
  } catch (error) {
    console.error('Error fetching vendor by slug:', error);
    
    const status = error.status || error.response?.status;
    if (status === 404) {
      store.dispatch(clearShopData());
      // Keep the URL's slug so clearing cached data does not restart initialization.
      store.dispatch(setShopSlug(slug));
      store.dispatch(clearVendorData());
    }
    const unavailable = isShopUnavailable(error);
    if (unavailable) {
      if (navigate) navigate(getShopErrorPath(error), { replace: true });
      throw new Error('SHOP_UNAVAILABLE: This shop is currently unavailable.');
    }
    // Check if it's a 404 error or vendor not found

    if (status === 404 ||
        error.response?.data?.message?.includes('not found') ||
        error.message?.includes('not found')) {
      
      console.log("Vendor not found for slug:", slug);
      
      // If navigate function is provided, redirect to error page
      if (navigate) {
        navigate('/error', { replace: true });
      }
      
      // Throw a specific error for 404 cases
      const errorMessage = error.message || error.response?.data?.message || `Vendor with shop name ${slug} not found`;
      throw new Error(`VENDOR_NOT_FOUND: ${errorMessage}`);
    }
    
    // For other errors, just re-throw
    throw error;
  }
};


/**
 * Validates vendor slug and redirects to error page if invalid
 * @param {string} slug - Shop slug to validate
 * @param {function} navigate - React Router navigate function
 * @returns {Promise<boolean>} - Returns true if valid, false if invalid
 */
export const validateVendorSlug = async (slug, navigate) => {
  try {
    if (!slug) {
      console.log("No slug provided");
      if (navigate) {
        navigate('/error', { replace: true });
      }
      return false;
    }

    const response = await getVendorIdByShopSlug(slug, navigate);
    
    if (response?.data?.id) {
      console.log("Valid vendor found for slug:", slug);
      return true;
    } else {
      console.log("No vendor ID in response for slug:", slug);
      if (navigate) {
        navigate('/error', { replace: true });
      }
      return false;
    }
  } catch (error) {
    console.error("Vendor validation failed:", error);
    
    // If it's a vendor not found error, redirect has already been handled
    if (error.message?.includes('VENDOR_NOT_FOUND') || isShopUnavailable(error)) {
      return false;
    }
    
    // For other errors, also redirect to error page
    if (navigate) {
      navigate('/error', { replace: true });
    }
    return false;
  }
};

/**
 * Get current vendor ID from Redux store
 * @returns {string|null} - Current vendor ID
 */
export const getCurrentVendorId = () => {
  const state = store.getState();
  return state.shop.vendorId;
};

/**
 * Set current vendor ID in Redux store
 * @param {string} vendorId - Vendor ID to store
 */
export const setCurrentVendorId = (vendorId) => {
  store.dispatch(setVendorId(vendorId));
  console.log("Vendor ID stored in Redux:", vendorId);
};

/**
 * Clear current vendor ID from Redux store
 */
export const clearCurrentVendorId = () => {
  store.dispatch(clearShopData());
  console.log("Shop data cleared from Redux");
};

/**
 * Get current shop slug from Redux store
 * @returns {string} - Current shop slug
 */
export const getCurrentShopSlug = () => {
  const state = store.getState();
  return state.shop.shopSlug;
};

/**
 * Set current shop slug in Redux store
 * @param {string} slug - Shop slug to store
 */
export const setCurrentShopSlug = (slug) => {
  store.dispatch(setShopSlug(slug));
  console.log("Shop slug stored in Redux:", slug);
};

/**
 * Set current shop theme ID in Redux store
 * @param {number|null} shopThemeId - Shop theme ID to store
 */
export const setCurrentShopThemeId = (shopThemeId) => {
  store.dispatch(setShopThemeId(shopThemeId));
  console.log("Shop theme ID stored in Redux:", shopThemeId);
};

/**
 * React hook to get current shop slug from Redux
 * @returns {string} - Current shop slug from Redux state
 */
export const useCurrentShopSlug = () => {
  return useSelector(state => state.shop.shopSlug);
};

/**
 * React hook to get current vendor ID from Redux
 * @returns {string|null} - Current vendor ID from Redux state
 */
export const useCurrentVendorId = () => {
  return useSelector(state => state.shop.vendorId);
};

/**
 * React hook to get current shop theme ID from Redux
 * @returns {number|null} - Current shop theme ID from Redux state
 */
export const useCurrentShopThemeId = () => {
  return useSelector(state => state.shop.shopThemeId);
};

/**
 * Hook to get current shop slug from URL and sync with Redux
 * @returns {string} - Current shop slug
 */
export const useShopSlug = () => {
  // Slug now comes from the subdomain, not the URL path.
  const urlSlug = extractShopSlugFromSubdomain(
    typeof window !== 'undefined' ? window.location.hostname : ''
  );

  // Update Redux store with subdomain slug if different
  const reduxSlug = getCurrentShopSlug();
  if (urlSlug && urlSlug !== reduxSlug) {
    setCurrentShopSlug(urlSlug);
  }

  return urlSlug || reduxSlug;
};

/**
 * Initialize shop slug from subdomain and sync with Redux.
 * Call this function when the app starts.
 */
export const initializeShopSlug = () => {
  const urlSlug = extractShopSlugFromSubdomain(
    typeof window !== 'undefined' ? window.location.hostname : ''
  );

  if (urlSlug) {
    setCurrentShopSlug(urlSlug);
    console.log("Initialized shop slug from subdomain:", urlSlug);
  }
};

/**
 * Monitor URL changes and update Redux store accordingly.
 * With subdomain routing the slug is fixed per hostname, so this is
 * retained for API compatibility but the slug will only change if the
 * user physically navigates to a different subdomain.
 * @param {function} callback - Optional callback to execute after slug change
 */
export const monitorUrlChanges = (callback) => {
  let currentSlug = getCurrentShopSlug();

  const checkForChanges = () => {
    const urlSlug = extractShopSlugFromSubdomain(
      typeof window !== 'undefined' ? window.location.hostname : ''
    );

    if (urlSlug && urlSlug !== currentSlug) {
      setCurrentShopSlug(urlSlug);
      currentSlug = urlSlug;
      console.log("Hostname changed, updated shop slug in Redux:", urlSlug);

      if (callback) {
        callback(urlSlug);
      }
    }
  };

  // Listen for browser navigation events
  window.addEventListener('popstate', checkForChanges);

  // Also check periodically for programmatic navigation
  const interval = setInterval(checkForChanges, 1000);

  return () => {
    window.removeEventListener('popstate', checkForChanges);
    clearInterval(interval);
  };
};


/**
 * Get current vendor bank details from Redux store (stored inside vendor.vendorData.bankDetails)
 * @returns {object|null} - Current vendor bank details
 */
export const getCurrentBankDetails = () => {
  const state = store.getState();
  return state.vendor?.vendorData?.bankDetails || null;
};

/**
 * React hook to get current vendor bank details from Redux
 * @returns {object|null} - Current vendor bank details from Redux state
 */
export const useCurrentBankDetails = () => {
  return useSelector(state => state.vendor?.vendorData?.bankDetails || null);
};

/**
 * Gets vendor bank details, checking Redux cache first to minimize redundant API calls
 * @param {string} slug - Shop slug (optional, defaults to Redux shop slug)
 * @returns {Promise<object|null>} - Bank details object or null
 */
export const getVendorBankDetails = async (slug = null) => {
  const state = store.getState();
  const currentSlug = slug || state.shop.shopSlug;

  // 1. Check if already in Redux vendorData
  if (state.vendor?.vendorData?.bankDetails && (!slug || state.shop.shopSlug === slug)) {
    return state.vendor.vendorData.bankDetails;
  }

  // 2. Fetch via getVendorIdByShopSlug which populates Redux vendorData
  if (currentSlug) {
    try {
      const response = await getVendorIdByShopSlug(currentSlug);
      const vendorData = response?.data || response;
      const bankDetails =
        vendorData?.bankDetails ||
        response?.bankDetails ||
        response?.data?.bankDetails ||
        store.getState().vendor?.vendorData?.bankDetails ||
        null;
      return bankDetails;
    } catch (err) {
      console.error("Error fetching vendor bank details:", err);
      return null;
    }
  }

  return null;
};


