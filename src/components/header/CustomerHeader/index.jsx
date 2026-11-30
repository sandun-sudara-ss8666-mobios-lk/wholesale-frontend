/* eslint-disable react/prop-types */
import {lazy, useEffect, useMemo, useState} from "react";
import PropTypes from "prop-types";
import {Box, Button, List, Menu, MenuItem, Skeleton, Typography, useMediaQuery} from "@mui/material";
import {useTheme} from "@mui/material/styles";
import {Link, useLocation, useNavigate, useParams} from "@/lib/router";
import {useDispatch, useSelector} from "react-redux";
import {LucideMenu, MoreVertical} from "lucide-react";

import getTemplateName from "../../../utils/getTemplateName.js";
import {headerPropsType} from "./header.type.js";
import {getCurrentVendorId, useCurrentShopSlug, useCurrentShopThemeId, useCurrentVendorId} from "../../../utils/shopUtils.js";
import {useCart} from "../../../utils/CartProvider.jsx";
import {useThemeConfig} from "../../../context/themeHooks.js";
import CategoryService from "../../../service/category/CategoryService.js";
import VendorService from "../../../service/vendor/VendorService.js";
import LoginTemplateService from "../../../service/mainServices/shopThemes.js";
import MessageService from "../../../service/messaging/Messaging.js";
import Categories from "../../categories/Categories.jsx";
import profileIcon from "../../../assets/profile_icon.png";
import {resolveMediaUrl} from "../../../utils/mediaUtils.js";
import {resolveShopBrandLogo, resolveShopBrandLogoRadius} from "../../../utils/shopBrandLogo.js";
import {
    buildCategoryPath,
    getCategoryChildren,
    getCategoryNodeId,
    getCategoryNodeName,
    normalizeCategoryTree,
} from "../../../utils/categoryTree.js";

const components = {
    default: lazy(() => import("./template/Header.default.jsx")),
    black: lazy(() => import("./template/Header.black.jsx")),
    classic: lazy(() => import("./template/Header.classic.jsx")),
    modern: lazy(() => import("./template/Header.modern.jsx")),
    minimalist: lazy(() => import("./template/Header.minimalist.jsx")),
};

const VENDOR_SEARCH_PATHS = [
    "/vendors/:vendorId",
    "/vendors/about-us/:vendorId",
    "/vendors/contact-us/:vendorId",
    "/vendors/branch-networks/:vendorId",
];

const DEFAULT_NAV_BUTTONS = (shopSlug) => [
    {label: "Home", to: `/`},
    {label: "About", to: `/about-us`},
    {label: "Track Orders", to: `/track-orders`},
    {label: "Contact US", to: `/contact-us`},
    {label: "Hot Deals", to: `/hot-deals`},
];

const firstMeaningful = (...values) => values.find((value) => value !== null && value !== undefined && String(value).trim() !== "");

const normalizeNavTarget = (target, label, shopSlug) => {
    const fallbackSlug = String(label || "")
        .trim()
        .toLowerCase()
        .replace(/\s+/g, "-");
    const fallbackPath = fallbackSlug === "home" ? `/` : `/${fallbackSlug}`;

    if (!target) return fallbackPath;

    const value = String(target).trim();
    if (!value) return fallbackPath;
    if (/^[a-z][a-z0-9+.-]*:/i.test(value) || value.startsWith("//") || value.startsWith("#")) {
        return value;
    }
    // Query strings append directly to the current path (no slug needed)
    if (value.startsWith("?")) {
        return value;
    }

    const cleanPath = value.replace(/^\/+/, "");
    // Treat empty path, the shopSlug itself, or "home" labels as home
    if (!cleanPath || cleanPath === shopSlug || cleanPath.toLowerCase() === "home") {
        return `/`;
    }
    // If the path already starts with the shopSlug prefix (old URLs), strip it
    if (cleanPath.startsWith(`${shopSlug}/`)) {
        return `/${cleanPath.slice(shopSlug.length + 1)}`;
    }

    return `/${cleanPath}`;
};


