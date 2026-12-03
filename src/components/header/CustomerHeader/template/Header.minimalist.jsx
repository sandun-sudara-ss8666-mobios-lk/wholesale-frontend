/* eslint-disable react/prop-types */
import { useEffect, useState } from "react";
import {
    alpha,
    AppBar,
    Avatar,
    Badge,
    Box,
    Button,
    Container,
    Drawer,
    IconButton,
    List,
    ListItem,
    ListItemButton,
    ListItemText,
    Menu,
    MenuItem,
    Toolbar,
    Typography,
    Dialog,
    DialogContent,
} from "@mui/material";
import {
    KeyboardArrowDown,
    Menu as MenuIcon,
    PersonOutline,
    Search,
    ShoppingBagOutlined,
    Close,
} from "@mui/icons-material";
import { Link, useLocation } from "@/lib/router";
import Searchbar from "../../../search-bar/Searchbar.jsx";
import VendorSearchbar from "../../../search-bar/VendorSearchbar.jsx";
import { DEFAULT_LOGO_IMAGE, handleImageError } from "../../../../utils/mediaUtils.js";

const isNavItemActive = (targetTo, currentPath, shopSlug) => {
    if (!targetTo || !currentPath) return false;
    const cleanCurrent = currentPath.split("?")[0].replace(/\/+$/, "") || "/";
    const cleanTarget = targetTo.split("?")[0].replace(/\/+$/, "") || "/";

    if (cleanCurrent === cleanTarget) return true;
    if (cleanTarget === "/" || cleanTarget === `/${shopSlug}`) {
        return cleanCurrent === "/" || cleanCurrent === `/${shopSlug}`;
    }
    return cleanCurrent.startsWith(cleanTarget);
};

