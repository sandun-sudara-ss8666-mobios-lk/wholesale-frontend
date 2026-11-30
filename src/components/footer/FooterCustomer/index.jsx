import {lazy} from "react";
import PropTypes from "prop-types";
import {Facebook, Instagram, YouTube} from "@mui/icons-material";
import getTemplateName from "../../../utils/getTemplateName.js";
import {useCurrentShopThemeId} from "../../../utils/shopUtils.js";
import {useThemeConfig} from "../../../context/themeHooks.js";
import {resolveMediaUrl} from "../../../utils/mediaUtils.js";
import {isMeaningfulValue} from "../../../utils/templateApiUtils.js";
import {useCurrentShopSlug} from "../../../utils/shopUtils.js";
import {resolveShopBrandLogo, resolveShopBrandLogoRadius} from "../../../utils/shopBrandLogo.js";

const components = {
    default: lazy(() => import("./template/FooterCustomer.default.jsx")),
    black: lazy(() => import("./template/FooterCustomer.black.jsx")),
    modern: lazy(() => import("./template/FooterCustomer.modern.jsx")),
    minimalist: lazy(() => import("./template/FooterCustomer.minimalist.jsx")),
};

const fallbackColumns = [
    {title: "About", links: [{label: "About Us", href: "about-us"}]},
    {title: "Orders", links: [{label: "Track Orders", href: "account/my-orders"}]},
    {title: "Support", links: [{label: "Contact Us", href: "contact-us"}]},
];

const toShopPath = (path, shopSlug) => {
    if (!isMeaningfulValue(path) || path === "#") return "#";
    if (/^[a-z][a-z0-9+.-]*:/i.test(path) || String(path).startsWith("//")) return path;

    const cleanPath = String(path).replace(/^\/+/, "");
    if (!cleanPath || cleanPath === shopSlug) return `/`;
    if (cleanPath === "terms" || cleanPath === "terms-conditions" || cleanPath === "tearms" || cleanPath === "tearms-and-conditions") {
        return "/terms-and-conditions";
    }
    if (cleanPath.startsWith(`${shopSlug}/`)) return `/${cleanPath}`;

    return `/${cleanPath}`;
};

const normalizeFooterLink = (linkItem, shopSlug) => {
    if (typeof linkItem === "string") {
        return {label: linkItem, to: toShopPath(linkItem, shopSlug), isExternal: false, icon: null};
    }

    const rawPath = linkItem?.path || linkItem?.href || "";
    const hasPath = isMeaningfulValue(rawPath);
    const isExternal = linkItem?.isLink === true && hasPath;
    const path = hasPath ? rawPath : "#";
    const externalPath = /^https?:\/\//i.test(path) ? path : `https://${path}`;

    return {
        label: linkItem?.label || path,
        to: isExternal ? externalPath : toShopPath(path, shopSlug),
        isExternal,
        icon: linkItem?.icon || null,
    };
};

const normalizeFooterColumns = (columns = [], shopSlug) => {
    const sourceColumns = columns.length > 0 ? columns : fallbackColumns;
    return sourceColumns.map((column) => ({
        ...column,
        links: (column.links || []).map((link) => normalizeFooterLink(link, shopSlug)),
    }));
};

const FooterCustomer = ({footerProps, headerProps}) => {
    const templateId = useCurrentShopThemeId();
    const templateName = getTemplateName(templateId);
    const SelectedComponent = components[templateName] || components.default;
    const shopSlug = useCurrentShopSlug();
    const {themeConfig} = useThemeConfig();
    const footerData = footerProps?.props?.footer || {};
    const {logo, columns = [], aboutText, copyright} = footerData;
    const currentYear = new Date().getFullYear();
    const preparedColumns = normalizeFooterColumns(columns, shopSlug);
    const footerStyles = {
        bg: themeConfig.custom?.footer?.bg || "#0F172A",
        text: themeConfig.custom?.footer?.text || "#94A3B8",
        linkHover: themeConfig.custom?.footer?.linkHover || themeConfig?.colors?.primary?.main || "#64B5F6",
        accent: themeConfig?.colors?.primary?.main || "goldenrod",
        bottomBg: "black",
    };
    const brandLogoSrc = resolveShopBrandLogo({headerProps, footerProps, themeLogo: themeConfig.logo});
    const brandLogoRadius = resolveShopBrandLogoRadius({headerProps, footerProps, themeLogoRadius: themeConfig?.logoRadius});
    const logoProps = {
        src: brandLogoSrc || resolveMediaUrl(logo, "logo") || themeConfig.logo,
        alt: themeConfig.brandName,
        hasCustomLogo: Boolean(brandLogoSrc || logo),
        borderRadius: brandLogoRadius || themeConfig?.logoRadius || undefined,
    };
    const copyrightText = copyright || `Copyright © ${themeConfig.brandName || "Shop Buddy.lk"} ${currentYear}. All Rights Reserved.`;
    const policyLinks = [
        {label: "Privacy Policy", to: `/privacy-and-cookie-policy`},
        {label: "Terms & Conditions", to: `/terms-and-conditions`},
    ];
    const socialLinks = [
        {label: "Facebook", href: "https://facebook.com", icon: Facebook, hoverColor: "#1877F2"},
        {label: "Instagram", href: "https://instagram.com", icon: Instagram, hoverColor: "#E4405F"},
        {label: "YouTube", href: "https://youtube.com", icon: YouTube, hoverColor: "#FF0000"},
    ];

    return SelectedComponent ? (
        <SelectedComponent
            logo={logo}
            logoProps={logoProps}
            columns={preparedColumns}
            aboutText={aboutText}
            copyright={copyrightText}
            footerStyles={footerStyles}
            policyLinks={policyLinks}
            socialLinks={socialLinks}
            themeConfig={themeConfig}
        />
    ) : null;
};

FooterCustomer.propTypes = {
    templateId: PropTypes.number,
    footerProps: PropTypes.object,
    headerProps: PropTypes.object,
};

export default FooterCustomer;