const isNavItemActive = (targetTo, currentPath, shopSlug) => {
    if (!targetTo || !currentPath) return false;
    const cleanCurrent = currentPath.split("?")[0].replace(/\/+$/, "") || "/";
    const cleanTarget = targetTo.split("?")[0].replace(/\/+$/, "") || "/";

    if (cleanCurrent === cleanTarget) return true;

    const homePath = `/`.replace(/\/+$/, "");
    const isTargetHome = cleanTarget === homePath || cleanTarget === `${homePath}/home` || cleanTarget === "/";
    const isCurrentHome = cleanCurrent === homePath || cleanCurrent === `${homePath}/home` || cleanCurrent === "/";

    if (isTargetHome && isCurrentHome) return true;

    if (!isTargetHome && cleanCurrent.startsWith(`${cleanTarget}/`)) {
        return true;
    }

    return false;
};

const buildNavButtons = (navItems, shopSlug) => {
    if (!Array.isArray(navItems)) return DEFAULT_NAV_BUTTONS(shopSlug);

    const mapped = navItems
        .filter((nav) => nav?.visible ?? true)
        .map((item) => {
            if (typeof item === "string") {
                return {
                    label: item,
                    to: normalizeNavTarget(null, item, shopSlug),
                };
            }

            if (typeof item === "object" && item !== null) {
                const label = item.label || item.name || item.title || String(item);
                const rawTarget = firstMeaningful(item.path, item.to, item.link, item.url, item.href, item.slug);

                return {
                    label,
                    to: normalizeNavTarget(rawTarget, label, shopSlug),
                };
            }

            const label = String(item);
            return {
                label,
                to: normalizeNavTarget(null, label, shopSlug),
            };
        });

    return mapped.length > 0 ? mapped : DEFAULT_NAV_BUTTONS(shopSlug);
};

