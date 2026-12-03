/* eslint-disable react/prop-types */

import { useState, useRef, useEffect, useMemo } from "react";
import {
    alpha,
    AppBar,
    Avatar,
    Badge,
    Box,
    Button,
    Collapse,
    Container,
    Dialog,
    DialogContent,
    Divider,
    Drawer,
    Grid,
    IconButton,
    InputBase,
    List,
    ListItem,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Menu,
    MenuItem,
    Paper,
    Select,
    Toolbar,
    Typography,
} from "@mui/material";
import {
    Close,
    ExpandMore,
    Headphones,
    LocalShippingOutlined,
    Menu as MenuIcon,
    PersonOutline,
    Search,
    ShoppingCartOutlined,
} from "@mui/icons-material";
import { Link, useLocation } from "@/lib/router";
import { LogIn, LucideMenu, MoreVertical } from "lucide-react";
import { useDispatch } from "react-redux";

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

import { TemplateHeaderProps } from "../header.type.js";
import { useCart } from "../../../../utils/CartProvider.jsx";
import { setSearch } from "../../../../features/searchSlice.js";
import ProductsService from "../../../../service/product/ProductsService.js";
import ProfilePopUp from "../../../popup2/profilePopup.jsx";
import DynamicImage from "../../../DynamicImage.jsx";
import Categories from "../../../categories/Categories.jsx";
import {
    getCategoryNodeId,
    getCategoryNodeName,
} from "../../../../utils/categoryTree.js";
import { DEFAULT_LOGO_IMAGE, DEFAULT_PRODUCT_IMAGE, handleImageError } from "../../../../utils/mediaUtils.js";
import { useCurrentVendorId } from "@/utils/shopUtils.js";
import useFormatPrice from "@/hooks/useShopCurrency.js";

// =============================================================================
// Color Utilities & Contrast Calculation
// =============================================================================
const getContrastYIQ = (hexColor) => {
    if (!hexColor || typeof hexColor !== "string") return "#000000";
    let hex = hexColor.replace("#", "").trim();
    if (hex.length === 3) hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
    if (hex.length !== 6) return "#000000";
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) return "#000000";
    const yiq = (r * 299 + g * 587 + b * 114) / 1000;
    return yiq >= 135 ? "#0F172A" : "#FFFFFF";
};

// =============================================================================
// Helper: Flatten category tree for department dropdown
// =============================================================================
const flattenCategories = (categories) => {
    if (!Array.isArray(categories)) return [];
    const result = [];
    const traverse = (items) => {
        items.forEach((item) => {
            const id = getCategoryNodeId(item);
            const name = getCategoryNodeName(item);
            if (name && id) {
                result.push({ id, name });
            }
            if (Array.isArray(item.children) && item.children.length > 0) {
                traverse(item.children);
            }
        });
    };
    traverse(categories);
    return result;
};

