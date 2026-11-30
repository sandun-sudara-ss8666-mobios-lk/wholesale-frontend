"use client";

import { useEffect } from "react";
import PropTypes from "prop-types";
import { usePathname } from "next/navigation";
import { useSelector } from "react-redux";
import { useThemeConfig } from "../../context/themeHooks.js";
import { resolveShopBrandLogo, resolveShopBrandName } from "../../utils/shopBrandLogo.js";

const ICON_RELS = ["icon", "shortcut icon", "apple-touch-icon"];

const ensureIconLink = (rel, href) => {
    if (!href) return;
    const selector = `link[rel="${rel}"]`;
    const existingLinks = Array.from(document.head.querySelectorAll(selector));
    const links = existingLinks.length > 0 ? existingLinks : [document.createElement("link")];

    links.forEach((link) => {
        if (!link.parentNode) {
            link.setAttribute("rel", rel);
            document.head.appendChild(link);
        }

        link.setAttribute("href", href);
    });
};

export default function ShopBrandAssets({ headerProps = null, footerProps = null }) {
    const pathname = usePathname();
    const cachedHomeData = useSelector((state) => state.shop?.cachedHomeData);
    const { themeConfig } = useThemeConfig();

    const effectiveHeaderProps = headerProps || cachedHomeData?.headerProps;
    const effectiveFooterProps = footerProps || cachedHomeData?.footerProps;

    const iconHref = resolveShopBrandLogo({
        headerProps: effectiveHeaderProps,
        footerProps: effectiveFooterProps,
        themeLogo: themeConfig?.logo,
    });
    const pageTitle = resolveShopBrandName({
        headerProps: effectiveHeaderProps,
        footerProps: effectiveFooterProps,
        themeBrandName: themeConfig?.brandName,
    });

    useEffect(() => {
        if (iconHref) {
            ICON_RELS.forEach((rel) => ensureIconLink(rel, iconHref));
        }
    }, [iconHref, pathname]);

    useEffect(() => {
        if (pageTitle) {
            document.title = pageTitle;
        }
    }, [pageTitle, pathname]);

    return null;
}

ShopBrandAssets.propTypes = {
    headerProps: PropTypes.object,
    footerProps: PropTypes.object,
};
