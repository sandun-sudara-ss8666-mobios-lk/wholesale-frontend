/**
 * Theme merging utilities for applying API-driven overrides to static themes.
 * 
 * Flow:
 * 1. mergeThemeWithOverrides() - Merges generic overrides with base themes
 * 2. buildApiThemeOverrides() - Parses API response and extracts theme overrides
 * 3. createThemeFromApi() - Combines base theme with API overrides
 * 
 * Supported API fields:
 * - selectedPalette (colors: primary, secondary, background, accent)
 * - fontSettings (header fonts and sizes)
 * - buttonSettings (button styles, border radius)
 * - logoSettings (logo URL, shop name/brand name)
 * - headerData (header navigation items, layout)
 * 
 * All fields are optional and fall back to base theme values.
 */

import { getThemeById } from "./themes";
import { resolveMediaUrl } from "../utils/mediaUtils";
import {
  findTemplateComponent,
  getTemplateComponents,
  getTemplateLogoSettings,
  getTemplatePage,
  getTemplatePromotionSettings,
  getTemplateWhatsAppSettings,
  isMeaningfulValue,
} from "../utils/templateApiUtils";

function isObject(item) {
  return item && typeof item === "object" && !Array.isArray(item);
}

function deepMerge(target, source) {
  if (!isObject(target) || !isObject(source)) {
    return source ?? target;
  }

  const output = { ...target };

  Object.keys(source).forEach((key) => {
    if (isObject(source[key])) {
      output[key] = key in target ? deepMerge(target[key], source[key]) : source[key];
    } else {
      output[key] = source[key];
    }
  });

  return output;
}

const firstMeaningful = (...values) => values.find(isMeaningfulValue);

function normalizeFontFamily(font) {
  if (!isMeaningfulValue(font)) return null;
  const value = String(font).trim();
  const quotedValue = value.includes(" ") && !value.includes(",") ? `"${value}"` : value;
  return `${quotedValue}, Arial, sans-serif`;
}

function normalizeFontSize(size) {
  if (!isMeaningfulValue(size)) return undefined;
  const value = String(size).trim();
  return /^\d+(\.\d+)?$/.test(value) ? `${value}px` : value;
}

function normalizeFontWeight(style, fallback = 600) {
  if (!isMeaningfulValue(style)) return fallback;
  const value = String(style).trim().toLowerCase();
  const numericValue = Number(value);
  if (Number.isFinite(numericValue) && numericValue > 0) return numericValue;
  if (value.includes("black") || value.includes("heavy")) return 900;
  if (value.includes("extra") && value.includes("bold")) return 800;
  if (value.includes("semi") && value.includes("bold")) return 600;
  if (value.includes("demi") && value.includes("bold")) return 600;
  if (value.includes("bold")) return 700;
  if (value.includes("medium")) return 500;
  if (value.includes("regular") || value.includes("normal")) return 400;
  if (value.includes("light")) return 300;
  if (value.includes("thin")) return 200;
  return fallback;
}

function normalizeFontStyle(style) {
  return String(style || "").toLowerCase().includes("italic") ? "italic" : "normal";
}

function buildTypographyToken(setting, fallbackWeight) {
  if (!setting) return null;

  return {
    fontFamily: normalizeFontFamily(setting.font),
    font: setting.font,
    size: setting.size,
    fontSize: normalizeFontSize(setting.size),
    color: isMeaningfulValue(setting.color) ? setting.color : undefined,
    fontWeight: normalizeFontWeight(setting.style, fallbackWeight),
    fontStyle: normalizeFontStyle(setting.style),
    style: setting.style,
  };
}

function isHexColor(value) {
  return /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(String(value || "").trim());
}

function expandHex(hex) {
  const value = String(hex).trim().replace("#", "");
  return value.length === 3
    ? value.split("").map((char) => char + char).join("")
    : value;
}

