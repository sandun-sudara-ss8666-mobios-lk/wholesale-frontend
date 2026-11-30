import { Box, useMediaQuery } from "@mui/material";
import useScrollTrigger from "@mui/material/useScrollTrigger";
import React, { useEffect, useState } from "react";
import { useLocation, useParams } from "@/lib/router";
import { useDispatch, useSelector } from "react-redux";
import FooterCustomer from "../../components/footer/FooterCustomer/index.jsx";
import { getLabelDetails } from "../../utils/constants.js";
import { useTheme } from "@emotion/react";
import { useThemeConfig } from "../../context/themeHooks.js";
import Header from "../../components/header/CustomerHeader/index.jsx";
import UrlMonitor from "../../components/UrlMonitor/UrlMonitor.jsx";
import LoginTemplateService from "../../service/mainServices/shopThemes.js";
import VendorService from "../../service/vendor/VendorService.js";
import { useLoading } from "../../context/LoadingContext.jsx";
import { useCurrentShopSlug, useCurrentShopThemeId } from "../../utils/shopUtils.js";
import getTemplateName from "../../utils/getTemplateName.js";
import {
    buildHeaderProps,
    findTemplateComponent,
    getComponentProps,
    getComponentSections,
    getComponentSettings,
    getTemplateComponents,
    getTemplateLogoSettings,
} from "../../utils/templateApiUtils.js";
import { StorefrontDataProvider } from "../../context/StorefrontDataContext.jsx";
import { setShopHomeCache } from "../../features/shopSlice.js";
import FloatingPromotionIcon from "../../components/promotion/FloatingPromotionIcon.jsx";
import ScrollToTop from "../../components/floating-actions/ScrollToTop.jsx";
import FloatingWhatsAppIcon from "../../components/whatsapp/FloatingWhatsAppIcon.jsx";

