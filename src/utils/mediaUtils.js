const BLANK_MEDIA_VALUES = new Set(["", "none", "null", "undefined"]);

export function resolveMediaUrl(value, type = "logo") {
  if (value === null || value === undefined) return null;

  const mediaValue = String(value).trim();
  if (BLANK_MEDIA_VALUES.has(mediaValue.toLowerCase())) return null;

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
