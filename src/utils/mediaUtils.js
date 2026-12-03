const BLANK_MEDIA_VALUES = new Set(["", "none", "null", "undefined", "[object object]"]);

export const DEFAULT_BANNER_IMAGE = "/default-banner.jpg";
export const DEFAULT_LOGO_IMAGE = "/bizzbuddyLogo.png";
export const DEFAULT_PRODUCT_IMAGE = "/default-product.png";
export const DEFAULT_PROMOTION_IMAGE = "/promotion-banner.jpg";

export function toImageSrc(value, fallback = null) {
  const raw = typeof value === "object" && value !== null ? value.src : value;
  if (raw === null || raw === undefined) return fallback;

  const trimmed = String(raw).trim();
  if (BLANK_MEDIA_VALUES.has(trimmed.toLowerCase())) return fallback;
  return trimmed;
}

export function handleImageError(fallbackSrc = DEFAULT_PRODUCT_IMAGE) {
  return (event) => {
    const target = event?.currentTarget || event?.target;
    if (!target) return;

    target.onerror = null;
    const resolvedFallback = toImageSrc(fallbackSrc);
    if (resolvedFallback && target.getAttribute("src") === resolvedFallback) return;
    if (!resolvedFallback || target.dataset?.fallbackApplied === "true") {
      target.style.display = "none";
      return;
    }

    target.dataset.fallbackApplied = "true";
    target.src = resolvedFallback;
  };
}

export function resolveMediaUrl(value, type = "logo") {
  const mediaValue = toImageSrc(value);
  if (!mediaValue) return null;

  if (
    /^(https?:)?\/\//i.test(mediaValue) ||
    mediaValue.startsWith("/") ||
    mediaValue.startsWith("data:") ||
    mediaValue.startsWith("blob:")
  ) {
    return mediaValue;
  }

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL?.replace(/\/$/, "");
  if (!baseUrl) return mediaValue;

  if (mediaValue.startsWith("media/")) {
    return `${baseUrl}/${mediaValue}`;
  }

  const hasQuery = mediaValue.includes("?");
  const hasType = /[?&]type=/.test(mediaValue);
  const typeQuery = hasType ? "" : `${hasQuery ? "&" : "?"}type=${type}`;

  return `${baseUrl}/media/${mediaValue}${typeQuery}`;
}
