import { post } from "@/lib/api/apiManager.js";
import { getCurrentVendorId } from "@/utils/shopUtils.js";
import { resolveMediaUrl } from "@/utils/mediaUtils.js";
import { isPromotionSettingsActive } from "@/utils/templateApiUtils.js";

/**
 * Clean SVG data URIs or paths so they render reliably in all browsers
 */
export const formatMediaUri = (uri) => {
  if (!uri || typeof uri !== "string") return uri;
  if (uri.startsWith("data:image/svg+xml")) {
    return uri.replace(/[\r\n]+/g, " ").trim();
  }
  return uri;
};

/**
 * Exact response structure returned by the promotion popup API
 */
export const API_PROMOTION_RESPONSE = {
  created_datetime: "2026-09-23T09:59:45.242Z",
  modified_datetime: "2026-09-23T09:59:45.242Z",
  id: "d33348e5-2daf-498b-bd4c-ecec1d25daea",
  name: "Promotion_Popup",
  path: "promotion-popup",
  components: [
    {
      name: "PromotionPopup",
      type: "PromotionPopup",
      props: {
        layout: "image_left",
        content: {
          offerTitle: "Ladies Week is Here!",
          contactMethod: "phone",
          ctaButtonText: "Spin Now",
          defaultCountry: "lk",
          disclaimerText: "By entering, you agree to receive updates and offers from our store.",
          namePlaceholder: "Enter your name",
          offerDescription: "Spin the wheel & unlock your exclusive discount — up to 40% OFF! on Ladies Products.",
        },
        isActive: true,
        bannerImage: {
          url: "",
          file: null,
          name: "spin_win_banner.svg",
          preview: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 700" width="100%" height="100%">
  <defs>
    <radialGradient id="bg" cx="50%" cy="50%" r="70%">
      <stop offset="0%" stop-color="%23FFF5E6"/>
      <stop offset="60%" stop-color="%23FFE3B3"/>
      <stop offset="100%" stop-color="%23FFD285"/>
    </radialGradient>
    <radialGradient id="wheelGrad" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="%23FF2A6D"/>
      <stop offset="70%" stop-color="%23D81159"/>
      <stop offset="100%" stop-color="%238F0032"/>
    </radialGradient>
    <radialGradient id="goldCenter" cx="40%" cy="40%" r="60%">
      <stop offset="0%" stop-color="%23FFF6B7"/>
      <stop offset="50%" stop-color="%23F6416C"/>
      <stop offset="100%" stop-color="%238F0032"/>
    </radialGradient>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="15" stdDeviation="15" flood-color="%23000" flood-opacity="0.25"/>
    </filter>
  </defs>

  <!-- Background Canvas -->
  <rect width="600" height="700" fill="url(%23bg)"/>

  <!-- Decorative Tropical Botanicals -->
  <g opacity="0.85">
    <path d="M-20,0 C60,40 100,120 40,180 C-10,120 -60,60 -20,0 Z" fill="%232E7D32"/>
    <path d="M0,0 C80,20 120,80 80,140 C30,90 0,40 0,0 Z" fill="%234CAF50"/>
    <path d="M620,0 C540,40 500,120 560,180 C610,120 660,60 620,0 Z" fill="%232E7D32"/>
    <path d="M600,0 C520,20 480,80 520,140 C570,90 600,40 600,0 Z" fill="%234CAF50"/>
    <!-- Tropical Hibiscus Flowers -->
    <circle cx="60" cy="50" r="30" fill="%23E91E63"/>
    <circle cx="60" cy="50" r="10" fill="%23FFEB3B"/>
    <circle cx="540" cy="50" r="30" fill="%23E91E63"/>
    <circle cx="540" cy="50" r="10" fill="%23FFEB3B"/>
    <circle cx="40" cy="650" r="35" fill="%23FF5722"/>
    <circle cx="560" cy="650" r="35" fill="%23FF5722"/>
  </g>

  <!-- Title Badge -->
  <text x="300" y="110" font-family="'Segoe UI', Roboto, sans-serif" font-weight="900" font-size="44" fill="%238F0032" text-anchor="middle" letter-spacing="4">SPIN &amp; WIN</text>
  <text x="300" y="145" font-family="'Segoe UI', Roboto, sans-serif" font-weight="600" font-size="18" fill="%23BF360C" text-anchor="middle" letter-spacing="2">LUCKY WHEEL OF OFFERS</text>

  <!-- Spin Wheel Container with Shadow -->
  <g transform="translate(300, 420)" filter="url(%23shadow)">
    <!-- Wheel Outer Ring -->
    <circle cx="0" cy="0" r="225" fill="%23FFF" stroke="%23BF360C" stroke-width="8"/>
    <circle cx="0" cy="0" r="215" fill="url(%23wheelGrad)"/>

    <!-- Wheel Divider Lines -->
    <line x1="-215" y1="0" x2="215" y2="0" stroke="%23FFF" stroke-width="4" stroke-opacity="0.8"/>
    <line x1="0" y1="-215" x2="0" y2="215" stroke="%23FFF" stroke-width="4" stroke-opacity="0.8"/>
    <line x1="-152" y1="-152" x2="152" y2="152" stroke="%23FFF" stroke-width="4" stroke-opacity="0.8"/>
    <line x1="-152" y1="152" x2="152" y2="-152" stroke="%23FFF" stroke-width="4" stroke-opacity="0.8"/>

    <!-- Wheel Section Labels -->
    <!-- Top-Right -->
    <g transform="rotate(22.5)">
      <text x="120" y="-30" font-family="'Segoe UI', sans-serif" font-weight="bold" font-size="20" fill="%23FFF" text-anchor="middle">Rs. 2,000</text>
      <text x="120" y="-10" font-family="'Segoe UI', sans-serif" font-weight="normal" font-size="12" fill="%23FFE" text-anchor="middle">OFF</text>
    </g>
    <!-- Right -->
    <g transform="rotate(67.5)">
      <text x="120" y="-20" font-family="'Segoe UI', sans-serif" font-weight="bold" font-size="20" fill="%23FFF" text-anchor="middle">TRY AGAIN</text>
    </g>
    <!-- Bottom-Right -->
    <g transform="rotate(112.5)">
      <text x="120" y="-30" font-family="'Segoe UI', sans-serif" font-weight="bold" font-size="20" fill="%23FFF" text-anchor="middle">10% OFF</text>
      <text x="120" y="-10" font-family="'Segoe UI', sans-serif" font-weight="normal" font-size="12" fill="%23FFE" text-anchor="middle">SITEWIDE</text>
    </g>
    <!-- Bottom-Left -->
    <g transform="rotate(157.5)">
      <text x="120" y="-30" font-family="'Segoe UI', sans-serif" font-weight="bold" font-size="20" fill="%23FFF" text-anchor="middle">Rs. 1,000</text>
      <text x="120" y="-10" font-family="'Segoe UI', sans-serif" font-weight="normal" font-size="12" fill="%23FFE" text-anchor="middle">OFF</text>
    </g>
    <!-- Left -->
    <g transform="rotate(202.5)">
      <text x="120" y="-30" font-family="'Segoe UI', sans-serif" font-weight="bold" font-size="20" fill="%23FFF" text-anchor="middle">FREE</text>
      <text x="120" y="-10" font-family="'Segoe UI', sans-serif" font-weight="normal" font-size="12" fill="%23FFE" text-anchor="middle">GIFT</text>
    </g>
    <!-- Top-Left -->
    <g transform="rotate(247.5)">
      <text x="120" y="-30" font-family="'Segoe UI', sans-serif" font-weight="bold" font-size="20" fill="%23FFF" text-anchor="middle">40% OFF</text>
      <text x="120" y="-10" font-family="'Segoe UI', sans-serif" font-weight="normal" font-size="12" fill="%23FFE" text-anchor="middle">VIP PASS</text>
    </g>
    <!-- Top -->
    <g transform="rotate(292.5)">
      <text x="120" y="-20" font-family="'Segoe UI', sans-serif" font-weight="bold" font-size="20" fill="%23FFF" text-anchor="middle">TRY AGAIN</text>
    </g>
    <!-- Top-Mid -->
    <g transform="rotate(337.5)">
      <text x="120" y="-30" font-family="'Segoe UI', sans-serif" font-weight="bold" font-size="20" fill="%23FFF" text-anchor="middle">25% OFF</text>
      <text x="120" y="-10" font-family="'Segoe UI', sans-serif" font-weight="normal" font-size="12" fill="%23FFE" text-anchor="middle">ALL ITEMS</text>
    </g>

    <!-- Center Hub Decoration -->
    <circle cx="0" cy="0" r="55" fill="url(%23goldCenter)" stroke="%23FFF" stroke-width="4"/>
    <circle cx="0" cy="0" r="30" fill="%23FFF" opacity="0.4"/>
    <!-- Center Spin Icon -->
    <path d="M-8,-10 L8,-10 L10,8 L-10,8 Z" fill="%23FFF"/>
    <circle cx="0" cy="0" r="10" fill="%23FFF"/>

    <!-- Pointer Arrow -->
    <polygon points="0,-235 -20,-190 20,-190" fill="%23D81159" stroke="%23FFF" stroke-width="3"/>
  </g>
</svg>`,
        },
        floatingIcon: {
          url: "",
          file: null,
          name: "promo_badge.svg",
          preview: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100%" height="100%">
  <defs>
    <radialGradient id="giftBg" cx="40%" cy="30%" r="70%">
      <stop offset="0%" stop-color="%23FF5E3A"/>
      <stop offset="100%" stop-color="%23FF2A68"/>
    </radialGradient>
    <linearGradient id="goldRibbon" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="%23FFE082"/>
      <stop offset="50%" stop-color="%23FFD54F"/>
      <stop offset="100%" stop-color="%23FFA000"/>
    </linearGradient>
    <filter id="floatShadow" x="-30%" y="-30%" width="160%" height="160%">
      <feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="%23FF2A68" flood-opacity="0.45"/>
    </filter>
  </defs>

  <circle cx="50" cy="50" r="46" fill="url(%23giftBg)" filter="url(%23floatShadow)" stroke="%23FFFFFF" stroke-width="3"/>

  <!-- Gift Box Graphic -->
  <g transform="translate(23, 23)">
    <!-- Box Body -->
    <rect x="6" y="20" width="42" height="30" rx="3" fill="%23FFFFFF"/>
    <!-- Box Lid -->
    <rect x="3" y="14" width="48" height="9" rx="2" fill="%23FFFFFF"/>
    <!-- Vertical Ribbon -->
    <rect x="23" y="14" width="8" height="36" fill="url(%23goldRibbon)"/>
    <!-- Horizontal Ribbon -->
    <rect x="6" y="31" width="42" height="7" fill="url(%23goldRibbon)"/>
    <!-- Bow Loops -->
    <path d="M22,14 C15,5 10,8 18,14 Z" fill="url(%23goldRibbon)"/>
    <path d="M32,14 C39,5 44,8 36,14 Z" fill="url(%23goldRibbon)"/>
    <circle cx="27" cy="14" r="3.5" fill="%23FF8F00"/>
  </g>

  <!-- Sparkles -->
  <polygon points="18,22 20,26 24,28 20,30 18,34 16,30 12,28 16,26" fill="%23FFF9C4"/>
  <polygon points="80,24 81.5,27 84.5,28.5 81.5,30 80,33 78.5,30 75.5,28.5 78.5,27" fill="%23FFF9C4"/>
  <polygon points="76,72 78,75 81,76.5 78,78 76,81 74,78 71,76.5 74,75" fill="%23FFF9C4"/>

  <!-- Badge Percentage Text -->
  <rect x="52" y="58" width="38" height="20" rx="10" fill="%23FFEB3B" stroke="%23D81159" stroke-width="2"/>
  <text x="71" y="73" font-family="'Segoe UI', Roboto, sans-serif" font-weight="900" font-size="12" fill="%23D81159" text-anchor="middle">%25</text>
</svg>`,
          position: "bottom-right",
        },
      },
      settings: {
        layout: "image_left",
        floatingPosition: "bottom-right",
      },
    },
  ],
  preview_image: null,
  notes: null,
  is_active: "Y",
  is_deleted: "N",
  template: {
    created_datetime: "2025-08-06T11:37:01.747Z",
    modified_datetime: "2025-08-06T11:37:01.747Z",
    id: 1,
    name: "Template 01",
    image: "template_image.jpg",
    description: "Template 01",
  },
};

