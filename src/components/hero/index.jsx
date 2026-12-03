import { Suspense, lazy, useEffect, useMemo, useRef, useState } from "react";
import { Box, useMediaQuery, useTheme } from "@mui/material";
import { useStorefrontData } from "../../context/StorefrontDataContext.jsx";
import PropTypes from "prop-types";
import getTemplateName from "../../utils/getTemplateName.js";
import { bannerImageType, bannerSettingType, } from "./hero.type.js";
import VendorService from "../../service/vendor/VendorService.js";
import { useCurrentShopThemeId, useCurrentVendorId } from "../../utils/shopUtils.js";
import { DEFAULT_BANNER_IMAGE, resolveMediaUrl } from "../../utils/mediaUtils.js";
import { parseMaybeJson } from "../../utils/templateApiUtils.js";

const components = {
    default: lazy(() => import("./template/hero.default.jsx")),
    black: lazy(() => import("./template/hero.black.jsx")),
    classic: lazy(() => import("./template/hero.classic.jsx")),
    modern: lazy(() => import("./template/hero.modern.jsx")),
    minimalist: lazy(() => import("./template/hero.minimalist.jsx")),
};

const normalizeBannerImage = (item, index = 0) => {
    const image =
        typeof item === "string"
            ? item
            : item?.img ?? item?.src ?? item?.image ?? item?.banner_image ?? item?.url;
    const img = resolveMediaUrl(image, "banner");

    if (!img) return null;

    return {
        ...(typeof item === "object" && item !== null ? item : {}),
        img,
        height: Number(item?.height ?? item?.banner_height ?? item?.image_height) || null,
        alt: item?.alt || item?.title || `Banner ${index + 1}`,
    };
};

const normalizeResponsiveHeight = (raw) => {
    const parsed = parseMaybeJson(raw);
    if (!parsed || typeof parsed !== "object") return null;
    const toPositiveHeight = (val) => {
        const n = Number(val);
        return Number.isFinite(n) && n > 0 ? n : null;
    };
    const desktop = toPositiveHeight(parsed.desktop);
    const tablet = toPositiveHeight(parsed.tablet) || desktop;
    const mobile = toPositiveHeight(parsed.mobile) || tablet || desktop;
    if (!desktop && !tablet && !mobile) return null;
    return {
        desktop: desktop || 340,
        tablet: tablet || 280,
        mobile: mobile || 200,
    };
};

const normalizeBannerSettings = (settings = {}, props = {}) => {
    const parsedSettings = parseMaybeJson(settings) || {};
    const parsedProps = parseMaybeJson(props) || {};
    const responsiveHeight = normalizeResponsiveHeight(
        parsedSettings.responsiveHeight ?? parsedProps.responsiveHeight
    );
    const resolvedHeight =
        Number(
            parsedSettings.height ??
            parsedSettings.banner_height ??
            parsedProps.height ??
            responsiveHeight?.desktop
        ) || null;
    return {
        ...parsedSettings,
        height: resolvedHeight,
        responsiveHeight,
        autoPlay: parsedSettings.autoPlay ?? parsedSettings.auto_play,
        showBanner: parsedSettings.showBanner ?? parsedSettings.show_banner,
        borderRadius: parsedSettings.borderRadius ?? parsedSettings.border_radius,
        showIndicators: parsedSettings.showIndicators ?? parsedSettings.show_indicators,
        autoPlayInterval: Number(parsedSettings.autoPlayInterval ?? parsedSettings.auto_play_interval) || 3000,
        showTextSection: parsedSettings.showTextSection ?? parsedProps.showTextSection,
        textPosition: parsedSettings.textPosition ?? parsedProps.textPosition,
        layoutStyle: parsedSettings.layoutStyle ?? parsedProps.layoutStyle,
    };
};

