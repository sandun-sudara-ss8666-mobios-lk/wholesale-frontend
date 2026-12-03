/* eslint-disable react/prop-types */
import React, { useState } from "react";
import {
  alpha,
  AppBar,
  Avatar,
  Badge,
  Box,
  Button,
  Collapse,
  Container,
  Divider,
  Drawer,
  IconButton,
  InputAdornment,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  TextField,
  Toolbar,
  Typography,
} from "@mui/material";
import {
  DashboardCustomize,
  ExpandLess,
  ExpandMore,
  Menu as MenuIcon,
  PersonOutline,
  Search,
  ShoppingBagOutlined,
  Close,
} from "@mui/icons-material";
import { Link, useLocation, useNavigate } from "@/lib/router";
import { TemplateHeaderProps } from "../header.type.js";
import ProfilePopUp from "../../../popup2/profilePopup.jsx";
import Categories from "../../../categories/Categories.jsx";
import DynamicImage from "../../../DynamicImage.jsx";
import { DEFAULT_LOGO_IMAGE } from "../../../../utils/mediaUtils.js";

const isNavItemActive = (targetTo, currentPath, shopSlug) => {
  if (!targetTo || !currentPath) return false;
  const cleanCurrent = currentPath.split("?")[0].replace(/\/+$/, "") || "/";
  const cleanTarget = targetTo.split("?")[0].replace(/\/+$/, "") || "/";

  if (cleanCurrent === cleanTarget) return true;

  const homePath = (shopSlug ? `/${shopSlug}` : "/").replace(/\/+$/, "");
  const isTargetHome =
    cleanTarget === homePath ||
    cleanTarget === `${homePath}/home` ||
    cleanTarget === "/" ||
    cleanTarget === "/home";
  const isCurrentHome =
    cleanCurrent === homePath ||
    cleanCurrent === `${homePath}/home` ||
    cleanCurrent === "/" ||
    cleanCurrent === "/home";

  if (isTargetHome && isCurrentHome) return true;

  if (!isTargetHome && cleanCurrent.startsWith(`${cleanTarget}/`)) {
    return true;
  }

  return false;
};