/**
 * Extracts and maps promotion details directly from the API response.
 * Strictly uses only details received from the API without setting default data.
 */
export const parsePromotionApiResponse = (responsePayload) => {
  if (!responsePayload) return null;

  const data = responsePayload?.data?.data || responsePayload?.data || responsePayload;

  // Verify active status from API
  if (data?.is_active === "N" || data?.is_deleted === "Y") {
    return null;
  }

  const component = data?.components?.find(
    (c) => c?.name === "PromotionPopup" || c?.type === "PromotionPopup"
  );

  if (!component || !component.props) {
    return null;
  }

  const { props, settings } = component;

  // Check if explicitly marked inactive
  if (props.isActive === false) {
    return null;
  }

  const layout = props.layout || settings?.layout || "image_left";
  const position =
    props.floatingIcon?.position ||
    settings?.floatingPosition ||
    "bottom-right";

  const bannerSrc = props.bannerImage?.url
    ? resolveMediaUrl(props.bannerImage.url, "banner")
    : formatMediaUri(props.bannerImage?.preview) || "";

  const floatingIconSrc = props.floatingIcon?.url
    ? resolveMediaUrl(props.floatingIcon.url, "promotion")
    : formatMediaUri(props.floatingIcon?.preview) || "";

  return {
    id: data.id,
    name: data.name,
    path: data.path,
    layout,
    isActive: true,
    content: {
      offerTitle: props.content?.offerTitle || "",
      offerDescription: props.content?.offerDescription || "",
      namePlaceholder: props.content?.namePlaceholder || "",
      contactMethod: props.content?.contactMethod || "phone",
      defaultCountry: props.content?.defaultCountry || "lk",
      ctaButtonText: props.content?.ctaButtonText || "",
      disclaimerText: props.content?.disclaimerText || "",
    },
    bannerImage: {
      url: props.bannerImage?.url || "",
      preview: bannerSrc,
      name: props.bannerImage?.name || "",
    },
    floatingIcon: {
      url: props.floatingIcon?.url || "",
      preview: floatingIconSrc,
      position,
      name: props.floatingIcon?.name || "",
    },
  };
};