function mixHex(hex, mixWith, weight) {
  if (!isHexColor(hex) || !isHexColor(mixWith)) return hex;

  const color = expandHex(hex);
  const target = expandHex(mixWith);
  const mixed = [0, 2, 4].map((index) => {
    const sourceValue = parseInt(color.slice(index, index + 2), 16);
    const targetValue = parseInt(target.slice(index, index + 2), 16);
    const value = Math.round(sourceValue * (1 - weight) + targetValue * weight);
    return value.toString(16).padStart(2, "0");
  });

  return `#${mixed.join("")}`;
}

function buildColorScale(baseScale = {}, mainColor) {
  if (!isMeaningfulValue(mainColor)) return baseScale;
  if (!isHexColor(mainColor)) return {...baseScale, main: mainColor};

  return {
    ...baseScale,
    lighter: mixHex(mainColor, "#FFFFFF", 0.88),
    light: mixHex(mainColor, "#FFFFFF", 0.45),
    main: mainColor,
    dark: mixHex(mainColor, "#000000", 0.18),
    darker: mixHex(mainColor, "#000000", 0.35),
  };
}

function getComponentConfig(components, key) {
  return components.find((component) => component?.[key])?.[key];
}

function buildApiThemeOverrides(apiResponse, baseTheme) {
  const source = getTemplatePage(apiResponse);
  const components = getTemplateComponents(apiResponse);

  const palette = getComponentConfig(components, "selectedPalette") || source.selectedPalette || source.palette;
  const fontSettings = getComponentConfig(components, "fontSettings") || source.fontSettings || {};
  const buttonSettings = getComponentConfig(components, "buttonSettings") || source.buttonSettings || {};
  const headerComponent = findTemplateComponent(components, "Header");
  const logoSettings =
    getTemplateLogoSettings(apiResponse) ||
    getComponentConfig(components, "logoSettings") ||
    source.logoSettings ||
    headerComponent?.logoSettings ||
    headerComponent?.props?.logoSettings ||
    headerComponent?.props?.topBar?.logoSettings;
  const headerData = getComponentConfig(components, "headerData") || source.headerData;

  const primary = palette?.primary || baseTheme.colors?.primary?.main;
  const secondary = palette?.secondary || baseTheme.colors?.secondary?.main;
  const background = palette?.background || palette?.paper || baseTheme.colors?.background?.default;
  const accent = palette?.accent || baseTheme.colors?.text?.primary;
  const header1 = buildTypographyToken(fontSettings?.header1, 700);
  const header2 = buildTypographyToken(fontSettings?.header2, 600);
  const header3 = buildTypographyToken(fontSettings?.header3, 600);
  const headingFont = normalizeFontFamily(fontSettings?.header1?.font) || baseTheme.fonts?.heading;
  const primaryFont =
    normalizeFontFamily(fontSettings?.body?.font) ||
    normalizeFontFamily(fontSettings?.header1?.font) ||
    baseTheme.fonts?.primary;

  const primaryButtonRadius = buttonSettings?.primary?.borderRadius || buttonSettings?.cornerRadius;

  const overrides = {
    colors: {
      primary: buildColorScale(baseTheme.colors?.primary, primary),
      secondary: buildColorScale(baseTheme.colors?.secondary, secondary),
      background: {
        ...baseTheme.colors?.background,
        default: background,
        paper: background,
        neutral: palette?.neutral || mixHex(background, primary, 0.04) || baseTheme.colors?.background?.neutral,
      },
      text: {
        ...baseTheme.colors?.text,
        primary: accent,
        secondary: palette?.textSecondary || baseTheme.colors?.text?.secondary,
      },
      border: palette?.border || baseTheme.colors?.border,
    },
    fonts: {
      ...baseTheme.fonts,
      primary: primaryFont,
      heading: headingFont,
      header1,
      header2,
      header3,
    },
    custom: {
      ...baseTheme.custom,
      button: {
        ...baseTheme.custom?.button,
        ...buttonSettings,
        primaryBg: primary,
        borderRadius: primaryButtonRadius ? `${primaryButtonRadius}px` : baseTheme.custom?.button?.borderRadius,
        hoverBg: secondary,
      },
    },
  };

  if (headerData) {
    overrides.custom.header = headerData;
    overrides.headerData = headerData;
  }

  const headerLogo =
    headerData?.logo ||
    headerData?.logoUrl ||
    headerData?.logoImage ||
    headerComponent?.props?.topBar?.logo ||
    headerComponent?.props?.topBar?.logoUrl ||
    headerComponent?.props?.topBar?.logoImage ||
    headerComponent?.props?.logo ||
    headerComponent?.props?.logoUrl ||
    headerComponent?.props?.logoImage ||
    headerComponent?.props?.icon;
  const logo = resolveMediaUrl(logoSettings?.logo || headerLogo, "logo");
  if (logo) {
    overrides.logo = logo;
  }

  const rawLogoRadius = firstMeaningful(
    logoSettings?.logoRadius,
    logoSettings?.radius,
    logoSettings?.borderRadius,
    source?.logoRadius,
    source?.radius,
    headerComponent?.props?.logoRadius,
    headerComponent?.props?.radius,
    headerComponent?.props?.topBar?.logoRadius,
    headerComponent?.props?.topBar?.radius
  );
  if (isMeaningfulValue(rawLogoRadius)) {
    const trimmed = String(rawLogoRadius).trim();
    overrides.logoRadius =
      typeof rawLogoRadius === "number" || /^\d+(\.\d+)?$/.test(trimmed)
        ? `${trimmed}px`
        : trimmed;
  }

  const brandName = firstMeaningful(
    logoSettings?.shopName,
    source.shopName,
    source.name,
    headerData?.logoText,
    headerComponent?.props?.topBar?.logoText
  );
  if (brandName) {
    overrides.brandName = brandName;
  }

  const promotionSettings =
    getTemplatePromotionSettings(apiResponse) ||
    getComponentConfig(components, "promotionSettings") ||
    source.promotionSettings ||
    null;
  if (promotionSettings) {
    overrides.promotionSettings = promotionSettings;
  }

  const whatsAppFloatingSettings =
    getTemplateWhatsAppSettings(apiResponse) ||
    getComponentConfig(components, "whatsAppFloatingSettings") ||
    getComponentConfig(components, "whatsappSettings") ||
    source.whatsAppFloatingSettings ||
    source.whatsappSettings ||
    null;
  if (whatsAppFloatingSettings) {
    overrides.whatsAppFloatingSettings = whatsAppFloatingSettings;
  }

  if (palette) {
    overrides.palette = palette;
    overrides.selectedPalette = palette;
  }

  if (fontSettings) {
    overrides.fontSettings = fontSettings;
  }

  if (buttonSettings) {
    overrides.buttonSettings = buttonSettings;
  }

  if (logoSettings) {
    overrides.logoSettings = logoSettings;
  }

  return overrides;
}

export function mergeThemeWithOverrides(themeId, apiOverrides = {}) {
  const baseTheme = getThemeById(themeId);
  if (!baseTheme) {
    console.warn(`[mergeTheme] Theme ID ${themeId} not found, falling back to theme 1`);
    return deepMerge(getThemeById(1), apiOverrides);
  }

  return deepMerge(baseTheme, apiOverrides);
}

export function createThemeFromApi(themeId, apiResponse) {
  const baseTheme = getThemeById(themeId);
  if (!baseTheme) {
    console.warn(`[createThemeFromApi] Theme ID ${themeId} not found, falling back to theme 1`);
  }

  const theme = baseTheme ? { ...baseTheme } : { ...getThemeById(1) };
  const apiTheme = buildApiThemeOverrides(apiResponse, theme);
  return mergeThemeWithOverrides(theme.id || themeId || 1, apiTheme);
}