const HeaderMinimalist = ({
    headerProps,
    shopSlug,
    themeConfig,
    logoSrc,
    logoRadius,
    brandName,
    allButtons = [],
    leftButtons = [],
    rightButtons = [],
    badgeCount = 0,
    userAllDetails,
    navigateToLogin,
    navigateToCart,
    openSearch,
    openSearchDialog,
    closeSearchDialog,
    displayVendorSearch,
    handleLogout,
}) => {
    const { pathname } = useLocation();
    const isHomePage = pathname === "/" || pathname === `/${shopSlug}`;
    const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
    const [moreAnchorEl, setMoreAnchorEl] = useState(null);
    const [profileAnchorEl, setProfileAnchorEl] = useState(null);
    const [isScrolled, setIsScrolled] = useState(false);

    useEffect(() => {
        const checkScroll = () => {
            const scrollPos =
                window.scrollY ||
                window.pageYOffset ||
                document.documentElement.scrollTop ||
                document.body.scrollTop ||
                0;
            setIsScrolled(scrollPos > 30);
        };

        checkScroll();

        window.addEventListener("scroll", checkScroll, { passive: true, capture: true });
        document.addEventListener("scroll", checkScroll, { passive: true, capture: true });

        return () => {
            window.removeEventListener("scroll", checkScroll, { capture: true });
            document.removeEventListener("scroll", checkScroll, { capture: true });
        };
    }, []);

    const shouldBeDark = isScrolled || !isHomePage;

    const palette = themeConfig?.palette || themeConfig?.selectedPalette;
    const primaryColor = palette?.primary || themeConfig?.colors?.primary?.main || "#C48464";

    const topBarProps = headerProps?.props?.topBar || {};
    const headerSettings = headerProps?.settings || {};

    const resolvedLogoSrc = typeof logoSrc === "object" && logoSrc?.src ? logoSrc.src : logoSrc;
    const logoText = topBarProps.logoText || brandName || "LUMIÈRE";
    const loginText = topBarProps.loginText || "Sign In";
    const cartText = topBarProps.cartText || "Cart";
    const moreMenuLabel = headerSettings.moreMenuLabel || topBarProps.moreMenuLabel || "More";
    const maxVisibleNavItems =
        typeof headerSettings.maxVisibleNavItems === "number"
            ? headerSettings.maxVisibleNavItems
            : typeof topBarProps.maxVisibleNavItems === "number"
                ? topBarProps.maxVisibleNavItems
                : 3;

    // Navigation buttons
    const navItemsList = allButtons.length > 0 ? allButtons : [...leftButtons, ...rightButtons];
    const visibleNavItems = navItemsList.slice(0, maxVisibleNavItems);
    const overflowNavItems = navItemsList.slice(maxVisibleNavItems);

    const handleOpenMoreMenu = (event) => {
        setMoreAnchorEl(event.currentTarget);
    };

    const handleCloseMoreMenu = () => {
        setMoreAnchorEl(null);
    };

    const handleOpenProfileMenu = (event) => {
        if (userAllDetails?.name || userAllDetails?.email) {
            setProfileAnchorEl(event.currentTarget);
        } else if (navigateToLogin) {
            navigateToLogin();
        }
    };

    const handleCloseProfileMenu = () => {
        setProfileAnchorEl(null);
    };

    return (
        <AppBar
            position="relative"
            elevation={0}
            sx={{
                backgroundColor: shouldBeDark ? "rgba(20, 16, 14, 0.96)" : "transparent",
                backgroundImage: shouldBeDark
                    ? "none"
                    : "linear-gradient(180deg, rgba(16, 12, 10, 0.58) 0%, rgba(16, 12, 10, 0.22) 65%, transparent 100%)",
                backdropFilter: shouldBeDark ? "blur(16px)" : "none",
                WebkitBackdropFilter: shouldBeDark ? "blur(16px)" : "none",
                borderBottom: shouldBeDark ? "1px solid rgba(255, 255, 255, 0.08)" : "none",
                color: "#FFFFFF",
                boxShadow: shouldBeDark ? "0 4px 24px rgba(0, 0, 0, 0.28)" : "none",
                transition:
                    "background-color 0.4s cubic-bezier(0.4, 0, 0.2, 1), backdrop-filter 0.4s ease, -webkit-backdrop-filter 0.4s ease, box-shadow 0.4s ease, border-bottom 0.4s ease, background-image 0.4s ease",
            }}
        >
            <Container maxWidth="xl" sx={{ px: { xs: 2, sm: 3, md: 5 } }}>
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
                    {/* 1. Left Section: Logo & Mobile Hamburger */}
                    <Box
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 1.5,
                            minWidth: { md: 190 },
                        }}
                    >
                        {/* Mobile Menu Icon */}
                        <IconButton
                            sx={{
                                display: { xs: "flex", md: "none" },
                                color: "#FFFFFF",
                                p: 0.8,
                                bgcolor: "rgba(255, 255, 255, 0.08)",
                                "&:hover": { bgcolor: "rgba(255, 255, 255, 0.18)" },
                            }}
                            onClick={() => setMobileDrawerOpen(true)}
                        >
                            <MenuIcon />
                        </IconButton>

                        <Link
                            to={`/`}
                            style={{
                                textDecoration: "none",
                                display: "flex",
                                alignItems: "center",
                                gap: "10px",
                            }}
                        >
                            {typeof resolvedLogoSrc === "string" && Boolean(resolvedLogoSrc) && !resolvedLogoSrc.includes("Logo.png") ? (
                                <Box
                                    sx={{
                                        bgcolor: "#FFFFFF",
                                        borderRadius: logoRadius || themeConfig?.logoRadius || undefined,
                                        p: "4px 8px",
                                        display: "inline-flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.16)",
                                    }}
                                >
                                    <Box
                                        component="img"
                                        src={resolvedLogoSrc}
                                        alt={logoText}
                                        onError={handleImageError(DEFAULT_LOGO_IMAGE)}
                                        sx={{
                                            maxHeight: 38,
                                            maxWidth: 140,
                                            height: "auto",
                                            objectFit: "contain",
                                            borderRadius: logoRadius || themeConfig?.logoRadius || undefined,
                                        }}
                                    />
                                </Box>
                            ) : (
                                <Box sx={{ display: "flex", alignItems: "center", gap: 1.2 }}>
                                    {/* Minimalist 6-dot icon */}
                                    <Box
                                        sx={{
                                            display: "grid",
                                            gridTemplateColumns: "repeat(2, 4px)",
                                            gridGap: "3px",
                                            alignItems: "center",
                                        }}
                                    >
                                        <Box sx={{ width: 4, height: 4, borderRadius: "50%", bgcolor: primaryColor }} />
                                        <Box sx={{ width: 4, height: 4, borderRadius: "50%", bgcolor: primaryColor }} />
                                        <Box sx={{ width: 4, height: 4, borderRadius: "50%", bgcolor: primaryColor }} />
                                        <Box sx={{ width: 4, height: 4, borderRadius: "50%", bgcolor: primaryColor }} />
                                        <Box sx={{ width: 4, height: 4, borderRadius: "50%", bgcolor: primaryColor }} />
                                        <Box sx={{ width: 4, height: 4, borderRadius: "50%", bgcolor: primaryColor }} />
                                    </Box>
                                    <Typography
                                        variant="h6"
                                        sx={{
                                            fontFamily: "'Cinzel', 'Playfair Display', serif, sans-serif",
                                            fontWeight: 700,
                                            letterSpacing: "0.15em",
                                            fontSize: { xs: "1.1rem", md: "1.35rem" },
                                            color: "#FFFFFF",
                                            textTransform: "uppercase",
                                            textShadow: "0 2px 10px rgba(0, 0, 0, 0.35)",
                                        }}
                                    >
                                        {logoText}
                                    </Typography>
                                </Box>
                            )}
                        </Link>
                    </Box>

                    {/* 2. Center Section: Minimalist Navigation Links + Dropdown */}
                    <Box
                        sx={{
                            display: { xs: "none", md: "flex" },
                            alignItems: "center",
                            justifyContent: "center",
                            flex: 1,
                            gap: { md: 2, lg: 3.5 },
                        }}
                    >
                        {visibleNavItems.map((item, idx) => {
                            const isSelected = isNavItemActive(item.to, pathname, shopSlug);
                            return (
                                <Link
                                    key={item.label || idx}
                                    to={item.to}
                                    style={{ textDecoration: "none" }}
                                >
                                    <Button
                                        sx={{
                                            color: isSelected ? primaryColor : "rgba(255, 255, 255, 0.92)",
                                            fontWeight: isSelected ? 600 : 400,
                                            fontSize: "0.86rem",
                                            letterSpacing: "0.08em",
                                            textTransform: "uppercase",
                                            px: 1.5,
                                            py: 0.8,
                                            borderRadius: "20px",
                                            position: "relative",
                                            transition: "all 0.25s ease",
                                            "&::after": {
                                                content: '""',
                                                position: "absolute",
                                                bottom: 4,
                                                left: "50%",
                                                transform: isSelected
                                                    ? "translateX(-50%) scaleX(1)"
                                                    : "translateX(-50%) scaleX(0)",
                                                width: "18px",
                                                height: "2px",
                                                bgcolor: primaryColor,
                                                transition: "transform 0.25s ease",
                                            },
                                            "&:hover": {
                                                color: "#FFFFFF",
                                                bgcolor: "rgba(255, 255, 255, 0.08)",
                                                "&::after": {
                                                    transform: "translateX(-50%) scaleX(1)",
                                                },
                                            },
                                        }}
                                    >
                                        {item.label}
                                    </Button>
                                </Link>
                            );
                        })}

                        {/* Dropdown for remaining nav items (Minimalist Strategy) */}
                        {overflowNavItems.length > 0 && (
                            <>
                                <Button
                                    onClick={handleOpenMoreMenu}
                                    endIcon={
                                        <KeyboardArrowDown
                                            sx={{
                                                fontSize: 16,
                                                transform: moreAnchorEl ? "rotate(180deg)" : "rotate(0deg)",
                                                transition: "transform 0.2s ease",
                                            }}
                                        />
                                    }
                                    sx={{
                                        color: "rgba(255, 255, 255, 0.92)",
                                        fontWeight: 500,
                                        fontSize: "0.84rem",
                                        letterSpacing: "0.08em",
                                        textTransform: "uppercase",
                                        px: 1.6,
                                        py: 0.6,
                                        borderRadius: "20px",
                                        border: "1px solid rgba(255, 255, 255, 0.22)",
                                        bgcolor: moreAnchorEl ? "rgba(255, 255, 255, 0.16)" : "transparent",
                                        transition: "all 0.2s ease",
                                        "&:hover": {
                                            color: "#FFFFFF",
                                            bgcolor: "rgba(255, 255, 255, 0.12)",
                                            borderColor: "rgba(255, 255, 255, 0.45)",
                                        },
                                    }}
                                >
                                    {moreMenuLabel}
                                </Button>

                                <Menu
                                    anchorEl={moreAnchorEl}
                                    open={Boolean(moreAnchorEl)}
                                    onClose={handleCloseMoreMenu}
                                    transformOrigin={{ horizontal: "center", vertical: "top" }}
                                    anchorOrigin={{ horizontal: "center", vertical: "bottom" }}
                                    PaperProps={{
                                        elevation: 6,
                                        sx: {
                                            mt: 1.5,
                                            minWidth: 190,
                                            borderRadius: "14px",
                                            bgcolor: "rgba(24, 18, 15, 0.96)",
                                            backdropFilter: "blur(20px)",
                                            border: "1px solid rgba(255, 255, 255, 0.16)",
                                            boxShadow: "0 12px 36px rgba(0, 0, 0, 0.5)",
                                            p: 0.8,
                                            color: "#FFFFFF",
                                        },
                                    }}
                                >
                                    {overflowNavItems.map((item, idx) => {
                                        const isSelected = isNavItemActive(item.to, pathname, shopSlug);
                                        return (
                                            <MenuItem
                                                key={item.label || idx}
                                                component={Link}
                                                to={item.to}
                                                onClick={handleCloseMoreMenu}
                                                sx={{
                                                    borderRadius: "10px",
                                                    py: 1.1,
                                                    px: 2,
                                                    fontSize: "0.84rem",
                                                    fontWeight: isSelected ? 600 : 500,
                                                    letterSpacing: "0.06em",
                                                    textTransform: "uppercase",
                                                    color: isSelected ? primaryColor : "rgba(255, 255, 255, 0.88)",
                                                    bgcolor: isSelected ? "rgba(255, 255, 255, 0.08)" : "transparent",
                                                    transition: "all 0.2s ease",
                                                    "&:hover": {
                                                        bgcolor: "rgba(255, 255, 255, 0.12)",
                                                        color: "#FFFFFF",
                                                        transform: "translateX(4px)",
                                                    },
                                                }}
                                            >
                                                {item.label}
                                            </MenuItem>
                                        );
                                    })}
                                </Menu>
                            </>
                        )}
                    </Box>

                    {/* 3. Right Action Icons (Search, Cart & Sign In) */}
                    <Box
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: { xs: 1.2, sm: 2 },
                        }}
                    >
                        {/* Search Icon Button */}
                        <IconButton
                            onClick={openSearchDialog}
                            aria-label="Search"
                            sx={{
                                color: "#FFFFFF",
                                p: 0.9,
                                bgcolor: "rgba(255, 255, 255, 0.08)",
                                border: "1px solid rgba(255, 255, 255, 0.14)",
                                transition: "all 0.2s ease",
                                "&:hover": {
                                    bgcolor: "rgba(255, 255, 255, 0.18)",
                                    transform: "scale(1.05)",
                                },
                            }}
                        >
                            <Search sx={{ fontSize: 20 }} />
                        </IconButton>

                        {/* Shopping Cart Pill Button */}
                        <Box
                            onClick={navigateToCart}
                            role="button"
                            tabIndex={0}
                            sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 1.2,
                                px: 1.6,
                                py: 0.75,
                                borderRadius: 5,
                                bgcolor: "rgba(255, 255, 255, 0.12)",
                                backdropFilter: "blur(12px)",
                                border: "1px solid rgba(255, 255, 255, 0.24)",
                                cursor: "pointer",
                                transition: "all 0.2s ease",
                                "&:hover": {
                                    bgcolor: "rgba(255, 255, 255, 0.22)",
                                    transform: "scale(1.02)",
                                },
                            }}
                        >
                            <Badge
                                badgeContent={badgeCount}
                                sx={{
                                    "& .MuiBadge-badge": {
                                        bgcolor: primaryColor,
                                        color: "#FFFFFF",
                                        fontWeight: 700,
                                        fontSize: "0.68rem",
                                        height: 18,
                                        minWidth: 18,
                                    },
                                }}
                            >
                                <ShoppingBagOutlined sx={{ color: "#FFFFFF", fontSize: 21 }} />
                            </Badge>
                            <Typography
                                variant="caption"
                                sx={{
                                    color: "#FFFFFF",
                                    fontWeight: 600,
                                    fontSize: "0.82rem",
                                    display: { xs: "none", sm: "block" },
                                }}
                            >
                                {cartText}
                            </Typography>
                        </Box>

                        {/* Account / Sign In */}
                        <Box
                            onClick={handleOpenProfileMenu}
                            role="button"
                            tabIndex={0}
                            sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 1,
                                px: 1.4,
                                py: 0.6,
                                borderRadius: "20px",
                                bgcolor: "rgba(255, 255, 255, 0.08)",
                                border: "1px solid rgba(255, 255, 255, 0.14)",
                                cursor: "pointer",
                                transition: "all 0.2s ease",
                                "&:hover": {
                                    bgcolor: "rgba(255, 255, 255, 0.18)",
                                },
                            }}
                        >
                            <Avatar
                                sx={{
                                    width: 28,
                                    height: 28,
                                    bgcolor: primaryColor,
                                    color: "#FFFFFF",
                                    fontSize: "0.82rem",
                                }}
                            >
                                {userAllDetails?.name ? (
                                    userAllDetails.name.charAt(0).toUpperCase()
                                ) : (
                                    <PersonOutline sx={{ fontSize: 18 }} />
                                )}
                            </Avatar>
                            <Typography
                                variant="body2"
                                sx={{
                                    fontWeight: 600,
                                    color: "#FFFFFF",
                                    display: { xs: "none", lg: "block" },
                                    maxWidth: 120,
                                    overflow: "hidden",
                                    textOverflow: "ellipsis",
                                    whiteSpace: "nowrap",
                                }}
                            >
                                {userAllDetails?.name || loginText}
                            </Typography>
                        </Box>

                        {/* Profile Dropdown Menu */}
                        <Menu
                            anchorEl={profileAnchorEl}
                            open={Boolean(profileAnchorEl)}
                            onClose={handleCloseProfileMenu}
                            PaperProps={{
                                sx: {
                                    mt: 1,
                                    minWidth: 160,
                                    borderRadius: "12px",
                                    bgcolor: "#1E1714",
                                    color: "#FFFFFF",
                                    border: "1px solid rgba(255,255,255,0.12)",
                                },
                            }}
                        >
                            <MenuItem
                                component={Link}
                                to={`/account/profile`}
                                onClick={handleCloseProfileMenu}
                            >
                                My Profile
                            </MenuItem>
                            <MenuItem
                                component={Link}
                                to={`/account/my-orders`}
                                onClick={handleCloseProfileMenu}
                            >
                                My Orders
                            </MenuItem>
                            <MenuItem
                                onClick={() => {
                                    handleCloseProfileMenu();
                                    handleLogout?.();
                                }}
                                sx={{ color: "#F87171" }}
                            >
                                Logout
                            </MenuItem>
                        </Menu>
                    </Box>
                </Toolbar>
            </Container>

            {/* Mobile Drawer (Displays ALL navigation items cleanly) */}
            <Drawer
                anchor="left"
                open={mobileDrawerOpen}
                onClose={() => setMobileDrawerOpen(false)}
                PaperProps={{
                    sx: {
                        width: { xs: "82%", sm: 320 },
                        bgcolor: "#14100E",
                        color: "#FAF7F2",
                        p: 3,
                    },
                }}
            >
                <Box
                    sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        pb: 2.5,
                        borderBottom: "1px solid rgba(255, 255, 255, 0.12)",
                    }}
                >
                    <Typography
                        variant="h6"
                        sx={{
                            fontFamily: "'Cinzel', serif",
                            fontWeight: 700,
                            letterSpacing: "0.15em",
                            color: "#FFFFFF",
                        }}
                    >
                        {logoText}
                    </Typography>
                    <IconButton
                        onClick={() => setMobileDrawerOpen(false)}
                        sx={{ color: "#FAF7F2" }}
                    >
                        <Close />
                    </IconButton>
                </Box>

                <List sx={{ pt: 3 }}>
                    {navItemsList.map((item, idx) => {
                        const isSelected = isNavItemActive(item.to, pathname, shopSlug);
                        return (
                            <ListItem key={item.label || idx} disablePadding sx={{ mb: 1 }}>
                                <ListItemButton
                                    component={Link}
                                    to={item.to}
                                    onClick={() => setMobileDrawerOpen(false)}
                                    sx={{
                                        borderRadius: "12px",
                                        bgcolor: isSelected
                                            ? "rgba(196, 132, 100, 0.16)"
                                            : "transparent",
                                        color: isSelected ? primaryColor : "#FAF7F2",
                                        "&:hover": {
                                            bgcolor: "rgba(255, 255, 255, 0.08)",
                                        },
                                    }}
                                >
                                    <ListItemText
                                        primary={item.label}
                                        primaryTypographyProps={{
                                            fontWeight: isSelected ? 700 : 500,
                                            fontSize: "0.95rem",
                                            letterSpacing: "0.06em",
                                            textTransform: "uppercase",
                                        }}
                                    />
                                </ListItemButton>
                            </ListItem>
                        );
                    })}
                </List>
            </Drawer>
            {/* Search Modal */}
            <Dialog
                fullWidth
                maxWidth="md"
                open={Boolean(openSearch)}
                onClose={() => closeSearchDialog?.()}
                PaperProps={{
                    sx: {
                        borderRadius: "20px",
                        backgroundColor: "#FFFFFF",
                        border: "1px solid rgba(196, 132, 100, 0.3)",
                        p: { xs: 1.5, sm: 1 },
                        boxShadow: "0 24px 60px rgba(42, 33, 27, 0.16)",
                        overflow: "visible",
                    },
                }}
                sx={{
                    "& .MuiDialog-container": {
                        alignItems: "flex-start",
                        pt: { xs: 2, sm: 4, md: 6 },
                    },
                    "& .MuiBackdrop-root": {
                        backgroundColor: "rgba(24, 18, 15, 0.65)",
                        backdropFilter: "blur(6px)",
                    },
                }}
            >
                <DialogContent sx={{ p: { xs: 1, sm: 1 }, overflow: "visible" }}>

                    <Box sx={{ display: "flex", justifyContent: "center", width: "100%" }}>
                        <Searchbar onproductClick={() => closeSearchDialog?.()} />

                        <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
                            <IconButton
                                onClick={() => closeSearchDialog?.()}
                                sx={{
                                    color: primaryColor,
                                    p: 1,
                                    "&:hover": {
                                        backgroundColor: "rgba(196, 132, 100, 0.1)",
                                    },
                                }}
                            >
                                <Close />
                            </IconButton>
                        </Box>
                    </Box>
                </DialogContent>
            </Dialog>
        </AppBar>
    );
};

export default HeaderMinimalist;