const Hero = ({ content, bannerImages: propBannerImages, templateId: propTemplateId, ...rest }) => {
    const theme = useTheme();
    const isMobileViewport = useMediaQuery(theme.breakpoints.down("sm"));
    const isTabletViewport = useMediaQuery(theme.breakpoints.between("sm", "md"));
    const activeDevice = isMobileViewport ? "mobile" : isTabletViewport ? "tablet" : "desktop";

    const currentThemeId = useCurrentShopThemeId();
    const activeThemeId = propTemplateId ?? currentThemeId;
    const SelectedComponent = components[getTemplateName(activeThemeId)] || components.default;
    const vendorId = useCurrentVendorId();

    const {
        bannerProps,
    } = useStorefrontData();

    const heroContent = content ?? bannerProps ?? {};
    const heroProps = parseMaybeJson(heroContent?.props) ?? {};
    const heroSettings = parseMaybeJson(heroContent?.settings ?? heroContent?.bannerSetting) ?? {};
    const title = heroProps?.title ?? null;
    const subTitle = heroProps?.subTitle ?? heroProps?.subtitle ?? null;
    const responsiveBanners = useMemo(() => {
        const raw = parseMaybeJson(heroProps?.responsiveBanners ?? heroSettings?.responsiveBanners);
        return raw && typeof raw === "object" ? raw : null;
    }, [heroProps?.responsiveBanners, heroSettings?.responsiveBanners]);
    const desktopOverrideBanner = useMemo(() => {
        const entry = responsiveBanners?.desktop;
        return entry ? normalizeBannerImage(entry, 0) : null;
    }, [responsiveBanners]);
    const deviceOverrideBanner = useMemo(() => {
        const entry = responsiveBanners?.[activeDevice];
        return entry ? normalizeBannerImage(entry, 0) : null;
    }, [responsiveBanners, activeDevice]);

    // Live shop banners sourced from shop-banner/list getVendorBanner API
    const contextBanners = useMemo(() => {
        const list = heroContent?.banners ?? bannerProps?.banners;
        if (Array.isArray(list) && list.length > 0) {
            return list.map(normalizeBannerImage).filter(Boolean);
        }
        return [];
    }, [heroContent?.banners, bannerProps?.banners]);

    const initialBanners = useMemo(() => {
        if (Array.isArray(propBannerImages) && propBannerImages.length > 0) {
            return propBannerImages.map(normalizeBannerImage).filter(Boolean);
        }
        return contextBanners;
    }, [propBannerImages, contextBanners]);

    const [bannerImages, setBannerImages] = useState(initialBanners);
    const bannerSetting = normalizeBannerSettings(heroSettings, heroProps);
    const [loading, setLoading] = useState(initialBanners.length === 0);

    // Track fetching lifecycle to strictly eliminate infinite re-fetch loops on 500 error
    const fetchedVendorRef = useRef(null);
    const inFlightRef = useRef(false);
    const hasApiBannersRef = useRef(false);

    // Sync bannerImages whenever context/prop banners update from getVendorBanner
    useEffect(() => {
        if (initialBanners.length > 0) {
            setBannerImages(initialBanners);
            hasApiBannersRef.current = true;
            setLoading(false);
        }
    }, [initialBanners]);

    useEffect(() => {
        if (!vendorId) {
            setLoading(false);
            return;
        }

        // Prevent duplicate calls and infinite loops on error
        if (String(fetchedVendorRef.current) === String(vendorId) || inFlightRef.current) {
            return;
        }

        let isMounted = true;
        inFlightRef.current = true;
        if (bannerImages.length === 0) {
            setLoading(true);
        }

        const fetchVendorBanner = async () => {
            try {
                // Fetch directly from /shop-banner/list getVendorBanner API
                const response = await VendorService.getVendorBanner({ vendor_id: vendorId });
                if (!isMounted) return;

                const responseData = response?.data?.data || response?.data || [];
                const rawBanners = Array.isArray(responseData)
                    ? responseData
                    : Array.isArray(responseData?.data)
                        ? responseData.data
                        : [];

                const banners = rawBanners
                    .map(normalizeBannerImage)
                    .filter(Boolean);

                if (banners.length > 0) {
                    setBannerImages(banners);
                    hasApiBannersRef.current = true;
                } else {
                    setBannerImages([]);
                    hasApiBannersRef.current = false;
                }
            } catch (err) {
                if (!isMounted) return;
                console.warn(
                    `[Hero] Failed to fetch banners from /shop-banner/list getVendorBanner (status: ${err?.status || "unknown"}).`,
                    err?.message || err
                );
                hasApiBannersRef.current = false;
                setBannerImages([]);
            } finally {
                if (isMounted) {
                    fetchedVendorRef.current = String(vendorId);
                    inFlightRef.current = false;
                    setLoading(false);
                }
            }
        };

        fetchVendorBanner();

        return () => {
            isMounted = false;
            inFlightRef.current = false;
        };
    }, [vendorId, bannerImages.length]);

    const displayBannerImages = useMemo(() => {
        // Source banners from shop-banner/list getVendorBanner API, or fall back cleanly
        if (bannerImages.length > 0) {
            return bannerImages;
        }
        if (deviceOverrideBanner) {
            return [deviceOverrideBanner];
        }
        if (desktopOverrideBanner) {
            return [desktopOverrideBanner];
        }
        return [
            {
                img: DEFAULT_BANNER_IMAGE,
                src: DEFAULT_BANNER_IMAGE,
                alt: "Store Banner",
            },
        ];
    }, [bannerImages, deviceOverrideBanner, desktopOverrideBanner]);

    return SelectedComponent ? (
        <Suspense fallback={<Box sx={{ minHeight: "100vh", bgcolor: "#FAF7F2" }} />}>
            <SelectedComponent
                title={title}
                subTitle={subTitle}
                bannerImages={displayBannerImages}
                bannerSetting={bannerSetting}
                loading={loading && displayBannerImages.length === 0}
                vendorId={vendorId}
                templateId={activeThemeId}
                {...rest}
            />
        </Suspense>
    ) : null;
};

Hero.propTypes = {
    templateId: PropTypes.oneOfType([
        PropTypes.number,
        PropTypes.string,
    ]),
    content: PropTypes.shape({
        props: PropTypes.object,
        settings: bannerSettingType
    }),
    bannerImages: PropTypes.arrayOf(bannerImageType),
    scrollToCatalog: PropTypes.func,
};


export default Hero;

