export function normalizeTypographyFontFamily(font) {
    if (font === undefined || font === null) {
        return undefined;
    }

    const value = String(font).trim();
    if (!value) {
        return undefined;
    }

    return value.includes(",") ? value : `${value}, Arial, sans-serif`;
}

export function normalizeTypographyFontSize(size) {
    if (size === undefined || size === null || size === "") {
        return undefined;
    }

    if (typeof size === "number") {
        return `${size}px`;
    }

    const value = String(size).trim();
    if (!value) {
        return undefined;
    }

    return /^\d+(\.\d+)?$/.test(value) ? `${value}px` : value;
}

export function normalizeTypographyFontWeight(style, fallback) {
    if (style === undefined || style === null || style === "") {
        return fallback;
    }

    const value = String(style).trim().toLowerCase();
    const numericValue = Number(value);
    if (Number.isFinite(numericValue) && numericValue > 0) {
        return numericValue;
    }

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

export function normalizeTypographyFontStyle(style) {
    return String(style || "").toLowerCase().includes("italic") ? "italic" : "normal";
}

export function buildTypographySxFromSettings(settings = {}, options = {}) {
    const fontSettings = settings || {};
    const {
        fallbackColor,
        fallbackSize,
        fallbackWeight,
        extra = {},
    } = options;

    return {
        fontFamily: fontSettings.fontFamily || normalizeTypographyFontFamily(fontSettings.font),
        fontSize: fontSettings.fontSize || normalizeTypographyFontSize(fontSettings.size) || fallbackSize,
        color: fontSettings.color || fallbackColor,
        fontWeight: fontSettings.fontWeight ?? normalizeTypographyFontWeight(fontSettings.style, fallbackWeight),
        fontStyle: fontSettings.fontStyle || normalizeTypographyFontStyle(fontSettings.style),
        ...extra,
    };
}