// =============================================================================
// Classic Search Bar
// =============================================================================
const ClassicSearchBar = ({
    categories = [],
    shopSlug,
    navigate,
    onProductClick,
    primaryColor = "#FF7A00",
    secondaryColor = "#FFF7ED",
    textColor = "#1E293B",
    textMuted = "#64748B",
    borderColor = "#E2E8F0",
    primaryContrast = "#FFFFFF",
    isDarkBg = false,
    allCategoriesText = "All Departments",
}) => {
  const formatPrice = useFormatPrice();
    const dispatch = useDispatch();
    const dropdownRef = useRef(null);
    const vendorId = useCurrentVendorId();
    const [selectedCategory, setSelectedCategory] = useState("all");
    const [searchQuery, setSearchQuery] = useState("");
    const [searchResults, setSearchResults] = useState([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [, setLoading] = useState(false);

    const flatCategories = useMemo(
        () => flattenCategories(categories),
        [categories]
    );

    // Close suggestions on click outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setShowSuggestions(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // Debounced search suggestion fetch
    useEffect(() => {
        const trimmed = searchQuery.trim();
        if (!trimmed) {
            setSearchResults([]);
            return;
        }

        let isSubscribed = true;
        const timer = setTimeout(async () => {
            try {
                setLoading(true);
                const req = {
                    name: trimmed,
                    vendor_id: vendorId,
                    page: 1,
                    limit: 6,
                };
                if (selectedCategory && selectedCategory !== "all") {
                    req.category_id = selectedCategory;
                }
                const res = await ProductsService.getProductsList(req);
                if (isSubscribed && res?.data?.data) {
                    setSearchResults(res.data.data);
                }
            } catch {
                if (isSubscribed) setSearchResults([]);
            } finally {
                if (isSubscribed) setLoading(false);
            }
        }, 300);

        return () => {
            isSubscribed = false;
            clearTimeout(timer);
        };
    }, [searchQuery, selectedCategory]);

    const handleExecuteSearch = (catId = selectedCategory, query = searchQuery) => {
        const trimmedQuery = (query || "").trim();
        const finalCatId = catId && catId !== "all" ? catId : "all";
        const searchSlug = trimmedQuery ? trimmedQuery.replace(/\s+/g, "-") : "all";

        dispatch(
            setSearch({
                searchSlug: searchSlug,
                categoryId: finalCatId === "all" ? null : finalCatId,
            })
        );

        setShowSuggestions(false);
        if (onProductClick) onProductClick();

        if (trimmedQuery) {
            navigate(
                `/search-products/${finalCatId}/${trimmedQuery}?search=${encodeURIComponent(
                    trimmedQuery
                )}`
            );
        } else {
            navigate(`/search-products/${finalCatId}/${searchSlug}`);
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === "Enter") {
            e.preventDefault();
            handleExecuteSearch();
        }
    };

    const handleSelectSuggestion = (product) => {
        setShowSuggestions(false);
        if (onProductClick) onProductClick();
        navigate(
            `/products/${product?.slug || "product"}/${product?.id}`
        );
    };

    return (
        <Box ref={dropdownRef} sx={{ position: "relative", width: "100%", maxWidth: 680 }}>
            {/* Search Input Container */}
            <Box
                sx={{
                    display: "flex",
                    alignItems: "center",
                    width: "100%",
                    height: 44,
                    border: `2px solid ${primaryColor}`,
                    borderRadius: "8px",
                    bgcolor: isDarkBg ? alpha("#FFFFFF", 0.06) : "#FFFFFF",
                    overflow: "hidden",
                    boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
                    transition: "border-color 0.2s, box-shadow 0.2s",
                    "&:focus-within": {
                        boxShadow: `0 0 0 3px ${alpha(primaryColor, 0.2)}`,
                    },
                }}
            >

                {/* Search Text Input */}
                <InputBase
                    value={searchQuery}
                    onChange={(e) => {
                        setSearchQuery(e.target.value);
                        setShowSuggestions(true);
                    }}
                    onFocus={() => setShowSuggestions(true)}
                    onKeyDown={handleKeyDown}
                    placeholder="Search thousands of products, brands and essentials..."
                    sx={{
                        flex: 1,
                        height: "100%",
                        px: 2,
                        fontSize: "0.875rem",
                        color: textColor,
                        "& ::placeholder": {
                            color: textMuted,
                            opacity: 1,
                        },
                    }}
                    endAdornment={
                        searchQuery ? (
                            <IconButton
                                size="small"
                                onClick={() => setSearchQuery("")}
                                sx={{ mr: 0.5, p: 0.5 }}
                            >
                                <Close sx={{ fontSize: 16, color: textMuted }} />
                            </IconButton>
                        ) : null
                    }
                />

                {/* Search Action Button */}
                <Button
                    onClick={() => handleExecuteSearch()}
                    disableElevation
                    sx={{
                        height: "100%",
                        minWidth: 52,
                        width: 52,
                        bgcolor: primaryColor,
                        color: primaryContrast,
                        borderRadius: 0,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        p: 0,
                        transition: "background-color 0.15s ease",
                        "&:hover": {
                            bgcolor: primaryColor,
                            opacity: 0.9,
                        },
                    }}
                >
                    <Search sx={{ fontSize: 22 }} />
                </Button>
            </Box>

            {/* Suggestions Dropdown Popover */}
            {showSuggestions && searchQuery.trim() && searchResults.length > 0 && (
                <Paper
                    elevation={4}
                    sx={{
                        position: "absolute",
                        top: 50,
                        left: 0,
                        right: 0,
                        zIndex: 1300,
                        maxHeight: 360,
                        overflowY: "auto",
                        borderRadius: "8px",
                        border: `1px solid ${borderColor}`,
                        bgcolor: isDarkBg ? "#1E293B" : "#FFFFFF",
                        boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1)",
                    }}
                >
                    <List disablePadding>
                        {searchResults.map((product) => (
                            <ListItem
                                key={product.id}
                                button
                                onClick={() => handleSelectSuggestion(product)}
                                sx={{
                                    py: 1,
                                    px: 2,
                                    borderBottom: `1px solid ${borderColor}`,
                                    "&:hover": {
                                        bgcolor: secondaryColor
                                            ? alpha(secondaryColor, 0.3)
                                            : alpha(primaryColor, 0.08),
                                    },
                                }}
                            >
                                {product.thumbnail_image && (
                                    <Box
                                        component="img"
                                        src={product.thumbnail_image}
                                        alt={product.name}
                                        onError={handleImageError(DEFAULT_PRODUCT_IMAGE)}
                                        sx={{
                                            width: 36,
                                            height: 36,
                                            objectFit: "cover",
                                            borderRadius: "4px",
                                            mr: 1.5,
                                        }}
                                    />
                                )}
                                <ListItemText
                                    primary={
                                        <Typography sx={{ fontSize: "14px", fontWeight: 600, color: textColor }}>
                                            {product.name}
                                        </Typography>
                                    }
                                    secondary={
                                        product.unit_price ? (
                                            <Typography sx={{ fontSize: "12px", color: primaryColor, fontWeight: 700 }}>
                                                {formatPrice(product.unit_price)}
                                            </Typography>
                                        ) : null
                                    }
                                />
                            </ListItem>
                        ))}
                    </List>
                </Paper>
            )}
        </Box>
    );
};

// =============================================================================
// Mobile Header
// =============================================================================
const MobileHeader = ({
    headerProps,
    navButtons = [],
    shopSlug,
    logoSrc,
    logoRadius,
    themeConfig,
    brandName,
    userAllDetails,
    badgeCount,
    isCategoryOpen,
    toggleCategoryOpen,
    openSearch,
    closeSearchDialog,
    openSearchDialog,
    mobileDrawerOpen,
    toggleMobileDrawer,
    profileAnchorEl,
    openProfile,
    openProfileMenu,
    closeProfileMenu,
    fullImageUrl,
    handleLogout,
    navigateToLogin,
    navigateToSignup,
    navigateToCart,
    renderCategoryListItems,
    categories = [],
    navigate,
}) => {
    const location = useLocation();
    const palette = themeConfig?.palette || themeConfig?.selectedPalette;
    const primaryColor = palette?.primary || themeConfig?.colors?.primary?.main || "#FF7A00";
    const secondaryColor = palette?.secondary || themeConfig?.colors?.secondary?.main || "#FFF7ED";
    const backgroundColor = palette?.background || themeConfig?.colors?.background?.paper || "#FFFFFF";

    const isDarkBg = getContrastYIQ(backgroundColor) === "#FFFFFF";
    const textColor = isDarkBg ? "#F8FAFC" : "#1E293B";
    const textMuted = isDarkBg ? "rgba(248, 250, 252, 0.7)" : "#64748B";
    const borderColor = isDarkBg ? "rgba(255, 255, 255, 0.12)" : "#E2E8F0";
    const primaryContrast = getContrastYIQ(primaryColor);

    const topBar = headerProps?.props?.topBar || headerProps?.props || {};
    const settings = headerProps?.settings || {};
    const logoText = topBar?.logoText || brandName || "Shop Buddy";
    const showLogo = settings?.showLogo !== false;
    const showAllCategories = settings?.showAllCategories !== false;
    const allCategoriesText = settings?.allCategoriesText || topBar?.allCategoriesText || "All Categories";

    return (
        <Box sx={{ width: "100%", bgcolor: backgroundColor, borderBottom: `1px solid ${borderColor}`, position: "sticky", top: 0, zIndex: 1100 }}>
            <Box
                sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    py: 1,
                    px: 1.5,
                    gap: 1,
                }}
            >
                {/* Logo */}
                {showLogo && (
                    <Link to={`/`} style={{ display: "flex", alignItems: "center" }}>
                        <DynamicImage
                            src={logoSrc}
                            alt={logoText}
                            sx={{
                                maxHeight: 40,
                                maxWidth: 120,
                                height: "auto",
                                objectFit: "contain",
                                borderRadius: logoRadius || themeConfig?.logoRadius || undefined,
                            }}
                        />
                    </Link>
                )}

                {/* Mobile Search Button Trigger */}
                <Box
                    onClick={() => openSearchDialog()}
                    sx={{
                        flex: 1,
                        display: "flex",
                        alignItems: "center",
                        height: 38,
                        border: `2px solid ${primaryColor}`,
                        borderRadius: "8px",
                        px: 1.5,
                        bgcolor: isDarkBg ? alpha("#FFFFFF", 0.06) : "#FFFFFF",
                        cursor: "pointer",
                    }}
                >
                    <Search sx={{ color: primaryColor, fontSize: 20, mr: 1 }} />
                    <Typography sx={{ color: textMuted, fontSize: 13 }}>
                        Search products...
                    </Typography>
                </Box>

                {/* User Profile / Login */}
                <IconButton
                    onClick={userAllDetails?.id ? openProfileMenu : navigateToLogin}
                    sx={{ p: 0.5, color: primaryColor }}
                >
                    {userAllDetails?.image ? (
                        <Avatar src={fullImageUrl} sx={{ width: 28, height: 28 }} />
                    ) : (
                        <PersonOutline sx={{ color: primaryColor, fontSize: 26 }} />
                    )}
                </IconButton>

                {/* Profile Popup Menu */}
                <Menu
                    open={openProfile}
                    anchorEl={profileAnchorEl}
                    onClose={closeProfileMenu}
                    anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                    transformOrigin={{ vertical: "top", horizontal: "right" }}
                >
                    <ProfilePopUp onClose={closeProfileMenu} />
                </Menu>

                {/* Cart Pill Icon */}
                <Box
                    onClick={navigateToCart}
                    sx={{
                        display: "flex",
                        alignItems: "center",
                        bgcolor: secondaryColor
                            ? alpha(secondaryColor, 0.55)
                            : alpha(primaryColor, 0.08),
                        border: `1.5px solid ${alpha(primaryColor, 0.35)}`,
                        borderRadius: "10px",
                        px: 1,
                        py: 0.5,
                        cursor: "pointer",
                        position: "relative",
                    }}
                >
                    <ShoppingCartOutlined sx={{ color: primaryColor, fontSize: 22 }} />
                    <Box
                        sx={{
                            position: "absolute",
                            top: -4,
                            right: -4,
                            bgcolor: primaryColor,
                            color: primaryContrast,
                            fontSize: "10px",
                            fontWeight: 800,
                            borderRadius: "50%",
                            minWidth: 16,
                            height: 16,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                        }}
                    >
                        {badgeCount || 0}
                    </Box>
                </Box>

                {/* Hamburger Drawer Toggle */}
                <IconButton
                    onClick={toggleMobileDrawer(true)}
                    sx={{ color: textColor, p: 0.5 }}
                >
                    <MenuIcon />
                </IconButton>
            </Box>

            {/* Fullscreen Search Dialog */}
            <Dialog
                fullScreen
                open={openSearch}
                onClose={() => closeSearchDialog()}
                sx={{ "& .MuiDialog-paper": { bgcolor: backgroundColor, p: 2 } }}
            >
                <DialogContent sx={{ p: 1 }}>
                    <Box sx={{ display: "flex", justifyContent: "flex-end", mb: 2 }}>
                        <IconButton onClick={() => closeSearchDialog()}>
                            <Close sx={{ color: textColor }} />
                        </IconButton>
                    </Box>
                    <ClassicSearchBar
                        categories={categories}
                        shopSlug={shopSlug}
                        navigate={navigate}
                        onProductClick={() => closeSearchDialog()}
                        primaryColor={primaryColor}
                        secondaryColor={secondaryColor}
                        textColor={textColor}
                        textMuted={textMuted}
                        borderColor={borderColor}
                        primaryContrast={primaryContrast}
                        isDarkBg={isDarkBg}
                        allCategoriesText={allCategoriesText}
                    />
                </DialogContent>
            </Dialog>

            {/* Mobile Drawer */}
            <Drawer
                anchor="left"
                open={mobileDrawerOpen}
                onClose={toggleMobileDrawer(false)}
                PaperProps={{
                    sx: {
                        backgroundColor,
                        color: textColor,
                    },
                }}
            >
                <Box sx={{ width: 280, p: 2, display: "flex", flexDirection: "column", height: "100%" }}>
                    {/* User Greeting */}
                    <Box sx={{ pb: 2, borderBottom: `1px solid ${borderColor}` }}>
                        <Typography variant="h6" sx={{ fontWeight: 800, color: primaryColor, mb: 1.5 }}>
                            {logoText}
                        </Typography>
                        {userAllDetails?.id ? (
                            <>
                                <Typography sx={{ fontSize: 13, color: textMuted }}>Welcome back,</Typography>
                                <Typography sx={{ fontSize: 16, fontWeight: 700, color: textColor }}>
                                    {userAllDetails?.f_name || userAllDetails?.name || "Customer"}
                                </Typography>
                            </>
                        ) : (
                            <Box sx={{ display: "flex", gap: 1 }}>
                                <Typography
                                    onClick={() => {
                                        toggleMobileDrawer(false)();
                                        navigateToLogin();
                                    }}
                                    sx={{ fontWeight: 700, color: primaryColor, cursor: "pointer" }}
                                >
                                    Sign In
                                </Typography>
                                <Typography sx={{ color: textMuted }}>/</Typography>
                                <Typography
                                    onClick={() => {
                                        toggleMobileDrawer(false)();
                                        navigateToSignup();
                                    }}
                                    sx={{ fontWeight: 700, color: textColor, cursor: "pointer" }}
                                >
                                    Register
                                </Typography>
                            </Box>
                        )}
                    </Box>

                    {/* Navigation Items */}
                    <List sx={{ my: 1 }}>
                        {navButtons.map((btn) => {
                            const isActive = isNavItemActive(btn.to, location?.pathname, shopSlug);
                            return (
                                <ListItem key={`${btn.label}-${btn.to}`} disablePadding sx={{ mb: 0.5 }}>
                                    <ListItemButton
                                        component={Link}
                                        to={btn.to}
                                        onClick={toggleMobileDrawer(false)}
                                        sx={{
                                            borderRadius: "6px",
                                            bgcolor: isActive ? alpha(primaryColor, 0.12) : "transparent",
                                            color: isActive ? primaryColor : "inherit",
                                            borderLeft: isActive ? `3px solid ${primaryColor}` : "3px solid transparent",
                                            "&:hover": {
                                                bgcolor: alpha(primaryColor, 0.08),
                                                color: primaryColor,
                                            },
                                        }}
                                    >
                                        <ListItemText
                                            primary={btn.label}
                                            primaryTypographyProps={{
                                                sx: { fontWeight: isActive ? 700 : 600, fontSize: "0.9rem" },
                                            }}
                                        />
                                    </ListItemButton>
                                </ListItem>
                            );
                        })}

                        <Divider sx={{ my: 1.5, borderColor }} />

                        {/* Categories Collapse */}
                        {showAllCategories && (
                            <>
                                <ListItemButton
                                    onClick={toggleCategoryOpen}
                                    sx={{
                                        borderRadius: "6px",
                                        mb: 0.5,
                                        "&:hover": { bgcolor: alpha(primaryColor, 0.08) },
                                    }}
                                >
                                    <ListItemText
                                        primary={allCategoriesText}
                                        primaryTypographyProps={{ sx: { fontWeight: 700, fontSize: "0.9rem" } }}
                                    />
                                    {isCategoryOpen ? "▲" : "▼"}
                                </ListItemButton>
                                <Collapse in={isCategoryOpen} timeout="auto" unmountOnExit>
                                    {renderCategoryListItems && renderCategoryListItems()}
                                </Collapse>
                            </>
                        )}
                    </List>

                    <Box sx={{ flexGrow: 1 }} />

                    {/* Logout Button */}
                    {userAllDetails?.id && (
                        <ListItemButton
                            onClick={handleLogout}
                            sx={{
                                borderRadius: "8px",
                                bgcolor: "#FEF2F2",
                                color: "#DC2626",
                                "&:hover": { bgcolor: "#FEE2E2" },
                            }}
                        >
                            <ListItemIcon sx={{ minWidth: 32 }}>
                                <LogIn size={18} color="#DC2626" />
                            </ListItemIcon>
                            <ListItemText
                                primary="Sign Out"
                                primaryTypographyProps={{ sx: { fontWeight: 600 } }}
                            />
                        </ListItemButton>
                    )}
                </Box>
            </Drawer>
        </Box>
    );
};

