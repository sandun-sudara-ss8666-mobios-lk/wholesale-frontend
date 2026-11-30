import {resolveMediaUrl} from "./mediaUtils.js";

export const getHeaderLogoValue = (headerProps) =>
    headerProps?.logoSettings?.logo ||
    headerProps?.props?.logoSettings?.logo ||
    headerProps?.props?.topBar?.logoSettings?.logo ||
    headerProps?.props?.topBar?.logo ||
    headerProps?.props?.topBar?.logoUrl ||
    headerProps?.props?.topBar?.logoImage ||
    headerProps?.headerData?.logo ||
    headerProps?.headerData?.logoUrl ||
    headerProps?.headerData?.logoImage ||
    headerProps?.props?.logo ||
    headerProps?.props?.logoUrl ||
    headerProps?.props?.logoImage ||
    headerProps?.props?.icon;

export const resolveHeaderLogoSrc = (headerProps, fallbackLogo = null) => {
    const logo = getHeaderLogoValue(headerProps) || fallbackLogo;
    return resolveMediaUrl(logo, "logo") || fallbackLogo || null;
};

export const resolveLogoSettingsSrc = (logoSettings, fallbackLogo = null) =>
    resolveMediaUrl(logoSettings?.logo, "logo") || fallbackLogo || null;

export const getLogoRadiusValue = (headerProps) =>
    headerProps?.logoSettings?.logoRadius ??
    headerProps?.logoSettings?.radius ??
    headerProps?.logoSettings?.borderRadius ??
    headerProps?.props?.logoSettings?.logoRadius ??
    headerProps?.props?.logoSettings?.radius ??
    headerProps?.props?.logoSettings?.borderRadius ??
    headerProps?.props?.topBar?.logoSettings?.logoRadius ??
    headerProps?.props?.topBar?.logoSettings?.radius ??
    headerProps?.props?.topBar?.logoSettings?.borderRadius ??
    headerProps?.headerData?.logoRadius ??
    headerProps?.headerData?.radius ??
    headerProps?.headerData?.borderRadius ??
    headerProps?.props?.logoRadius ??
    headerProps?.props?.radius ??
    headerProps?.props?.borderRadius;

export const resolveHeaderLogoRadius = (headerProps, fallbackRadius = undefined) => {
    const raw = getLogoRadiusValue(headerProps);
    if (raw !== undefined && raw !== null && raw !== "") {
        const num = Number(raw);
        if (!Number.isNaN(num)) return num;
        return raw;
    }
    return fallbackRadius;
};

export const resolveLogoSettingsRadius = (logoSettings, fallbackRadius = undefined) => {
    const raw = logoSettings?.logoRadius ?? logoSettings?.radius ?? logoSettings?.borderRadius;
    if (raw !== undefined && raw !== null && raw !== "") {
        const num = Number(raw);
        if (!Number.isNaN(num)) return num;
        return raw;
    }
    return fallbackRadius;
};