const Header = ({headerProps}) => {
    const templateId = useCurrentShopThemeId();
    const SelectedComponent = components[getTemplateName(templateId)] || components.default;
    const shopSlug = useCurrentShopSlug();
    const vendorId = getCurrentVendorId();
    const vendorIdFromRedux = useCurrentVendorId();
    const location = useLocation();
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const theme = useTheme();
    const routeParams = useParams();
    const {vendorId: routeVendorId} = routeParams;

    const {user: userAllDetails} = useSelector((state) => state.user);
    const {badgeCount} = useCart();
    const {themeConfig, brandName} = useThemeConfig();

    const isMobile = useMediaQuery(theme.breakpoints.down("md"));
    const isSmall = useMediaQuery("(max-width: 599px)");
    const isMedium = useMediaQuery("(min-width: 600px) and (max-width: 1199px)");
    const isLarge = useMediaQuery("(min-width: 1200px) and (max-width: 1535px)");
    const isExtraLarge = useMediaQuery("(min-width: 1536px)");

    const [storedVendorDetails, setStoredVendorDetails] = useState(() => {
        const saved = sessionStorage.getItem("vendorDetails");
        return saved ? JSON.parse(saved) : null;
    });
    const [vendorDetails, setVendorDetails] = useState({});
    const [categories, setCategories] = useState([]);
    const [announcement, setAnnouncement] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [unreadQuotationCount, setUnreadQuotationCount] = useState(0);
    const [isCategoryOpen, setIsCategoryOpen] = useState(false);
    const [openSearch, setOpenSearch] = useState(false);
    const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
    const [profileAnchorEl, setProfileAnchorEl] = useState(null);
    const [cartAnchorEl, setCartAnchorEl] = useState(null);
    const [catAnchorPosition, setCatAnchorPosition] = useState(null);
    const [moreAnchorEl, setMoreAnchorEl] = useState(null);
    const [blackDrawerOpen, setBlackDrawerOpen] = useState(false);

    const messages = announcement && announcement.vendorId === vendorIdFromRedux
        ? announcement.messages
        : [];

    const navButtons = useMemo(
        () => buildNavButtons(headerProps?.props?.navItems, shopSlug),
        [headerProps?.props?.navItems, shopSlug]
    );

    const logoSrc = useMemo(
        () => resolveShopBrandLogo({headerProps, themeLogo: themeConfig.logo}) || "/Logo.png",
        [headerProps, themeConfig.logo]
    );

    const logoRadius = useMemo(
        () => resolveShopBrandLogoRadius({headerProps, themeLogoRadius: themeConfig?.logoRadius}),
        [headerProps, themeConfig?.logoRadius]
    );

    const fullImageUrl = resolveMediaUrl(userAllDetails?.image, "profile") || profileIcon;

    const displayVendorSearch = VENDOR_SEARCH_PATHS.some((path) =>
        location.pathname.includes(path.replace(":vendorId", ""))
    );

    const openProfile = Boolean(profileAnchorEl);
    const openCart = Boolean(cartAnchorEl);
    const openCatMenu = Boolean(catAnchorPosition);

    const visibleCount = useMemo(() => {
        if (isSmall) return 0;
        if (isMedium) return 2;
        if (isLarge) return 3;
        if (isExtraLarge) return navButtons?.length || 0;
        return navButtons?.length || 0;
    }, [isExtraLarge, isLarge, isMedium, isSmall, navButtons?.length]);

    const visibleButtons = useMemo(() => navButtons?.slice(0, visibleCount) || [], [navButtons, visibleCount]);
    const menuButtons = useMemo(() => navButtons?.slice(visibleCount) || [], [navButtons, visibleCount]);
    const isCategoriesRight = headerProps?.settings?.navLayout === "categories-right";

    const blackButtons = useMemo(() => {
        const buttons = Array.isArray(navButtons) ? navButtons : [];
        const splitIndex = Math.ceil(buttons.length / 2);
        return {
            leftButtons: buttons.slice(0, splitIndex),
            rightButtons: buttons.slice(splitIndex),
            allButtons: buttons,
        };
    }, [navButtons]);

    useEffect(() => {
        if (headerProps) {
            console.log("Header component received props:", headerProps);
            const {props, settings} = headerProps;
            console.log("DesktopView received headerProps:", headerProps);
            console.log("Header features:", {
                showLogo: settings?.showLogo !== false,
                showTopBar: settings?.showTopBar !== false,
                showNavigation: settings?.showNavigation !== false,
                showAllCategories: settings?.showAllCategories !== false,
                logoText: props?.topBar?.logoText,
                navItemsCount: props?.navItems?.length || 0,
                navLayout: settings?.navLayout,
            });
        }
    }, [headerProps]);

    const categoryVendorId = vendorId || vendorIdFromRedux;

    useEffect(() => {
        let isActive = true;

        const fetchCategories = async () => {
            try {
                setLoading(true);
                setError(null);
                const response = await CategoryService.getCategoryTree({
                    ...(categoryVendorId ? {vendor_id: categoryVendorId} : {}),
                    is_foreign: "N",
                    product_type: "PHYSICAL",
                    with_priority: "Y",
                });

                if (isActive) {
                    setCategories(normalizeCategoryTree(response));
                }
            } catch {
                if (isActive) {
                    setCategories([]);
                    setError("Failed to fetch categories. Please try again later.");
                }
            } finally {
                if (isActive) {
                    setLoading(false);
                }
            }
        };

        fetchCategories();

        return () => {
            isActive = false;
        };
    }, [categoryVendorId]);

    useEffect(() => {
        let isActive = true;
        setAnnouncement(null);

        const fetchAnnouncements = async () => {
            try {
                const response = await LoginTemplateService.getAnnouncement({
                    vendor_id: vendorIdFromRedux ? parseInt(vendorIdFromRedux) : null,
                });
                if (!isActive) return;

                const data = response?.data;
                const cleanText = (value) => typeof value === "string" ? value.trim() : "";
                const messages = Array.isArray(data)
                    ? data.map((item) => cleanText(item?.announcement) || cleanText(item?.description))
                    : [cleanText(data?.announcement), cleanText(data?.description)];

                setAnnouncement({vendorId: vendorIdFromRedux, messages: messages.filter(Boolean)});
            } catch {
                // Leave the announcement hidden if the request fails.
            }
        };
        fetchAnnouncements();

        return () => {
            isActive = false;
        };
    }, [vendorIdFromRedux]);

    useEffect(() => {
        if (storedVendorDetails) return;
        try {
            if (window.name) {
                const tabData = JSON.parse(window.name);
                if (tabData?.vendorDetails) setStoredVendorDetails(tabData.vendorDetails);
            }
        } catch {
            // Ignore invalid persisted window.name payloads.
        }
    }, [storedVendorDetails]);

    useEffect(() => {
        if (!userAllDetails?.id) return;
        const fetchUnreadQuotationCount = async () => {
            try {
                const response = await MessageService.getUnreadCount({
                    userId: userAllDetails.id,
                    chatType: "QUOTATION",
                    senderType: "VENDOR",
                });
                console.log("Unread Quotation Count Response:", response.data.count);
                setUnreadQuotationCount(response.data.count || 0);
            } catch {
                setUnreadQuotationCount(0);
            }
        };
        fetchUnreadQuotationCount();
        const interval = setInterval(fetchUnreadQuotationCount, 30000);
        return () => clearInterval(interval);
    }, [userAllDetails?.id]);

    useEffect(() => {
        console.log("User Details:", userAllDetails);
    }, [userAllDetails]);

    useEffect(() => {
        if (!routeVendorId) return;
        const fetchVendorDetails = async () => {
            try {
                setLoading(true);
                const response = await VendorService.getVendorById(routeVendorId);
                if (!response?.data) throw new Error("Failed to fetch vendor details");

                const mappedDetails = {
                    id: response?.data?.id || 0,
                    sellerProfile: response?.data?.shop?.image || profileIcon,
                    shopName: response?.data?.shop?.name || "Unknown Shop",
                    banners: response?.data?.shop?.banners || [],
                    productsCount: response?.data?.product_count || 0,
                    rating: response.data.average_rating || 0,
                    reviewsCount: response.data.reviewCount || 0,
                    description: response.data.shop.description || "",
                    orderCount: response?.data?.order_count || 0,
                    aboutus: response?.data?.shop?.about_us || "aboutUs is not available",
                    contactus: response?.data?.shop?.contact_us || "contactUs is not available",
                    shopNumber: response?.data?.shop?.contact || 0,
                    shopAddress1: response.data.shop.address_line1 || "",
                    shopAddress2: response.data.shop.address_line2 || "",
                    city: response.data.shop.city || "",
                    district: response.data.shop.district || "",
                    zip_code: response.data.shop.zip_code || "",
                    branchNetwork: response?.data?.shop?.branch_network || "contactUs is not available",
                    status: response.data.status || "Unknown",
                };

                console.log("Mapped Vendor ID:", mappedDetails.id);
                setVendorDetails(mappedDetails);
                setStoredVendorDetails(mappedDetails);
                sessionStorage.setItem("vendorDetails", JSON.stringify(mappedDetails));
            } catch (err) {
                console.error("Error fetching vendor details:", err);
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        fetchVendorDetails();
    }, [routeVendorId]);

    const handleProductClick = (slug, id) => {
        navigate(`/categories/${slug || "default-slug"}/${id || "default-id"}`);
    };

    const handleCategoryPathClick = (categoryPath) => {
        navigate(buildCategoryPath(shopSlug, categoryPath));
        setMobileDrawerOpen(false);
    };

    const handleLogout = () => {
        const isCookieAccepted = localStorage.getItem("isCookieAccepted");
        localStorage.clear();
        if (isCookieAccepted) localStorage.setItem("isCookieAccepted", "true");
        dispatch({type: "LOGOUT"});
        navigate("/");
        setTimeout(() => window.location.reload(), 100);
    };

    const openCategoryMenu = (event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        setCatAnchorPosition({
            top: rect.bottom,
            left: rect.left + rect.width / 2,
        });
    };

    const closeCategoryMenu = () => setCatAnchorPosition(null);
    const openProfileMenu = (event) => setProfileAnchorEl(event.currentTarget);
    const closeProfileMenu = () => setProfileAnchorEl(null);
    const openCartMenu = (event) => setCartAnchorEl(event.currentTarget);
    const closeCartMenu = () => setCartAnchorEl(null);
    const openMoreMenu = (event) => setMoreAnchorEl(event.currentTarget);
    const closeMoreMenu = () => setMoreAnchorEl(null);
    const openSearchDialog = () => setOpenSearch(true);
    const closeSearchDialog = () => setOpenSearch(false);
    const openMobileDrawer = () => setMobileDrawerOpen(true);
    const closeMobileDrawer = () => setMobileDrawerOpen(false);
    const toggleMobileDrawer = (open) => (event) => {
        if (event?.type === "keydown" && (event.key === "Tab" || event.key === "Shift")) return;
        setMobileDrawerOpen(open);
    };
    const openBlackDrawer = () => setBlackDrawerOpen(true);
    const closeBlackDrawer = () => setBlackDrawerOpen(false);
    const toggleCategoryOpen = () => setIsCategoryOpen((current) => !current);
    const navigateToLogin = () => navigate(`/login`);
    const navigateToSignup = () => navigate(`/signup`);
    const navigateToCart = () => navigate(`/view-cart`);

    const renderMobileCategoryItems = (categoryList, parentPath = [], depth = 0) =>
        categoryList.map((category) => {
            const categoryPath = [...parentPath, category];
            const childCategories = getCategoryChildren(category);
            const categoryName = getCategoryNodeName(category) || "Unnamed category";

            return (
                <Box key={`${depth}-${getCategoryNodeId(category)}-${categoryName}`}>
                    <MenuItem
                        onClick={() => handleCategoryPathClick(categoryPath)}
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 1,
                            minHeight: 36,
                            py: 0.75,
                            pl: 1 + depth * 2,
                            pr: 1,
                        }}
                    >
                        {depth === 0 && category.icon && (
                            <Box
                                component="img"
                                src={resolveMediaUrl(category.icon, "category")}
                                alt=""
                                sx={{width: 20, height: 20, objectFit: "contain", flexShrink: 0}}
                            />
                        )}
                        <Typography
                            title={categoryName}
                            sx={{
                                textOverflow: "ellipsis",
                                overflow: "hidden",
                                whiteSpace: "nowrap",
                                flex: 1,
                                fontSize: depth === 0 ? 14 : 13,
                                fontWeight: depth === 0 ? 600 : 500,
                                color: depth === 0 ? "text.primary" : "text.secondary",
                            }}
                        >
                            {categoryName}
                        </Typography>
                    </MenuItem>
                    {childCategories.length > 0 && (
                        <List component="div" disablePadding>
                            {renderMobileCategoryItems(childCategories, categoryPath, depth + 1)}
                        </List>
                    )}
                </Box>
            );
        });

    const renderCategoryListItems = () => (
        <>
            {loading ? (
                <Box>
                    <Skeleton variant="rectangular" width="100%" height={40} sx={{mb: 1}}/>
                    <Skeleton variant="text" width="100%" height={20} sx={{mb: 1}}/>
                    <Skeleton variant="rectangular" width="100%" height={40} sx={{mb: 1}}/>
                    <Skeleton variant="text" width="100%" height={20} sx={{mb: 1}}/>
                </Box>
            ) : error ? (
                <Box sx={{px: 2, py: 1}}>
                    <Typography sx={{color: themeConfig.colors.error.main, fontSize: 13}}>
                        {error}
                    </Typography>
                </Box>
            ) : categories.length === 0 ? (
                <Box sx={{px: 2, py: 1}}>
                    <Typography sx={{color: "text.secondary", fontSize: 13}}>
                        Category not found
                    </Typography>
                </Box>
            ) : (
                <List component="div" disablePadding sx={{ml: 3, mb: 3}}>
                    {renderMobileCategoryItems(categories)}
                </List>
            )}
        </>
    );

    const renderNavButtons = () => (
        <Box sx={{display: "flex", alignItems: "flex-end", gap: {xs: 2, md: 3}, flexWrap: "wrap"}}>
            {visibleButtons.map((btn) => {
                const isActive = isNavItemActive(btn.to, location?.pathname, shopSlug);
                return (
                    <Button
                        key={btn.label}
                        component={Link}
                        to={btn.to}
                        variant="text"
                        sx={{
                            fontSize: "15px",
                            fontWeight: isActive ? 700 : 500,
                            whiteSpace: "nowrap",
                            minWidth: "auto",
                            display: "inline-flex",
                            justifyContent: "center",
                            textAlign: "center",
                            color: isActive ? (themeConfig.colors.primary.main || "primary.main") : "inherit",
                            borderBottom: isActive ? `2px solid ${themeConfig.colors.primary.main || "#1976d2"}` : "2px solid transparent",
                            borderRadius: 0,
                            "&:hover": {
                                backgroundColor: themeConfig.colors.action.hover,
                                color: themeConfig.colors.primary.main || "primary.main",
                            },
                        }}
                    >
                        {btn.label}
                    </Button>
                );
            })}

            {menuButtons.length > 0 && (
                <>
                    <Button
                        variant="text"
                        endIcon={<MoreVertical size={20}/>}
                        sx={{
                            fontSize: "15px",
                            fontWeight: 500,
                            minWidth: {xs: "auto", md: "80px"},
                            px: {xs: 1, md: 2},
                            whiteSpace: "nowrap",
                            flexShrink: 0,
                            display: {xs: "none", sm: "inline-flex"},
                            justifyContent: "center",
                            "&:hover": {backgroundColor: themeConfig.colors.action.hover},
                        }}
                        onClick={openMoreMenu}
                    >
                        More
                    </Button>
                    <Menu
                        anchorEl={moreAnchorEl}
                        open={Boolean(moreAnchorEl)}
                        onClose={closeMoreMenu}
                        anchorOrigin={{vertical: "bottom", horizontal: "left"}}
                        transformOrigin={{vertical: "top", horizontal: "left"}}
                        PaperProps={{
                            sx: {
                                "& .MuiMenuItem-root": {
                                    color: themeConfig.colors.primary.main || "primary.main",
                                    "&:hover": {backgroundColor: themeConfig.colors.action.hover},
                                },
                            },
                        }}
                    >
                        {menuButtons.map((btn) => {
                            const isActive = isNavItemActive(btn.to, location?.pathname, shopSlug);
                            return (
                                <MenuItem
                                    key={btn.label}
                                    component={Link}
                                    to={btn.to}
                                    onClick={closeMoreMenu}
                                    sx={{
                                        fontWeight: isActive ? 700 : 500,
                                        bgcolor: isActive ? themeConfig.colors.action.hover : "transparent",
                                    }}
                                >
                                    {btn.label}
                                </MenuItem>
                            );
                        })}
                    </Menu>
                </>
            )}
        </Box>
    );

    const renderAllCategoriesButton = () => (
        <>
            <Button
                variant="outlined"
                startIcon={<LucideMenu size={18}/>}
                size="small"
                onClick={openCategoryMenu}
                sx={{
                    borderColor: "grey.400",
                    backgroundColor: "grey.300",
                    color: "text.primary",
                    fontSize: {xs: "12px", md: "14px"},
                    fontWeight: 500,
                    whiteSpace: "nowrap",
                    minWidth: {xs: "auto", md: "140px"},
                    px: {xs: 1, md: 2},
                    width: "fit-content",
                    flexShrink: 0,
                    "&:hover": {borderColor: "grey.300", backgroundColor: "grey.600"},
                }}
            >
                All Categories
            </Button>
            <Menu
                open={openCatMenu}
                anchorReference="anchorPosition"
                anchorPosition={catAnchorPosition}
                onClose={closeCategoryMenu}
                transformOrigin={{vertical: "top", horizontal: "center"}}
                PaperProps={{
                    sx: {
                        "& .MuiMenuItem-root": {
                            color: "text.primary",
                            "&:hover": {backgroundColor: "grey.100"},
                        },
                    },
                }}
            >
                <Box sx={{p: 2, minWidth: 250}}>
                    <Categories onCategorySelect={closeCategoryMenu} showHeader={false} vendorId={vendorId}/>
                </Box>
            </Menu>
        </>
    );

    const renderBlackNavButton = (item) => {
        const itemTo = item?.to || item?.link || item?.url || "#";
        const isActive = isNavItemActive(itemTo, location?.pathname, shopSlug);
        return (
            <Typography
                key={item?.label || item?.name || item?.title || item?.to || String(item)}
                component={Link}
                to={itemTo}
                sx={{
                    cursor: "pointer",
                    textDecoration: "none",
                    color: isActive ? (themeConfig?.colors?.primary?.main || "#dfb76c") : "rgba(255,255,255,0.85)",
                    fontWeight: isActive ? 700 : 600,
                    fontSize: "0.85rem",
                    letterSpacing: "0.14em",
                    textTransform: "uppercase",
                    whiteSpace: "nowrap",
                    transition: "color 0.2s ease",
                    "&:hover": {color: themeConfig?.colors?.primary?.main || "#dfb76c"},
                }}
            >
                {item?.label || item?.name || item?.title || String(item)}
            </Typography>
        );
    };

    const controllerProps = {
        headerProps,
        navButtons,
        shopSlug,
        vendorId,
        vendorIdFromRedux,
        routeVendorId,
        location,
        navigate,
        theme,
        themeConfig,
        logoSrc,
        logoRadius,
        brandName,
        userAllDetails,
        badgeCount,
        storedVendorDetails,
        setStoredVendorDetails,
        vendorDetails,
        categories,
        messages,
        loading,
        error,
        unreadQuotationCount,
        isCategoryOpen,
        setIsCategoryOpen,
        toggleCategoryOpen,
        openSearch,
        setOpenSearch,
        openSearchDialog,
        closeSearchDialog,
        mobileDrawerOpen,
        setMobileDrawerOpen,
        openMobileDrawer,
        closeMobileDrawer,
        toggleMobileDrawer,
        profileAnchorEl,
        setProfileAnchorEl,
        openProfileMenu,
        closeProfileMenu,
        cartAnchorEl,
        setCartAnchorEl,
        openCartMenu,
        closeCartMenu,
        catAnchorPosition,
        setCatAnchorPosition,
        openCategoryMenu,
        closeCategoryMenu,
        moreAnchorEl,
        setMoreAnchorEl,
        openMoreMenu,
        closeMoreMenu,
        blackDrawerOpen,
        setBlackDrawerOpen,
        openBlackDrawer,
        closeBlackDrawer,
        openProfile,
        openCart,
        openCatMenu,
        fullImageUrl,
        displayVendorSearch,
        isMobile,
        isSmall,
        isMedium,
        isLarge,
        isExtraLarge,
        visibleCount,
        visibleButtons,
        menuButtons,
        isCategoriesRight,
        leftButtons: blackButtons.leftButtons,
        rightButtons: blackButtons.rightButtons,
        allButtons: blackButtons.allButtons,
        handleProductClick,
        handleLogout,
        navigateToLogin,
        navigateToSignup,
        navigateToCart,
        renderCategoryListItems,
        renderNavButtons,
        renderAllCategoriesButton,
        renderBlackNavButton,
    };

    if (!SelectedComponent || !headerProps) return null;

    return <SelectedComponent {...controllerProps}/>;
};

Header.propTypes = {
    headerProps: headerPropsType,
    templateId: PropTypes.number,
};

export default Header;