const HeaderModern = ({
  headerProps,
  navButtons = [],
  shopSlug,
  vendorId,
  theme,
  themeConfig,
  logoSrc,
  logoRadius,
  brandName,
  userAllDetails,
  badgeCount,
  messages = [],
  isCategoryOpen,
  toggleCategoryOpen,
  openSearch,
  closeSearchDialog,
  openSearchDialog,
  mobileDrawerOpen,
  openMobileDrawer,
  closeMobileDrawer,
  profileAnchorEl,
  openProfile,
  openProfileMenu,
  closeProfileMenu,
  cartAnchorEl,
  openCart,
  openCartMenu,
  closeCartMenu,
  catAnchorPosition,
  openCatMenu,
  openCategoryMenu,
  closeCategoryMenu,
  moreAnchorEl,
  openMoreMenu,
  closeMoreMenu,
  fullImageUrl,
  displayVendorSearch,
  isMobile,
  visibleButtons = [],
  menuButtons = [],
  isCategoriesRight,
  location,
  handleProductClick,
  handleLogout,
  navigateToLogin,
  navigateToSignup,
  navigateToCart,
  renderCategoryListItems,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [showMobileSearch, setShowMobileSearch] = useState(false);
  const navigate = useNavigate();
  const routerLocation = useLocation();
  const currentPath = location?.pathname || routerLocation?.pathname || "/";
  const isAnyMenuButtonActive = menuButtons.some((btn) =>
    isNavItemActive(btn.to, currentPath, shopSlug)
  );

  const palette = themeConfig?.palette || themeConfig?.selectedPalette;
  const primaryColor = palette?.primary || themeConfig?.colors?.primary?.main || "#0EA5E9";
  const secondaryColor = palette?.secondary || themeConfig?.colors?.secondary?.main || "#E0F2FE";
  const accentColor = palette?.accent || themeConfig?.colors?.accent?.main || "#0F172A";
  const backgroundColor = palette?.background || "#FFFFFF";

  const settings = headerProps?.settings || {};
  const props = headerProps?.props || {};
  const showTopBar = settings?.showTopBar !== false;
  const showNavigation = settings?.showNavigation !== false;
  const showAllCategories = settings?.showAllCategories !== false;
  const showLogoText = settings?.showLogoText ?? props?.topBar?.showLogoText ?? false;
  const logoText = props?.topBar?.logoText || brandName || "Storefront";
  const loginText = userAllDetails?.name || userAllDetails?.first_name || props?.topBar?.loginText || "Sign In";
  const cartText = props?.topBar?.cartText || "Cart";
  const allCategoriesText = settings?.allCategoriesText || props?.topBar?.allCategoriesText || "All Categories";
  const announcementText = messages?.length > 0 ? messages[0] : "";

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const query = searchQuery.trim();
    if (query) {
      navigate(`/search-products/all/${encodeURIComponent(query)}?search=${encodeURIComponent(query)}`);
    }
  };

  return (
    <AppBar
      position="static"
      elevation={0}
      sx={{
        backgroundColor: backgroundColor
          ? alpha(backgroundColor, 0.94)
          : "rgba(255, 255, 255, 0.94)",
        backdropFilter: "blur(20px)",
        borderBottom: "1px solid rgba(226, 232, 240, 0.72)",
        color: "#0F172A",
        transition: "all 0.3s ease",
      }}
    >
      {/* Optional Announcement Strip (only if configured) */}
      {settings?.showAnnouncement && announcementText && (
        <Box
          sx={{
            py: 0.6,
            px: 2,
            background: `linear-gradient(90deg, ${primaryColor} 0%, ${accentColor || primaryColor} 100%)`,
            color: "#FFFFFF",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            fontSize: "0.8rem",
            fontWeight: 600,
          }}
        >
          <Typography
            variant="caption"
            sx={{
              fontSize: "0.78rem",
              fontWeight: 600,
              color: "#FFFFFF",
              letterSpacing: "0.02em",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
              maxWidth: { xs: 260, sm: 600 },
            }}
          >
            {announcementText}
          </Typography>
        </Box>
      )}

      {/* Main Top Bar */}
      {showTopBar && (
        <Container maxWidth="xl" sx={{ px: { xs: 1.5, sm: 3 } }}>
          <Toolbar
            disableGutters
            sx={{
              minHeight: { xs: 62, md: 74 },
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: { xs: 1, md: 2.5 },
            }}
          >
            {/* Mobile Hamburger Button */}
            <IconButton
              sx={{
                display: { xs: "flex", md: "none" },
                color: "#334155",
                bgcolor: "#F1F5F9",
                borderRadius: "12px",
                "&:hover": { bgcolor: "#E2E8F0" },
              }}
              onClick={openMobileDrawer}
            >
              <MenuIcon />
            </IconButton>

            {/* Brand Logo & Name */}
            <Box
              component={Link}
              to="/"
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1.5,
                textDecoration: "none",
                cursor: "pointer",
              }}
            >
              <Box
                sx={{
                  width: { xs: 38, sm: 44 },
                  height: { xs: 38, sm: 44 },
                  borderRadius: logoRadius || themeConfig?.logoRadius || undefined,
                  p: 0.5,
                  background: `linear-gradient(135deg, ${alpha(primaryColor, 0.15)} 0%, ${alpha(secondaryColor, 0.25)} 100%)`,
                  border: `1px solid ${alpha(primaryColor, 0.3)}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  overflow: "hidden",
                  flexShrink: 0,
                }}
              >
                <DynamicImage
                  src={logoSrc || DEFAULT_LOGO_IMAGE}
                  fallbackSrc={DEFAULT_LOGO_IMAGE}
                  alt={showLogoText ? logoText : "Logo"}
                  sx={{
                    width: "100%",
                    height: "100%",
                    objectFit: "contain",
                    borderRadius: logoRadius || themeConfig?.logoRadius || undefined,
                  }}
                />
              </Box>

              {showLogoText && (
                <Box sx={{ display: { xs: "none", sm: "block" } }}>
                  <Typography
                    variant="h6"
                    sx={{
                      fontWeight: 900,
                      letterSpacing: "-0.02em",
                      fontSize: { xs: "1.1rem", md: "1.25rem" },
                      background: "linear-gradient(135deg, #0F172A 0%, #334155 100%)",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                      lineHeight: 1.1,
                    }}
                  >
                    {logoText}
                  </Typography>
                </Box>
              )}
            </Box>

            {/* Pill Search Bar */}
            <Box
              component="form"
              onSubmit={handleSearchSubmit}
              sx={{
                flex: 1,
                maxWidth: { xs: "100%", md: 480, lg: 560 },
                mx: { xs: 0.5, md: 2.5 },
                display: { xs: "none", sm: "block" },
              }}
            >
              <TextField
                fullWidth
                size="small"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products, brands and essentials..."
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search sx={{ color: primaryColor, fontSize: 20 }} />
                    </InputAdornment>
                  ),
                  sx: {
                    borderRadius: "50px",
                    bgcolor: "#F8FAFC",
                    fontSize: "0.88rem",
                    "& fieldset": {
                      borderColor: "#E2E8F0",
                      transition: "border-color 0.2s ease, box-shadow 0.2s ease",
                    },
                    "&:hover fieldset": {
                      borderColor: primaryColor,
                    },
                    "&.Mui-focused fieldset": {
                      borderColor: primaryColor,
                      boxShadow: `0 0 0 3px ${alpha(primaryColor, 0.15)}`,
                    },
                    height: 42,
                  },
                }}
              />
            </Box>


            {/* Right Action Icons & Login */}
            <Box sx={{ display: "flex", alignItems: "center", gap: { xs: 0.8, sm: 1.5 } }}>

              {/* Mobile Search Toggle Button */}
              <IconButton
                onClick={() => setShowMobileSearch((prev) => !prev)}
                sx={{
                  display: { xs: "flex", sm: "none" },
                  color: primaryColor,
                  p: 0.8,
                  borderRadius: "50px",
                  bgcolor: alpha(primaryColor, 0.08),
                  border: `1px solid ${alpha(primaryColor, 0.25)}`,
                }}
              >
                <Search sx={{ fontSize: 20 }} />
              </IconButton>

              {/* Modern Cart Pill Button */}
              <Box
                onClick={navigateToCart}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                  px: { xs: 1.2, sm: 1.8 },
                  py: 0.8,
                  borderRadius: "50px",
                  bgcolor: alpha(primaryColor, 0.08),
                  border: `1px solid ${alpha(primaryColor, 0.25)}`,
                  cursor: "pointer",
                  transition: "all 0.2s ease",
                  "&:hover": {
                    bgcolor: alpha(primaryColor, 0.15),
                    transform: "translateY(-1px)",
                  },
                }}
              >
                <Badge
                  badgeContent={badgeCount || 0}
                  // showZero
                  sx={{
                    "& .MuiBadge-badge": {
                      backgroundColor: primaryColor,
                      color: "#FFFFFF",
                      fontSize: "0.68rem",
                      height: 16,
                      minWidth: 16,
                      fontWeight: 700,
                    },
                  }}
                >
                  <ShoppingBagOutlined sx={{ fontSize: 25, color: primaryColor }} />
                </Badge>
                <Typography
                  variant="body2"
                  sx={{
                    display: { xs: "none", sm: "inline" },
                    fontWeight: 700,
                    color: "#0F172A",
                    fontSize: "0.82rem",
                  }}
                >
                  {cartText}
                </Typography>
              </Box>

              {/* Account Pill Button */}
              {userAllDetails ? (
                <Box
                  onClick={openProfileMenu}
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                    px: 1.5,
                    py: 0.6,
                    borderRadius: "50px",
                    bgcolor: "#F8FAFC",
                    border: "1px solid #E2E8F0",
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                    "&:hover": {
                      bgcolor: "#F1F5F9",
                      borderColor: primaryColor,
                    },
                  }}
                >
                  <Avatar
                    src={fullImageUrl}
                    alt={userAllDetails.name}
                    sx={{ width: 28, height: 28, border: `1.5px solid ${primaryColor}` }}
                  />
                  <Typography
                    variant="body2"
                    sx={{
                      display: { xs: "none", md: "inline" },
                      fontWeight: 700,
                      color: "#334155",
                      fontSize: "0.82rem",
                      maxWidth: 100,
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {userAllDetails.name || "Account"}
                  </Typography>
                </Box>
              ) : (
                <Box
                  onClick={openProfileMenu}
                  sx={{
                    display: { xs: "none", sm: "flex" },
                    alignItems: "center",
                    gap: 0.8,
                    px: 1.5,
                    py: 0.8,
                    borderRadius: "50px",
                    bgcolor: openProfile ? "#F1F5F9" : "#F8FAFC",
                    border: `1px solid ${openProfile ? primaryColor : "#E2E8F0"}`,
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                    "&:hover": {
                      bgcolor: "#F1F5F9",
                      borderColor: primaryColor,
                    },
                  }}
                >
                  <PersonOutline sx={{ fontSize: 25, color: "#475569" }} />
                  <Typography variant="body2" sx={{ fontWeight: 600, color: "#334155", fontSize: "0.82rem" }}>
                    Account
                  </Typography>
                </Box>
              )}

              {/* Profile / Auth Dropdown Menu */}
              <Menu
                anchorEl={profileAnchorEl}
                open={openProfile}
                onClose={closeProfileMenu}
                anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                transformOrigin={{ vertical: "top", horizontal: "right" }}
                disableScrollLock
                PaperProps={{
                  sx: {
                    mt: 1.2,
                    minWidth: userAllDetails ? 220 : 210,
                    borderRadius: "16px",
                    boxShadow: "0 15px 35px -5px rgba(0, 0, 0, 0.16), 0 0 0 1px rgba(226, 232, 240, 0.8)",
                    border: "none",
                    overflow: "hidden",
                    p: 0,
                  },
                }}
              >
                {userAllDetails ? (
                  <ProfilePopUp onClose={closeProfileMenu} handleLogout={handleLogout} />
                ) : (
                  <Box sx={{ p: 2, minWidth: 200, textAlign: "center" }}>
                    <Button
                      fullWidth
                      variant="contained"
                      onClick={() => {
                        closeProfileMenu();
                        navigateToLogin();
                      }}
                      sx={{
                        borderRadius: "50px",
                        py: 1,
                        fontWeight: 700,
                        fontSize: "0.85rem",
                        letterSpacing: "0.04em",
                        textTransform: "uppercase",
                        background: `linear-gradient(135deg, ${primaryColor} 0%, ${accentColor || primaryColor} 100%)`,
                        boxShadow: `0 4px 14px ${alpha(primaryColor, 0.35)}`,
                        color: "#FFFFFF",
                        mb: 1.2,
                        "&:hover": {
                          background: `linear-gradient(135deg, ${primaryColor} 15%, ${accentColor || primaryColor} 85%)`,
                          boxShadow: `0 6px 18px ${alpha(primaryColor, 0.45)}`,
                          transform: "translateY(-1px)",
                        },
                      }}
                    >
                      {loginText}
                    </Button>
                    <Button
                      fullWidth
                      variant="outlined"
                      onClick={() => {
                        closeProfileMenu();
                        if (navigateToSignup) {
                          navigateToSignup();
                        } else {
                          navigate("/signup");
                        }
                      }}
                      sx={{
                        borderRadius: "50px",
                        py: 1,
                        fontWeight: 700,
                        fontSize: "0.85rem",
                        letterSpacing: "0.04em",
                        textTransform: "uppercase",
                        borderColor: primaryColor,
                        color: primaryColor,
                        "&:hover": {
                          borderColor: primaryColor,
                          bgcolor: alpha(primaryColor, 0.08),
                          transform: "translateY(-1px)",
                        },
                      }}
                    >
                      Sign Up
                    </Button>
                  </Box>
                )}
              </Menu>

              {/* Login / Auth CTA Button */}
              {!userAllDetails && (
                <Button
                  onClick={navigateToLogin}
                  variant="contained"
                  size="small"
                  sx={{
                    borderRadius: "50px",
                    px: { xs: 2, sm: 2.8 },
                    py: 0.9,
                    fontWeight: 700,
                    fontSize: "0.82rem",
                    textTransform: "none",
                    background: `linear-gradient(135deg, ${primaryColor} 0%, ${accentColor || primaryColor} 100%)`,
                    boxShadow: `0 4px 14px ${alpha(primaryColor, 0.35)}`,
                    "&:hover": {
                      background: `linear-gradient(135deg, ${primaryColor} 15%, ${accentColor || primaryColor} 85%)`,
                      boxShadow: `0 6px 20px ${alpha(primaryColor, 0.45)}`,
                      transform: "translateY(-1px)",
                    },
                  }}
                >
                  {loginText}
                </Button>
              )}
            </Box>
          </Toolbar>

          {/* Mobile Expandable Search Bar */}
          <Collapse in={showMobileSearch}>
            <Box
              component="form"
              onSubmit={(e) => {
                handleSearchSubmit(e);
                setShowMobileSearch(false);
              }}
              sx={{
                pb: 1.5,
                display: { xs: "block", sm: "none" },
              }}
            >
              <TextField
                fullWidth
                size="small"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products, brands and essentials..."
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search sx={{ color: primaryColor, fontSize: 20 }} />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton size="small" onClick={() => setShowMobileSearch(false)}>
                        <Close fontSize="small" />
                      </IconButton>
                    </InputAdornment>
                  ),
                  sx: {
                    borderRadius: "50px",
                    bgcolor: "#F8FAFC",
                    fontSize: "0.88rem",
                    height: 40,
                  },
                }}
              />
            </Box>
          </Collapse>
        </Container>
      )}

      {/* Sub Navigation Bar */}
      {showNavigation && (
        <Box
          sx={{
            borderTop: "1px solid rgba(241, 245, 249, 0.9)",
            bgcolor: "rgba(255, 255, 255, 0.85)",
            backdropFilter: "blur(12px)",
            display: { xs: "none", md: "block" },
          }}
        >
          <Container maxWidth="xl" sx={{ px: { xs: 2, sm: 3 } }}>
            <Box
              sx={{
                py: 0.8,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexDirection: isCategoriesRight ? "row-reverse" : "row",
              }}
            >
              {/* Category Dropdown Pill */}
              {showAllCategories && (
                <>
                  <Button
                    variant="contained"
                    onClick={openCategoryMenu}
                    startIcon={<DashboardCustomize sx={{ fontSize: 18 }} />}
                    endIcon={<ExpandMore sx={{ fontSize: 18 }} />}
                    sx={{
                      borderRadius: "50px",
                      px: 2.2,
                      py: 0.7,
                      fontWeight: 700,
                      fontSize: "0.82rem",
                      textTransform: "none",
                      bgcolor: accentColor || "#0F172A",
                      color: "#FFFFFF",
                      "&:hover": {
                        bgcolor: alpha(accentColor || "#0F172A", 0.88),
                      },
                    }}
                  >
                    {allCategoriesText}
                  </Button>

                  {/* Categories Popover Menu */}
                  <Menu
                    open={openCatMenu}
                    anchorReference="anchorPosition"
                    anchorPosition={catAnchorPosition}
                    onClose={closeCategoryMenu}
                    transformOrigin={{ vertical: "top", horizontal: "center" }}
                    PaperProps={{
                      sx: {
                        borderRadius: "16px",
                        boxShadow: "0 20px 40px -10px rgba(0, 0, 0, 0.15)",
                        border: "1px solid rgba(226, 232, 240, 0.8)",
                        p: 1.5,
                        minWidth: 260,
                      },
                    }}
                  >
                    <Box sx={{ p: 1 }}>
                      <Categories onCategorySelect={closeCategoryMenu} showHeader={false} vendorId={vendorId} />
                    </Box>
                  </Menu>
                </>
              )}

              {/* Nav Links */}
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                  flexWrap: "wrap",
                }}
              >
                {visibleButtons.map((btn) => {
                  const isActive = isNavItemActive(btn.to, currentPath, shopSlug);
                  return (
                    <Button
                      key={btn.label}
                      component={Link}
                      to={btn.to}
                      sx={{
                        borderRadius: "50px",
                        px: 2,
                        py: 0.65,
                        fontSize: "0.84rem",
                        fontWeight: isActive ? 700 : 600,
                        color: isActive ? primaryColor : "#475569",
                        bgcolor: isActive ? alpha(primaryColor, 0.1) : "transparent",
                        border: isActive
                          ? `1.5px solid ${alpha(primaryColor, 0.35)}`
                          : "1.5px solid transparent",
                        boxShadow: isActive
                          ? `0 2px 10px ${alpha(primaryColor, 0.15)}`
                          : "none",
                        textTransform: "none",
                        transition: "all 0.25s cubic-bezier(0.16, 1, 0.3, 1)",
                        "&:hover": {
                          color: primaryColor,
                          bgcolor: alpha(primaryColor, 0.12),
                          borderColor: alpha(primaryColor, 0.4),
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
                      onClick={openMoreMenu}
                      endIcon={<ExpandMore sx={{ fontSize: 16 }} />}
                      sx={{
                        borderRadius: "50px",
                        px: 2,
                        py: 0.65,
                        fontSize: "0.84rem",
                        fontWeight: isAnyMenuButtonActive ? 700 : 600,
                        color: isAnyMenuButtonActive ? primaryColor : "#475569",
                        bgcolor: isAnyMenuButtonActive ? alpha(primaryColor, 0.1) : "transparent",
                        border: isAnyMenuButtonActive
                          ? `1.5px solid ${alpha(primaryColor, 0.35)}`
                          : "1.5px solid transparent",
                        boxShadow: isAnyMenuButtonActive
                          ? `0 2px 10px ${alpha(primaryColor, 0.15)}`
                          : "none",
                        textTransform: "none",
                        transition: "all 0.25s cubic-bezier(0.16, 1, 0.3, 1)",
                        "&:hover": {
                          color: primaryColor,
                          bgcolor: alpha(primaryColor, 0.12),
                          borderColor: alpha(primaryColor, 0.4),
                        },
                      }}
                    >
                      More
                    </Button>
                    <Menu
                      anchorEl={moreAnchorEl}
                      open={Boolean(moreAnchorEl)}
                      onClose={closeMoreMenu}
                      PaperProps={{
                        sx: {
                          borderRadius: "14px",
                          boxShadow: "0 10px 30px rgba(0,0,0,0.1)",
                          p: 0.5,
                        },
                      }}
                    >
                      {menuButtons.map((btn) => {
                        const isActive = isNavItemActive(btn.to, currentPath, shopSlug);
                        return (
                          <MenuItem
                            key={btn.label}
                            component={Link}
                            to={btn.to}
                            onClick={closeMoreMenu}
                            sx={{
                              borderRadius: "8px",
                              fontWeight: isActive ? 700 : 600,
                              fontSize: "0.85rem",
                              color: isActive ? primaryColor : "#334155",
                              bgcolor: isActive ? alpha(primaryColor, 0.1) : "transparent",
                              "&:hover": { color: primaryColor, bgcolor: alpha(primaryColor, 0.08) },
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

      {/* Mobile Drawer */}
      <Drawer
        anchor="left"
        open={mobileDrawerOpen}
        onClose={closeMobileDrawer}
        PaperProps={{
          sx: {
            width: 290,
            p: 2.5,
            bgcolor: "#FFFFFF",
            boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
          },
        }}
      >
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <DynamicImage
              src={logoSrc || DEFAULT_LOGO_IMAGE}
              fallbackSrc={DEFAULT_LOGO_IMAGE}
              alt={showLogoText ? logoText : "Logo"}
              sx={{ width: 36, height: 36, objectFit: "contain", borderRadius: logoRadius || themeConfig?.logoRadius || undefined }}
            />
            {showLogoText && (
              <Typography variant="h6" sx={{ fontWeight: 800, color: primaryColor, fontSize: "1rem" }}>
                {logoText}
              </Typography>
            )}
          </Box>
          <IconButton size="small" onClick={closeMobileDrawer}>
            <Close fontSize="small" />
          </IconButton>
        </Box>

        <Divider sx={{ mb: 2 }} />

        {/* Mobile Search inside Drawer */}
        <Box
          component="form"
          onSubmit={(e) => {
            closeMobileDrawer();
            handleSearchSubmit(e);
          }}
          sx={{ mb: 2 }}
        >
          <TextField
            fullWidth
            size="small"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search products..."
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search sx={{ color: primaryColor, fontSize: 18 }} />
                </InputAdornment>
              ),
              sx: {
                borderRadius: "50px",
                bgcolor: "#F8FAFC",
                fontSize: "0.85rem",
                height: 38,
              },
            }}
          />
        </Box>

        {/* Categories Section in Mobile */}
        <Box sx={{ mb: 2 }}>
          <ListItemButton
            onClick={toggleCategoryOpen}
            sx={{
              borderRadius: "10px",
              bgcolor: alpha(primaryColor, 0.06),
              mb: 1,
            }}
          >
            <ListItemIcon sx={{ minWidth: 32, color: primaryColor }}>
              <DashboardCustomize fontSize="small" />
            </ListItemIcon>
            <ListItemText
              primary="Categories"
              primaryTypographyProps={{ fontWeight: 700, fontSize: "0.9rem", color: "#0F172A" }}
            />
            {isCategoryOpen ? <ExpandLess /> : <ExpandMore />}
          </ListItemButton>
          <Collapse in={isCategoryOpen} timeout="auto" unmountOnExit>
            {renderCategoryListItems ? renderCategoryListItems() : null}
          </Collapse>
        </Box>

        {/* Navigation Items */}
        <List sx={{ pt: 0 }}>
          {navButtons.map((btn) => {
            const isActive = isNavItemActive(btn.to, currentPath, shopSlug);
            return (
              <ListItem key={btn.label} disablePadding sx={{ mb: 0.5 }}>
                <ListItemButton
                  component={Link}
                  to={btn.to}
                  onClick={closeMobileDrawer}
                  sx={{
                    borderRadius: "10px",
                    bgcolor: isActive ? alpha(primaryColor, 0.1) : "transparent",
                    border: isActive ? `1px solid ${alpha(primaryColor, 0.3)}` : "1px solid transparent",
                    "&:hover": { bgcolor: alpha(primaryColor, 0.08) },
                  }}
                >
                  <ListItemText
                    primary={btn.label}
                    primaryTypographyProps={{
                      fontWeight: isActive ? 700 : 600,
                      color: isActive ? primaryColor : "#334155",
                      fontSize: "0.9rem",
                    }}
                  />
                </ListItemButton>
              </ListItem>
            );
          })}
        </List>

        {/* Mobile Bottom Links */}
        <Box sx={{ mt: "auto", pt: 2, borderTop: "1px solid #E2E8F0" }}>
          {userAllDetails ? (
            <Button
              fullWidth
              variant="outlined"
              onClick={handleLogout}
              sx={{
                borderRadius: "12px",
                textTransform: "none",
                fontWeight: 700,
                color: "#EF4444",
                borderColor: "#EF4444",
                "&:hover": { bgcolor: "rgba(239, 68, 68, 0.08)", borderColor: "#DC2626" },
              }}
            >
              Sign Out
            </Button>
          ) : (
            <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
              <Button
                fullWidth
                variant="contained"
                onClick={() => {
                  closeMobileDrawer();
                  navigateToLogin();
                }}
                sx={{
                  borderRadius: "12px",
                  textTransform: "none",
                  fontWeight: 700,
                  background: `linear-gradient(135deg, ${primaryColor} 0%, ${accentColor || primaryColor} 100%)`,
                }}
              >
                Sign In
              </Button>
              <Button
                fullWidth
                variant="outlined"
                onClick={() => {
                  closeMobileDrawer();
                  if (navigateToSignup) {
                    navigateToSignup();
                  } else {
                    navigate("/signup");
                  }
                }}
                sx={{
                  borderRadius: "12px",
                  textTransform: "none",
                  fontWeight: 700,
                  borderColor: primaryColor,
                  color: primaryColor,
                }}
              >
                Register
              </Button>
            </Box>
          )}
        </Box>
      </Drawer>
    </AppBar>
  );
};

HeaderModern.propTypes = TemplateHeaderProps;

export default HeaderModern;
