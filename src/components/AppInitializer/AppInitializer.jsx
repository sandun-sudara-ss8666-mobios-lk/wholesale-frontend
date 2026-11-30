"use client";

import { useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import { useDispatch, useSelector } from "react-redux";
import { usePathname, useRouter } from "next/navigation";
import { useThemeConfig } from "../../context/themeHooks";
import LoadingWithLogo from "../loading-animation/LoadingWithLogo.jsx";
import { useLoading } from "../../context/LoadingContext.jsx";
import LoginTemplateService from "../../service/mainServices/shopThemes.js";
import { createThemeFromApi } from "../../theme/mergeTheme";
import {
    setCurrentShopSlug,
    setCurrentShopThemeId,
    getVendorIdByShopSlug,
    setCurrentVendorId,
    extractShopSlugFromSubdomain,
} from "../../utils/shopUtils.js";
import { resolveTemplateId, getTemplatePromotionSettings, getTemplateWhatsAppSettings } from "../../utils/templateApiUtils.js";
import { getShopErrorPath } from "../../utils/shopAccessError.js";
import ShopBrandAssets from "./ShopBrandAssets.jsx";
import { setShopThemeCache } from "../../features/shopSlice.js";

/**
 * AppInitializer guards the application and manages the global initialization state.
 *
 * Sequence:
 * 1. Checks if current route is an explicit public path (/error, /404, /terms, /privacy).
 * 2. If not public, extracts the shop slug from the subdomain (or ?shop= in local dev).
 * 3. If subdomain is missing or invalid:
 *    - Halts rendering of the app/storefront completely (displays loading screen).
 *    - Validates vendor via API and redirects to /error if not found.
 * 4. Only once the vendor is validated and the theme is fully loaded will {children} be rendered.
 */
const AppInitializer = ({ children }) => {
    const pathname = usePathname() || "/";
    const router = useRouter();
    const dispatch = useDispatch();

    const [isMounted, setIsMounted] = useState(false);
    const [themeReady, setThemeReady] = useState(false);
    const [validatedPath, setValidatedPath] = useState(null);

    const { setIsInitializing } = useLoading();

    const vendorId = useSelector((state) => state.shop.vendorId);
    const reduxShopSlug = useSelector((state) => state.shop.shopSlug);

    const { themeConfig, setThemeConfig } = useThemeConfig();

    useEffect(() => {
        setIsMounted(true);
    }, []);

    // Explicit public routes that do not require an active shop or vendor validation
    const isPublicRoute = useMemo(() => {
        const publicPaths = ["/error", "/404", "/terms", "/terms-and-conditions", "/privacy", "/privacy-and-cookie-policy"];
        return publicPaths.some((path) => pathname.startsWith(path));
    }, [pathname]);

    // Extract shop slug from hostname (e.g. sasa.dev.shop.bizbuddy.lk or sasa.localhost:3000)
    const currentSlugFromUrl = useMemo(() => {
        if (!isMounted || typeof window === "undefined") return null;
        return extractShopSlugFromSubdomain(window.location.hostname);
    }, [isMounted]);

    useEffect(() => {
        // Public pages (e.g. /error) are immediately ready and do not block on vendor validation
        if (isPublicRoute) {
            setThemeReady(true);
            setIsInitializing(false);
            return;
        }

        // Wait until mounted on client so window.location.hostname is reliably present
        if (!isMounted) {
            return;
        }

        // If no subdomain slug is detected, navigate to error page immediately without loading anything
        if (!currentSlugFromUrl) {
            console.warn("No shop slug detected in subdomain. Redirecting to /error");
            setThemeReady(false);
            setIsInitializing(true);
            router.replace("/error");
            return;
        }

        let isActive = true;

        const initializeShopAndTheme = async () => {
            setThemeReady(false);
            setIsInitializing(true);

            try {
                // Synchronize Redux shopSlug if different
                if (currentSlugFromUrl !== reduxShopSlug) {
                    setCurrentShopSlug(currentSlugFromUrl);
                }

                // 1. Validate vendor by slug
                // Refresh shop settings on entry instead of retaining a previous display currency.
                const idResponse = await getVendorIdByShopSlug(currentSlugFromUrl, null, true);
                const resolvedVendorId =
                    idResponse?.vendor_id ||
                    idResponse?.id ||
                    idResponse?.data?.vendor_id ||
                    idResponse?.data?.id;

                if (!resolvedVendorId) {
                    throw new Error(`Vendor not found for slug: ${currentSlugFromUrl}`);
                }

                if (!isActive) return;

                setCurrentVendorId(resolvedVendorId);

                // 2. Fetch theme configuration for the validated vendor
                const themeResponse = await LoginTemplateService.getShopTheme({
                    path: "main",
                    vendor_id: resolvedVendorId,
                });

                if (!isActive) return;

                const resolvedThemeId = resolveTemplateId(themeResponse);
                const nextThemeConfig = createThemeFromApi(resolvedThemeId, themeResponse);
                const promotionSettings = getTemplatePromotionSettings(themeResponse);
                const whatsAppFloatingSettings = getTemplateWhatsAppSettings(themeResponse);

                setCurrentShopThemeId(resolvedThemeId);
                setThemeConfig(nextThemeConfig);
                dispatch(
                    setShopThemeCache({
                        vendorId: resolvedVendorId,
                        themeId: resolvedThemeId,
                        themeConfig: nextThemeConfig,
                        promotionSettings,
                        whatsAppFloatingSettings,
                    })
                );

                if (isActive) {
                    setValidatedPath(pathname);
                    setThemeReady(true);
                    setIsInitializing(false);
                }
            } catch (error) {
                console.error("Vendor validation or theme initialization failed:", error);
                if (!isActive) return;

                // On validation failure, keep app blocked and redirect to error page
                setThemeReady(false);
                setIsInitializing(true);
                router.replace(getShopErrorPath(error));
            }
        };

        initializeShopAndTheme();

        return () => {
            isActive = false;
        };
    }, [
        currentSlugFromUrl,
        pathname,
        dispatch,
        isMounted,
        isPublicRoute,
        reduxShopSlug,
        router,
        setIsInitializing,
        setThemeConfig,
    ]);

    useEffect(() => {
        if (isPublicRoute || !currentSlugFromUrl || !themeReady) return;
        let active = true;
        let checking = false;
        const checkAvailability = async () => {
            if (checking) return;
            checking = true;
            try {
                await getVendorIdByShopSlug(currentSlugFromUrl, null, true);
            } catch (error) {
                if (!active) return;
                setThemeReady(false);
                router.replace(getShopErrorPath(error));
            } finally {
                checking = false;
            }
        };
        const timer = setInterval(checkAvailability, 60000);
        window.addEventListener("focus", checkAvailability);
        return () => { active = false; clearInterval(timer); window.removeEventListener("focus", checkAvailability); };
    }, [currentSlugFromUrl, isPublicRoute, router, themeReady]);

    // Keep app hidden behind loading screen until client is mounted, vendor is validated, and theme is ready
    const shouldShowLoading = !isPublicRoute && (!isMounted || !themeReady || validatedPath !== pathname);

    useEffect(() => {
        setIsInitializing(shouldShowLoading);
    }, [shouldShowLoading, setIsInitializing]);

    // Render public route content directly (e.g. /error, /404)
    if (isPublicRoute) {
        return (
            <>
                <ShopBrandAssets />
                {children}
            </>
        );
    }

    // Keep loading overlay active during validation and initialization; do NOT render children yet
    if (shouldShowLoading) {
        return (
            <div
                style={{
                    position: "fixed",
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    zIndex: 9999,
                    backgroundColor: themeConfig?.colors?.background?.paper || "#ffffff",
                }}
            >
                <ShopBrandAssets />
                <LoadingWithLogo />
            </div>
        );
    }

    // Render children only when vendor validation and theme readiness succeed
    return (
        <>
            <ShopBrandAssets />
            {children}
        </>
    );
};

export default AppInitializer;

AppInitializer.propTypes = {
    children: PropTypes.node.isRequired,
};