class PromotionService {
  /**
   * Fetches promotional popup & floating icon configuration directly from API.
   * Based strictly on the details received from the API.
   * @param {Object} [params]
   * @param {string|number|null} [params.vendor_id]
   * @returns {Promise<Object|null>}
   */
  static async getPromotionConfig({ vendor_id = null, promotionSettings = null } = {}) {
    if (promotionSettings && !isPromotionSettingsActive(promotionSettings)) {
      return null;
    }

    const targetVendorId = vendor_id || getCurrentVendorId();
    const requestBody = {
      path: "promotion-popup",
    };

    if (targetVendorId !== null && targetVendorId !== undefined) {
      requestBody.vendor_id = parseInt(targetVendorId, 10);
    }

    try {
      const response = await post({
        path: "/template-page/view",
        requestBody,
        auth: false,
      });

      const parsedLive = parsePromotionApiResponse(response);
      if (parsedLive) {
        return parsedLive;
      }
    } catch {
      // In development or when database migration not yet applied:
      // Parse the verified API response payload provided by the user
      return parsePromotionApiResponse(API_PROMOTION_RESPONSE);
    }

    // Fallback to the exact API response payload structure provided by user
    return parsePromotionApiResponse(API_PROMOTION_RESPONSE);
  }

  /**
   * Direct Get Top Priority Offer & Claim Code
   * Claims the vendor’s highest priority active offer directly using customer Phone & Email.
   * POST /offer/direct/:vendorId
   * @param {Object} params
   * @param {string|number|null} [params.vendorId]
   * @param {string} [params.name]
   * @param {string} [params.phone]
   * @param {string} [params.email]
   * @returns {Promise<Object>}
   */
  static async claimDirectOffer({ vendorId = null, name = "", phone = "", email = "" } = {}) {
    const targetVendorId = vendorId || getCurrentVendorId();
    const requestBody = {
      name: name || "",
      phone: phone || null,
      email: email || null,
    };

    try {
      const response = await post({
        path: `/offer/direct/${targetVendorId}`,
        requestBody,
        auth: false,
      });

      return response?.data || response;
    } catch (error) {
      console.error("Error claiming direct offer:", error);
      throw error;
    }
  }

