/* eslint-disable react/prop-types */
import { useState } from "react";
import {
    AppBar,
    Badge,
    Box,
    Button,
    Dialog,
    DialogContent,
    Drawer,
    IconButton,
    List,
    ListItem,
    ListItemButton,
    ListItemText,
    Menu,
    MenuItem,
    Toolbar,
    Typography
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import SearchIcon from "@mui/icons-material/Search";
import PersonIcon from "@mui/icons-material/Person";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import { TemplateHeaderProps } from "../header.type.js";
import DynamicImage from "../../../DynamicImage.jsx";
import { Link } from "@/lib/router";
import CloseIcon from "@mui/icons-material/Close";
import Searchbar from "../../../search-bar/Searchbar.jsx";
import VendorSearchbar from "../../../search-bar/VendorSearchbar.jsx";

const HeaderBlack = ({
    headerProps,
    shopSlug,
    themeConfig,
    logoSrc,
    logoRadius,
    brandName,
    leftButtons = [],
    rightButtons = [],
    allButtons = [],
    blackDrawerOpen,
    openBlackDrawer,
    closeBlackDrawer,
    badgeCount = 0,
    navigateToLogin,
    navigateToCart,
    openSearch,
    openSearchDialog,
    closeSearchDialog,
    displayVendorSearch,
    renderBlackNavButton,
}) => {
    const primaryColor = themeConfig?.colors?.primary?.main || "#dfb76c";
    const [moreAnchorEl, setMoreAnchorEl] = useState(null);

    const maxVisibleNavItems =
        Number(headerProps?.settings?.maxVisibleNavItems ?? headerProps?.props?.topBar?.maxVisibleNavItems) || 3;
    const moreMenuLabel =
        headerProps?.settings?.moreMenuLabel || headerProps?.props?.topBar?.moreMenuLabel || "More";
    const showLogoText =
        headerProps?.settings?.showLogoText ?? headerProps?.props?.topBar?.showLogoText ?? false;

    // Combine all navigation buttons to display on the left as in screenshot
    const navItemsList = allButtons.length > 0 ? allButtons : [...leftButtons, ...rightButtons];
    const visibleButtons = navItemsList.slice(0, maxVisibleNavItems);
    const overflowButtons = navItemsList.slice(maxVisibleNavItems);

    const handleOpenMore = (e) => setMoreAnchorEl(e.currentTarget);
    const handleCloseMore = () => setMoreAnchorEl(null);

    return (
        <>
            <AppBar
                position="sticky"
                sx={{
                    top: 0,
                    zIndex: 1100,
                    background: "#000000",
                    backdropFilter: "blur(12px)",
                    borderBottom: "1px solid rgba(255,255,255,0.08)",
                }}
                elevation={0}
            >
                <Toolbar
                    sx={{
                        display: "grid",
                        gridTemplateColumns: "1fr auto 1fr",
                        alignItems: "center",
                        gap: { xs: 1, md: 2 },
                        minHeight: { xs: 64, md: 74 },
                        px: { xs: 1.5, sm: 2.5, md: 4 },
                    }}
                >
                    {/* Mobile Menu Button */}
                    <IconButton
                        sx={{ display: { md: "none" }, color: primaryColor, justifySelf: "start" }}
                        onClick={openBlackDrawer}
                    >
                        <MenuIcon />
                    </IconButton>

                    {/* Left Navigation Links + Dropdown */}
                    <Box
                        sx={{
                            display: { xs: "none", md: "flex" },
                            gap: { md: 2.5, lg: 3.5 },
                            alignItems: "center",
                            justifySelf: "start",
                        }}
                    >
                        {visibleButtons.map(renderBlackNavButton)}

                        {overflowButtons.length > 0 && (
                            <>
                                <Button
                                    onClick={handleOpenMore}
                                    endIcon={
                                        <KeyboardArrowDownIcon
                                            sx={{
                                                fontSize: 16,
                                                transform: moreAnchorEl ? "rotate(180deg)" : "none",
                                                transition: "transform 0.2s ease",
                                            }}
                                        />
                                    }
                                    sx={{
                                        color: "rgba(255,255,255,0.75)",
                                        fontSize: "0.82rem",
                                        fontWeight: 600,
                                        letterSpacing: "0.14em",
                                        textTransform: "uppercase",
                                        px: 1.4,
                                        py: 0.5,
                                        borderRadius: "20px",
                                        border: "1px solid rgba(255,255,255,0.14)",
                                        backgroundColor: moreAnchorEl ? "rgba(255,255,255,0.08)" : "transparent",
                                        transition: "all 0.2s ease",
                                        "&:hover": {
                                            color: "#dfb76c",
                                            borderColor: "#dfb76c",
                                            backgroundColor: "rgba(223, 183, 108, 0.08)",
                                        },
                                    }}
                                >
                                    {moreMenuLabel}
                                </Button>

                                <Menu
                                    anchorEl={moreAnchorEl}
                                    open={Boolean(moreAnchorEl)}
                                    onClose={handleCloseMore}
                                    transformOrigin={{ horizontal: "left", vertical: "top" }}
                                    anchorOrigin={{ horizontal: "left", vertical: "bottom" }}
                                    PaperProps={{
                                        sx: {
                                            mt: 1,
                                            minWidth: 180,
                                            borderRadius: "14px",
                                            backgroundColor: "#111111",
                                            border: "1px solid rgba(255, 255, 255, 0.12)",
                                            boxShadow: "0 12px 35px rgba(0, 0, 0, 0.8)",
                                            p: 0.6,
                                        },
                                    }}
                                >
                                    {overflowButtons.map((btn) => (
                                        <MenuItem
                                            key={btn.label || btn.name}
                                            component={Link}
                                            to={btn.to || btn.path || "#"}
                                            onClick={handleCloseMore}
                                            sx={{
                                                color: "rgba(255, 255, 255, 0.85)",
                                                fontSize: "0.82rem",
                                                fontWeight: 600,
                                                letterSpacing: "0.1em",
                                                textTransform: "uppercase",
                                                borderRadius: "8px",
                                                py: 1,
                                                px: 2,
                                                "&:hover": {
                                                    backgroundColor: "rgba(223, 183, 108, 0.12)",
                                                    color: "#dfb76c",
                                                },
                                            }}
                                        >
                                            {btn.label || btn.name}
                                        </MenuItem>
                                    ))}
                                </Menu>
                            </>
                        )}
                    </Box>

                    {/* Center Brand Logo + Title */}
                    <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", justifySelf: "center", minWidth: 0 }}>
                        <Link to={`/`}>
                            <DynamicImage
                                src={logoSrc}
                                alt={brandName}
                                sx={{
                                    width: { xs: 40, md: 46 },
                                    height: { xs: 40, md: 46 },
                                    objectFit: "contain",
                                    borderRadius: logoRadius || themeConfig?.logoRadius || undefined,
                                    border: "1px solid rgba(223, 183, 108, 0.35)",
                                    p: 0.25,
                                }}
                            />
                        </Link>

                        {showLogoText && (
                            <Typography
                                sx={{
                                    fontFamily: "'Playfair Display', 'Cinzel', Georgia, serif",
                                    fontSize: { xs: "0.95rem", md: "1.15rem" },
                                    fontWeight: 700,
                                    letterSpacing: "0.22em",
                                    color: "#dfb76c",
                                    textTransform: "uppercase",
                                    mt: 0.4,
                                    textAlign: "center",
                                    whiteSpace: "nowrap",
                                }}
                            >
                                {headerProps?.props?.topBar?.logoText || brandName || "SHOP BUDDY"}
                            </Typography>
                        )}
                    </Box>

                    {/* Right Icons: Search, Cart, Person */}
                    <Box
                        sx={{
                            display: { xs: "none", md: "flex" },
                            alignItems: "center",
                            justifySelf: "end",
                            gap: 2.5,
                            color: "rgba(255, 255, 255, 0.85)",
                        }}
                    >
                        <IconButton
                            onClick={openSearchDialog}
                            sx={{
                                color: "inherit",
                                p: 1,
                                "&:hover": { color: "#dfb76c", backgroundColor: "rgba(255, 255, 255, 0.08)" },
                            }}
                        >
                            <SearchIcon sx={{ fontSize: 21 }} />
                        </IconButton>

                        <IconButton
                            onClick={navigateToCart}
                            sx={{
                                color: "inherit",
                                p: 1,
                                "&:hover": { color: "#dfb76c", backgroundColor: "rgba(255, 255, 255, 0.08)" },
                            }}
                        >
                            <Badge badgeContent={badgeCount} color="primary" sx={{ "& .MuiBadge-badge": { bgcolor: "#dfb76c", color: "#000", fontWeight: 700 } }}>
                                <ShoppingCartIcon sx={{ fontSize: 21 }} />
                            </Badge>
                        </IconButton>

                        <IconButton
                            onClick={navigateToLogin}
                            sx={{
                                color: "inherit",
                                p: 1,
                                "&:hover": { color: "#dfb76c", backgroundColor: "rgba(255, 255, 255, 0.08)" },
                            }}
                        >
                            <PersonIcon sx={{ fontSize: 23 }} />
                        </IconButton>
                    </Box>

                    {/* Mobile Icons */}
                    <Box sx={{ display: { xs: "flex", md: "none" }, color: primaryColor, justifySelf: "end", alignItems: "center", gap: 1.2 }}>
                        <SearchIcon onClick={openSearchDialog} sx={{ cursor: "pointer", fontSize: 22 }} />
                        <Badge badgeContent={badgeCount} color="primary" sx={{ "& .MuiBadge-badge": { bgcolor: "#dfb76c", color: "#000" } }}>
                            <ShoppingCartIcon onClick={navigateToCart} sx={{ cursor: "pointer", fontSize: 22 }} />
                        </Badge>
                        <PersonIcon onClick={navigateToLogin} sx={{ cursor: "pointer", fontSize: 23 }} />
                    </Box>
                </Toolbar>
            </AppBar>

            {/* Mobile Drawer */}
            <Drawer anchor="left" open={blackDrawerOpen} onClose={closeBlackDrawer}>
                <Box sx={{ width: 260, p: 2.5, backgroundColor: "#0A0A0A", height: "100%", color: "#ffffff" }}>
                    {showLogoText && (
                        <Typography
                            variant="h6"
                            sx={{
                                fontFamily: "'Playfair Display', 'Cinzel', Georgia, serif",
                                fontSize: "1.1rem",
                                fontWeight: 700,
                                letterSpacing: "0.2em",
                                color: "#dfb76c",
                                textAlign: "center",
                                mb: 2,
                                pb: 1.5,
                                borderBottom: "1px solid rgba(255, 255, 255, 0.1)",
                            }}
                        >
                            {headerProps?.props?.topBar?.logoText || brandName || "SHOP BUDDY"}
                        </Typography>
                    )}
                    <List>
                        {navItemsList.map((item) => (
                            <ListItem key={item?.label || item?.name || item?.title || item?.to || String(item)}
                                disablePadding sx={{ mb: 0.5 }}>
                                <ListItemButton component={Link} to={item?.to || item?.link || item?.url || "#"} onClick={closeBlackDrawer}
                                    sx={{ borderRadius: "8px", "&:hover": { backgroundColor: "rgba(223, 183, 108, 0.12)" } }}>
                                    <ListItemText
                                        primary={item?.label || item?.name || item?.title || String(item)}
                                        primaryTypographyProps={{
                                            sx: { textAlign: "left", letterSpacing: "0.12em", textTransform: "uppercase", fontSize: "0.85rem", fontWeight: 600, color: "#ffffff" },
                                        }}
                                    />
                                </ListItemButton>
                            </ListItem>
                        ))}
                    </List>
                </Box>
            </Drawer>
            {/* Search Modal */}
            <Dialog
                fullWidth
                maxWidth="md"
                open={Boolean(openSearch)}
                onClose={() => closeSearchDialog?.()}
                PaperProps={{
                    sx: {
                        borderRadius: "16px",
                        backgroundColor: "#121212",
                        border: "1px solid rgba(223, 183, 108, 0.35)",
                        p: { xs: 1.5, sm: 2 },
                        boxShadow: "0 24px 60px rgba(0, 0, 0, 0.85)",
                        overflow: "visible",
                    },
                }}
                sx={{
                    "& .MuiDialog-container": {
                        alignItems: "flex-start",
                        pt: { xs: 2, sm: 4, md: 6 },
                    },
                    "& .MuiBackdrop-root": {
                        backgroundColor: "rgba(0, 0, 0, 0.75)",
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
                                    color: "#dfb76c",
                                    p: 1,
                                    "&:hover": {
                                        backgroundColor: "rgba(223, 183, 108, 0.12)",
                                    },
                                }}
                            >
                                <CloseIcon />
                            </IconButton>
                        </Box>
                    </Box>
                </DialogContent>
            </Dialog>
        </>
    );
};

HeaderBlack.propTypes = TemplateHeaderProps;

export default HeaderBlack;