const Layout = ({ children }) => {
    const dispatch = useDispatch();
    const [showHeaderShadow, setShowHeaderShadow] = useState(false);
    const { pathname } = useLocation();
    const theme = useTheme();
    const { themeConfig } = useThemeConfig();
    const location = useLocation();
    const { vendorId } = useParams(); // Assumes the route is defined like `/vendors/:vendorId`
    const vendorDetails = location.state?.vendorDetails || {};
    const LABEL_DETAILS = getLabelDetails(location.pathname, vendorDetails, vendorId, theme);
    const isMobile = useMediaQuery(theme => theme.breakpoints.down('md'));

    const templateId = useCurrentShopThemeId();
    const templateName = getTemplateName(templateId);
    const isClassic = templateName === "classic";
    const isMinimalist = templateName === "minimalist";
    const isModern = templateName === "modern";
    const shopSlug = useCurrentShopSlug();
    const isHomePage = pathname === "/" || pathname === `/${shopSlug}`;
    const palette = themeConfig?.palette || themeConfig?.selectedPalette;
    const classicBg = (palette?.background && palette.background !== "#FFFFFF")
        ? palette.background
        : "#F8FAFC";
    const minimalistBg = (palette?.background && palette.background !== "#FFFFFF")
        ? palette.background
        : "#FAF7F2";
    const modernBg = (palette?.background && palette.background !== "#FFFFFF")
        ? palette.background
        : "#F8FAFC";

    useEffect(() => {
        if (typeof document !== "undefined") {
            if (isClassic) {
                const prevBg = document.body.style.backgroundColor;
                document.body.style.backgroundColor = classicBg;
                return () => {
                    document.body.style.backgroundColor = prevBg;
                };
            }
            if (isMinimalist) {
                const prevBg = document.body.style.backgroundColor;
                document.body.style.backgroundColor = minimalistBg;
                return () => {
                    document.body.style.backgroundColor = prevBg;
                };
            }
            if (isModern) {
                const prevBg = document.body.style.backgroundColor;
                document.body.style.backgroundColor = modernBg;
                return () => {
                    document.body.style.backgroundColor = prevBg;
                };
            }
        }
    }, [isClassic, isMinimalist, isModern, classicBg, minimalistBg, modernBg]);

    // State to store template components
    const [templateComponents, setTemplateComponents] = useState(null);
    const [headerProps, setHeaderProps] = useState(null);
    const [bannerProps, setBannerProps] = useState(null);
    const [sectionsProps, setSectionsProps] = useState(null);
    const [deliveryFeaturesProps, setDeliveryFeaturesProps] = useState(null);
    const [footerProps, setFooterProps] = useState(null);
    const { isShopDetailsLoading, setIsShopDetailsLoading, } = useLoading();

    // Get vendor ID from Redux store reactively
    const vendorIdFromStorage = useSelector(state => state.shop.vendorId);
    const homeLoadedForVendorId = useSelector(state => state.shop.homeLoadedForVendorId);
    const cachedHomeData = useSelector(state => state.shop.cachedHomeData);

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [pathname]);

    const trigger = useScrollTrigger({
        disableHysteresis: true,
        threshold: 0,
    });

    React.useEffect(() => {
        setShowHeaderShadow(trigger);
    }, [trigger]);

    const vendorRoutes = [
        "/vendors/:vendorId",
    ];

    const isVendorRoute = vendorRoutes.some((route) =>
        pathname.startsWith(route.replace(/:.*$/, ""))
    );

    const applyHomeData = React.useCallback((homeData) => {
        setTemplateComponents(homeData?.templateComponents || null);
        setHeaderProps(homeData?.headerProps || null);
        setBannerProps(homeData?.bannerProps || null);
        setDeliveryFeaturesProps(homeData?.deliveryFeaturesProps || null);
        setSectionsProps(homeData?.sectionsProps || null);
        setFooterProps(homeData?.footerProps || null);
    }, []);

    useEffect(() => {
        if (!vendorIdFromStorage) {
            setIsShopDetailsLoading(false);
            return;
        }

        if (
            cachedHomeData &&
            String(homeLoadedForVendorId) === String(vendorIdFromStorage)
        ) {
            applyHomeData(cachedHomeData);
            setIsShopDetailsLoading(false);
            return;
        }

        const fetchHomeData = async () => {
            try {
                setIsShopDetailsLoading(true);
                console.log("Fetching Home data for vendor ID:", vendorIdFromStorage);

                const vendorIdNum = vendorIdFromStorage ? parseInt(vendorIdFromStorage, 10) : null;

                // Concurrently fetch home page template layout and shop banners from getVendorBanner API
                const [homePageResult, bannerResult] = await Promise.allSettled([
                    LoginTemplateService.getHomePage({
                        path: "home",
                        vendor_id: vendorIdNum
                    }),
                    VendorService.getVendorBanner({
                        vendor_id: vendorIdNum
                    })
                ]);

                const response = homePageResult.status === "fulfilled" ? homePageResult.value : null;
                const bannerResponse = bannerResult.status === "fulfilled" ? bannerResult.value : null;

                const rawBannerData = bannerResponse?.data?.data || bannerResponse?.data || [];
                const shopBanners = Array.isArray(rawBannerData)
                    ? rawBannerData
                    : Array.isArray(rawBannerData?.data)
                        ? rawBannerData.data
                        : [];

                console.log("Home data received:", response);
                console.log("Shop banners received from /shop-banner/list getVendorBanner:", shopBanners);

                const components = getTemplateComponents(response);
                const templateLogoSettings = getTemplateLogoSettings(response);
                const homeData = {
                    templateComponents: components.length > 0 ? components : null,
                    headerProps: null,
                    bannerProps: null,
                    deliveryFeaturesProps: null,
                    sectionsProps: null,
                    footerProps: null,
                };

                if (components.length > 0 || shopBanners.length > 0) {
                    // Extract header component
                    const themeHeaderData = themeConfig.headerData || themeConfig.custom?.header || {};
                    const headerComponent = findTemplateComponent(components, "Header");
                    const headerData = buildHeaderProps(headerComponent, themeHeaderData, templateLogoSettings);
                    homeData.headerProps = headerData;
                    console.log("Header props extracted:", headerData);

                    // Extract banner component layout & settings from template-page/view,
                    // but pass live banners strictly from shop-banner/list getVendorBanner API
                    const bannerComponent = findTemplateComponent(components, "Banner");
                    const bannerCompProps = bannerComponent ? getComponentProps(bannerComponent) : {};
                    const bannerCompSettings = bannerComponent ? getComponentSettings(bannerComponent) : {};

                    homeData.bannerProps = {
                        settings: bannerCompSettings,
                        props: {
                            ...bannerCompProps,
                            // Override template/view static banner images with getVendorBanner shop banners
                            banners: shopBanners,
                            bannerImages: shopBanners,
                            bannerImage: shopBanners[0]?.banner_image || null,
                        },
                        banners: shopBanners,
                    };
                    console.log("Banner props extracted with shop-banner/list banners:", homeData.bannerProps);

                    // Extract features component
                    const deliveryComponents = findTemplateComponent(components, "Features");
                    if (deliveryComponents) {
                        const deliveryData = {
                            props: getComponentProps(deliveryComponents),
                            settings: getComponentSettings(deliveryComponents),
                        };
                        homeData.deliveryFeaturesProps = deliveryData;
                        console.log("delivery props extracted:", deliveryData);
                    }

                    // Extract sections component
                    const sectionsComponent = findTemplateComponent(components, "Sections");
                    if (sectionsComponent) {
                        const sectionsData = {
                            sections: getComponentSections(sectionsComponent)
                        };
                        homeData.sectionsProps = sectionsData;
                        console.log("Sections props extracted:", sectionsData);
                    }

                    const footerComponent = findTemplateComponent(components, "Footer");
                    if (footerComponent) {
                        const footerData = {
                            props: getComponentProps(footerComponent),
                            settings: getComponentSettings(footerComponent),
                            sections: getComponentSections(footerComponent),
                            logoSettings: templateLogoSettings,
                        };
                        homeData.footerProps = footerData;
                        console.log("Footer props extracted:", footerData);
                    }
                } else if (themeConfig.headerData || themeConfig.custom?.header) {
                    homeData.headerProps = buildHeaderProps(null, themeConfig.headerData || themeConfig.custom?.header);
                }

                applyHomeData(homeData);
                dispatch(setShopHomeCache({
                    vendorId: vendorIdFromStorage,
                    homeData,
                }));

            } catch (error) {
                console.error("Failed to fetch home data:", error);
                // Use default template if API fails
                setTemplateComponents(null);
                setHeaderProps(null);
                setBannerProps(null);
                setSectionsProps(null);
                setFooterProps(null);

            } finally {
                setIsShopDetailsLoading(false);
            }
        };

        fetchHomeData();
    }, [
        applyHomeData,
        cachedHomeData,
        dispatch,
        homeLoadedForVendorId,
        setIsShopDetailsLoading,
        themeConfig.headerData,
        themeConfig.custom?.header,
        vendorIdFromStorage,
    ]);


    return (
        <div style={{
            backgroundColor: isClassic ? classicBg : isMinimalist ? minimalistBg : isModern ? modernBg : themeConfig.colors.background.default,
            background: isModern
                ? `radial-gradient(circle at 10% 0%, ${palette?.primary ? `${palette.primary}12` : "rgba(14, 165, 233, 0.06)"} 0%, transparent 40%), radial-gradient(circle at 90% 20%, ${palette?.accent ? `${palette.accent}10` : "rgba(99, 102, 241, 0.05)"} 0%, transparent 40%), ${modernBg}`
                : undefined,
            minHeight: "100vh",
            display: "flex",
            flexDirection: "column",
        }}>
            <UrlMonitor /> {/* Monitor URL changes and update Redux */}
            <Box
                component="header"
                sx={{
                    position: isMinimalist ? (isHomePage ? "fixed" : "sticky") : "sticky",
                    top: 0,
                    left: 0,
                    right: 0,
                    zIndex: 1200,
                    width: "100%",
                    backgroundColor: isClassic
                        ? (themeConfig?.palette?.background || "#FFFFFF")
                        : isMinimalist
                            ? "transparent"
                            : isModern
                                ? (palette?.background ? `${palette.background}F0` : "rgba(255, 255, 255, 0.94)")
                                : themeConfig.colors.background.paper,
                    backdropFilter: isModern ? "blur(20px)" : undefined,
                    boxShadow: !isMinimalist && showHeaderShadow ? (themeConfig.custom?.shadow?.z8 || "0 4px 18px -2px rgba(15, 23, 42, 0.08)") : "none",
                    transition: "box-shadow 0.25s ease, background-color 0.25s ease",
                    pointerEvents: "auto",
                }}
            >
                {/*<TestHeader/>*/}
                {/* {pathname === "/all-vendors" ? <Header2 /> : <Header />} */}
                <Header headerProps={headerProps} />
            </Box>

            {/* Adjust the Box to start below the MainHeader */}
            <Box sx={{
                px: isMinimalist ? (isHomePage ? 0 : { xs: 1, sm: 2, md: 4, lg: 6 }) : isModern ? { xs: 1.5, sm: 2.5, md: 4 } : { xs: 1, sm: 2, md: 4, lg: 6 },
                minHeight: { xs: "calc(100vh - 200px)", sm: "calc(100vh - 225px)" },
                mt: 0,
                mb: (isClassic || isMinimalist || isModern) ? 0 : 3,
                backgroundColor: isClassic ? classicBg : isMinimalist ? minimalistBg : "transparent",
                flex: 1,
            }}>

                <StorefrontDataProvider value={{
                    templateComponents,
                    headerProps,
                    footerProps,
                    bannerProps,
                    sectionsProps,
                    deliveryFeaturesProps,
                    loading: isShopDetailsLoading
                }}>
                    {children}
                </StorefrontDataProvider>
            </Box>

            {/*=======================About_Us_labels============================*/}
            {/* <Box
            sx={{
                px: { xs: 0, sm: 4, md: 6, lg: 10, xl: 10 },
                display: 'flex',
                justifyContent: { xs: 'space-between', md: 'center' },
                alignItems: { xs: 'stretch', md: 'center' },
                flexDirection: 'row', // Row for medium and large, column for small
                gap: 2, // Adds spacing between items
                py: 6, // Adds padding to prevent tight spacing
            }}
        >
            {LABEL_DETAILS.map((label) => (
                <Box
                    key={label.id}
                    sx={isMobile
                        ? {
                            flexGrow: 1,
                            flexBasis: { xs: '100%' },
                            display: 'flex',
                            justifyContent: 'center',
                        }
                        : {
                            flexGrow: 1,
                            flexBasis: { xs: '100%' },
                            maxWidth: { xs: '100%', md: 'calc(33.33% - 16px)' },
                        }}
                >
                    {isMobile ? (
                        <Link to={label.route} state={label.state} >
                            <BottomLabel
                                labelIcon={label.labelIcon}
                                // bgColor={label.bgColor
                            />
                        </Link>)
                        :
                        (<Link to={label.route} state={label.state} style={{ textDecoration: "none", color: theme.palette.primary.main }}>
                            <BottomLabel
                                labelIcon={label.labelIcon}
                                labelTitle={label.labelTitle}
                                labelContent={label.labelContent}
                                bgColor={label.bgColor}
                            />
                        </Link>)}
                </Box>
            ))}
        </Box> */}


            {/* Footer (always at the bottom) */}
            <Box component="footer" mt="auto">
                <FooterCustomer footerProps={footerProps} headerProps={headerProps} />
                {/*{isVendorRoute ? <FooterVendor footerProps={footerProps} /> : <FooterCustomer footerProps={footerProps}/>}*/}
            </Box>

            {/* Floating Action Icons Container */}
            <Box
                sx={{
                    position: "fixed",
                    bottom: 0,
                    left: 0,
                    right: 0,
                    pointerEvents: "none",
                    zIndex: 1350,
                    mb: { xs: 5, md: 7 }, // Adjust margin-bottom for the whole floating section at once
                    "& > *": {
                        pointerEvents: "auto",
                    },
                }}
            >
                <ScrollToTop />

                <FloatingPromotionIcon />

                <FloatingWhatsAppIcon />
            </Box>
        </div>
    );
};

export default Layout;
