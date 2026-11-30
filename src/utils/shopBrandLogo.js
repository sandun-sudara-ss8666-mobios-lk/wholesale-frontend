import {resolveMediaUrl} from "./mediaUtils.js";
import {resolveHeaderLogoSrc, resolveLogoSettingsSrc} from "./templateLogoUtils.js";

export const SHOP_LOGO_FALLBACK = "/bizzbuddyLogo.png";

export const resolveShopBrandLogo = ({
    headerProps = null,
    footerProps = null,
    themeLogo = null,
    fallbackLogo = SHOP_LOGO_FALLBACK,
} = {}) => {
    const footerLogo = footerProps?.props?.footer?.logo;
    const headerLogoSettings =
        headerProps?.logoSettings ||
        headerProps?.props?.logoSettings ||
        headerProps?.props?.topBar?.logoSettings;
    const footerLogoSettings =
        footerProps?.logoSettings ||
        footerProps?.props?.logoSettings ||
        footerProps?.props?.footer?.logoSettings;

    return (
        resolveLogoSettingsSrc(headerLogoSettings) ||
        themeLogo ||
        resolveLogoSettingsSrc(footerLogoSettings) ||
        resolveHeaderLogoSrc(headerProps) ||
        resolveMediaUrl(footerLogo, "logo") ||
        fallbackLogo
    );
};

export const resolveShopBrandName = ({
    headerProps = null,
    footerProps = null,
    themeBrandName = null,
    fallbackName = "Shop Buddy",
} = {}) => (
    headerProps?.logoSettings?.shopName ||
    headerProps?.props?.logoSettings?.shopName ||
    headerProps?.props?.topBar?.logoSettings?.shopName ||
    themeBrandName ||
    footerProps?.logoSettings?.shopName ||
    footerProps?.props?.logoSettings?.shopName ||
    footerProps?.props?.footer?.logoSettings?.shopName ||
    fallbackName
);

export const resolveShopBrandLogoRadius = ({
    headerProps = null,
    footerProps = null,
    themeLogoRadius = null,
} = {}) => {
    const headerLogoSettings =
        headerProps?.logoSettings ||
        headerProps?.props?.logoSettings ||
        headerProps?.props?.topBar?.logoSettings;
    const footerLogoSettings =
        footerProps?.logoSettings ||
        footerProps?.props?.logoSettings ||
        footerProps?.props?.footer?.logoSettings;

    const rawRadius =
        headerLogoSettings?.logoRadius ??
        headerLogoSettings?.radius ??
        headerLogoSettings?.borderRadius ??
        headerProps?.props?.topBar?.logoRadius ??
        headerProps?.props?.topBar?.radius ??
        headerProps?.props?.logoRadius ??
        headerProps?.props?.radius ??
        themeLogoRadius ??
        footerLogoSettings?.logoRadius ??
        footerLogoSettings?.radius ??
        footerLogoSettings?.borderRadius;

    if (rawRadius === null || rawRadius === undefined || rawRadius === "") {
        return undefined;
    }

    const trimmed = String(rawRadius).trim();
    if (trimmed === "" || trimmed.toLowerCase() === "null" || trimmed.toLowerCase() === "undefined") {
        return undefined;
    }

    return typeof rawRadius === "number" || /^\d+(\.\d+)?$/.test(trimmed)
        ? `${trimmed}px`
        : trimmed;
};

export const resolveShopBrandRadius = (options = {}, fallbackRadius = undefined) => {
    const formatted = resolveShopBrandLogoRadius(options);
    if (!formatted) return fallbackRadius;
    const num = parseFloat(formatted);
    return !Number.isNaN(num) ? num : fallbackRadius;
};

export const resolveShopBrandRadiusStyle = (options = {}, fallbackRadius = undefined) => {
    const radius = resolveShopBrandLogoRadius(options);
    return radius || fallbackRadius;
};