// =============================================================================
// Desktop Header (Exact UI from Admin Preview & Design Pattern)
// =============================================================================
const DesktopHeader = ({
    headerProps,
    navButtons = [],
    visibleButtons = [],
    menuButtons = [],
    shopSlug,
    logoSrc,
    logoRadius,
    themeConfig,
    brandName,
    userAllDetails,
    badgeCount,
    profileAnchorEl,
    openProfile,
    openProfileMenu,
    closeProfileMenu,
    fullImageUrl,
    navigateToLogin,
    navigateToCart,
    categories = [],
    navigate,
    openCategoryMenu,
    closeCategoryMenu,
    openCatMenu,
    catAnchorPosition,
    moreAnchorEl,
    openMoreMenu,
    closeMoreMenu,
}) => {
  const formatPrice = useFormatPrice();
    const location = useLocation();
    const { subtotal } = useCart() || {};


    // Theme Color Tokens derived from palette API / theme configuration
    const palette = themeConfig?.palette || themeConfig?.selectedPalette;
    const primaryColor = palette?.primary || themeConfig?.colors?.primary?.main || "#FF7A00";
    const secondaryColor = palette?.secondary || themeConfig?.colors?.secondary?.main || "#FFF7ED";
    const accentColor = palette?.accent || themeConfig?.colors?.text?.primary || "#0F172A";
    const backgroundColor = palette?.background || themeConfig?.colors?.background?.paper || "#FFFFFF";

    const isDarkBg = getContrastYIQ(backgroundColor) === "#FFFFFF";
    const textColor = isDarkBg ? "#F8FAFC" : "#1E293B";
    const textMuted = isDarkBg ? "rgba(248, 250, 252, 0.7)" : "#64748B";
    const textMutedLight = isDarkBg ? "rgba(248, 250, 252, 0.5)" : "#94A3B8";
    const borderColor = isDarkBg ? "rgba(255, 255, 255, 0.12)" : "#E2E8F0";
    const stripBg = secondaryColor
        ? alpha(secondaryColor, 0.35)
        : isDarkBg
            ? alpha("#FFFFFF", 0.04)
            : "#F8FAFC";
    const subNavContrast = getContrastYIQ(accentColor);
    const primaryContrast = getContrastYIQ(primaryColor);

    // Props & Settings from template-page/view path: "home" header section
    const topBar = headerProps?.props?.topBar || headerProps?.props || {};
    const settings = headerProps?.settings || {};

    const showTopBar = settings?.showTopBar !== false;
    const showNavigation = settings?.showNavigation !== false;
    const showAllCategories = settings?.showAllCategories !== false;
    const showLogo = settings?.showLogo !== false;
    const isSticky = true;
    const allCategoriesText = settings?.allCategoriesText || topBar?.allCategoriesText || "All Categories";
    const isCategoriesRight = settings?.categoryPosition === "right" || settings?.navLayout === "categories-right";

    const logoText = topBar?.logoText || brandName || "Shop Buddy";
    const loginText = topBar?.loginText || "Sign In";
    const cartText = topBar?.cartText || "Cart";
    const supportPhone = topBar?.supportPhone || "+1 (800) 555-0199";
    const shippingNotice = topBar?.shippingNotice || `Free Express Delivery on orders over ${formatPrice(50)}`;
    const trackOrderText = topBar?.trackOrderText || "Track Order";
    const helpSupportText = topBar?.helpSupportText || "Help & Support";

    // Navigation links
    const navItems = visibleButtons.length > 0 ? visibleButtons : navButtons;

    return (
        <AppBar
            position="sticky"
            elevation={0}
            sx={{
                backgroundColor,
                color: textColor,
                borderBottom: `1px solid ${borderColor}`,
                transition: "all 0.25s ease",
                top: 0,
                zIndex: 1100,
            }}
        >

            {/* 2. Main Header Toolbar: Logo + Classic Search + Sign In + Cart Pill */}
            {showTopBar && (
                <Container maxWidth="xl" sx={{ px: { xs: 2, sm: 3 } }}>
                    <Toolbar
                        disableGutters
                        sx={{
                            minHeight: { xs: 68, md: 76 },
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: { xs: 1.5, md: 3 },
                        }}
                    >
                        {/* Brand Logo & Name */}
                        {showLogo && (
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, minWidth: { md: 190 } }}>
                                <Link to={`/`} style={{ display: "flex", alignItems: "center", gap: 12, textDecoration: "none" }}>
                                    <DynamicImage
                                        src={logoSrc || DEFAULT_LOGO_IMAGE}
                                        fallbackSrc={DEFAULT_LOGO_IMAGE}
                                        alt={logoText}
                                        sx={{
                                            maxHeight: 100,
                                            maxWidth: 100,
                                            height: "auto",
                                            objectFit: "contain",
                                            borderRadius: logoRadius || themeConfig?.logoRadius || undefined,
                                        }}
                                    />
                                    {(!logoSrc || logoSrc.includes("Logo2.png") || logoSrc.includes("Logo.png") || logoSrc.includes("bizzbuddyLogo.png")) && logoText && (
                                        <Typography
                                            variant="h6"
                                            sx={{
                                                fontWeight: 900,
                                                letterSpacing: "-0.02em",
                                                color: textColor,
                                                fontSize: { xs: "1.15rem", md: "1.35rem" },
                                                display: { xs: "none", sm: "block" },
                                            }}
                                        >
                                            {logoText}
                                        </Typography>
                                    )}
                                </Link>
                            </Box>
                        )}

                        {/* Classic Integrated Mega Search Bar */}
                        <Box sx={{ flex: 1, display: "flex", justifyContent: "center", px: { md: 1, lg: 3 } }}>
                            <ClassicSearchBar
                                categories={categories}
                                shopSlug={shopSlug}
                                navigate={navigate}
                                primaryColor={primaryColor}
                                secondaryColor={secondaryColor}
                                textColor={textColor}
                                textMuted={textMuted}
                                borderColor={borderColor}
                                primaryContrast={primaryContrast}
                                isDarkBg={isDarkBg}
                                allCategoriesText={allCategoriesText}
                            />
                        </Box>

                        {/* Right: Cart Pill & Account */}
                        <Box sx={{ display: "flex", alignItems: "center", gap: { xs: 1.5, md: 2.5, lg: 3 } }}>
                            {/* Shopping Cart Pill */}
                            <Box
                                onClick={navigateToCart}
                                sx={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 1.2,
                                    px: 1.8,
                                    py: 0.9,
                                    borderRadius: "10px",
                                    bgcolor: secondaryColor
                                        ? alpha(secondaryColor, 0.55)
                                        : alpha(primaryColor, 0.08),
                                    border: `1.5px solid ${alpha(primaryColor, 0.35)}`,
                                    cursor: "pointer",
                                    transition: "all 0.2s ease",
                                    "&:hover": {
                                        bgcolor: secondaryColor
                                            ? alpha(secondaryColor, 0.85)
                                            : alpha(primaryColor, 0.16),
                                        borderColor: primaryColor,
                                    },
                                }}
                            >
                                <Badge
                                    badgeContent={badgeCount || 0}
                                    color="warning"
                                    sx={{
                                        "& .MuiBadge-badge": {
                                            bgcolor: primaryColor,
                                            color: primaryContrast,
                                            fontWeight: 800,
                                        },
                                    }}
                                >
                                    <ShoppingCartOutlined sx={{ color: primaryColor, fontSize: 24 }} />
                                </Badge>
                                <Box sx={{ display: { xs: "none", sm: "block" }, textAlign: "left" }}>
                                    <Typography variant="body2" sx={{ fontWeight: 800, color: textColor, lineHeight: 1.2 }}>
                                        {formatPrice(subtotal)}
                                    </Typography>
                                </Box>
                            </Box>

                            {/* Account Dropdown / Sign In */}
                            <Box
                                onClick={userAllDetails?.id ? openProfileMenu : navigateToLogin}
                                sx={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "center",
                                    gap: 1,
                                    cursor: "pointer",
                                    // p: 0.5,
                                    px: 1.8,
                                    py: 0.9,
                                    borderRadius: "8px",
                                    border: `1.5px solid ${alpha(primaryColor, 0.35)}`,
                                    transition: "background-color 0.2s ease",
                                    "&:hover": {
                                        bgcolor: secondaryColor
                                            ? alpha(secondaryColor, 0.28)
                                            : alpha(primaryColor, 0.08),
                                    },
                                }}
                            >
                                {userAllDetails?.image ? (
                                    <Avatar
                                        src={fullImageUrl}
                                        alt={userAllDetails?.f_name || "Profile"}
                                        sx={{ width: 32, height: 32 }}
                                    />
                                ) : (
                                    <PersonOutline sx={{ color: primaryColor, fontSize: 26 }} />
                                )}
                                <Box sx={{ display: { xs: "none", lg: "block" } }}>
                                    {userAllDetails?.id &&
                                        <Typography variant="caption" sx={{ color: textMutedLight, display: "block", lineHeight: 1 }}>
                                            {`Hello, ${userAllDetails?.f_name || userAllDetails?.name || "Customer"}`}
                                        </Typography>
                                    }
                                    <Typography
                                        variant="body2"
                                        sx={{
                                            fontWeight: 750,
                                            color: textColor,
                                            lineHeight: 1.2,
                                            transition: "color 0.2s ease",
                                            "&:hover": { color: primaryColor },
                                        }}
                                    >
                                        {userAllDetails?.id
                                            ? (userAllDetails?.f_name || "My Account")
                                            : loginText}
                                    </Typography>
                                </Box>
                            </Box>

                            {/* Profile Menu Popup */}
                            <Menu
                                anchorEl={profileAnchorEl}
                                open={openProfile}
                                onClose={closeProfileMenu}
                                anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                                transformOrigin={{ vertical: "top", horizontal: "right" }}
                                PaperProps={{
                                    sx: {
                                        mt: 1,
                                        minWidth: 220,
                                        boxShadow: "0 10px 25px -5px rgba(0,0,0,0.15)",
                                        borderRadius: "12px",
                                    },
                                }}
                            >
                                <ProfilePopUp onClose={closeProfileMenu} />
                            </Menu>
                        </Box>
                    </Toolbar>
                </Container>
            )}

            {/* 3. Classic Sub-Navigation Bar */}
            {showNavigation && (
                <Box
                    sx={{
                        bgcolor: "#0F172A",
                        color: subNavContrast,
                        borderTop: `1px solid ${alpha(subNavContrast, 0.1)}`,
                        py: 0.5,
                        px: { xs: 2, sm: 3 },
                    }}
                >
                    <Container maxWidth="xl" disableGutters>
                        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1, overflowX: "auto" }}>
                                {/* Nav Items */}
                                {navItems.map((btn) => {
                                    const isActive = isNavItemActive(btn.to, location?.pathname, shopSlug);
                                    return (
                                        <Button
                                            key={`${btn.label}-${btn.to}`}
                                            component={Link}
                                            to={btn.to}
                                            size="small"
                                            sx={{
                                                color: isActive ? primaryColor : alpha(subNavContrast, 0.88),
                                                bgcolor: isActive ? alpha(primaryColor, 0.16) : "transparent",
                                                borderBottom: isActive ? `2px solid ${primaryColor}` : "2px solid transparent",
                                                fontSize: "0.9rem",
                                                fontWeight: isActive ? 700 : 600,
                                                textTransform: "none",
                                                px: 1.8,
                                                py: 0.8,
                                                whiteSpace: "nowrap",
                                                borderRadius: "6px",
                                                transition: "all 0.2s ease",
                                                "&:hover": {
                                                    color: primaryColor,
                                                    bgcolor: alpha(primaryColor, 0.15),
                                                },
                                            }}
                                        >
                                            {btn.label}
                                        </Button>
                                    );
                                })}
                                {/* More Menu Dropdown if there are overflow buttons */}
                                {menuButtons && menuButtons.length > 0 && (
                                    <>
                                        <Button
                                            size="small"
                                            onClick={openMoreMenu}
                                            endIcon={<MoreVertical size={16} />}
                                            sx={{
                                                color: alpha(subNavContrast, 0.88),
                                                fontSize: "0.82rem",
                                                fontWeight: 600,
                                                textTransform: "none",
                                                px: 1.5,
                                                py: 0.8,
                                                whiteSpace: "nowrap",
                                                borderRadius: "6px",
                                                "&:hover": {
                                                    color: primaryColor,
                                                    bgcolor: alpha(primaryColor, 0.15),
                                                },
                                            }}
                                        >
                                            More
                                        </Button>
                                        <Menu
                                            anchorEl={moreAnchorEl}
                                            open={Boolean(moreAnchorEl)}
                                            onClose={closeMoreMenu}
                                            anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
                                            transformOrigin={{ vertical: "top", horizontal: "left" }}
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
                                                            color: isActive ? primaryColor : "inherit",
                                                            bgcolor: isActive ? alpha(primaryColor, 0.08) : "transparent",
                                                            fontWeight: isActive ? 700 : 500,
                                                            "&:hover": {
                                                                bgcolor: alpha(primaryColor, 0.12),
                                                                color: primaryColor,
                                                            },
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
                        </Box>
                    </Container>
                </Box>
            )}
        </AppBar>
    );
};

// =============================================================================
// HeaderClassic Orchestrator (Default Export)
// =============================================================================
const HeaderClassic = ({ isMobile, ...templateProps }) => {
    return isMobile ? (
        <MobileHeader {...templateProps} />
    ) : (
        <DesktopHeader {...templateProps} />
    );
};

HeaderClassic.propTypes = TemplateHeaderProps;

export default HeaderClassic;