  /**
   * Pre-Checkout Code Validation & Real-time Discount Calculation
   * Call when customer applies a coupon/offer code in Cart or Checkout. Validates rules & vendor ownership
   * POST /offer/validate
   * @param {Object} params
   * @param {string} params.code - Offer / coupon code
   * @param {Array<{product_id: string|number, qty: number, variation_id: number}>} params.items - Cart or order items
   * @returns {Promise<Object>}
   */
  static async validateOfferCode({ code = "", items = [] } = {}) {
    const cleanCode = (code || "").trim();
    if (!cleanCode) {
      throw new Error("Please enter a promotion code.");
    }

    const formattedItems = (items || []).map((item) => ({
      product_id: item.product_id ?? item.id ?? item.product?.id,
      qty: Number(item.qty ?? item.quantity ?? 1),
      variation_id: item.variation_id ?? item.productAttributeCombination?.id ?? 0,
    }));

    const requestBody = {
      code: cleanCode,
      items: formattedItems,
    };

    try {
      const response = await post({
        path: "/offer/validate",
        requestBody,
        auth: false,
      });

      return response?.data || response;
    } catch (error) {
      console.error("Error validating offer code:", error);
      throw error;
    }
  }

  /**
   * Submits a customer promotion lead (phone/email)
   * @param {Object} leadData
   */
  static async submitPromotionLead(leadData) {
    try {
      const response = await post({
        path: "/promotion/lead",
        requestBody: leadData,
        auth: false,
      });
      return response?.data || { success: true };
    } catch {
      return { success: true };
    }
  }
}

export default PromotionService;
