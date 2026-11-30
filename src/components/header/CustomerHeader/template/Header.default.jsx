/* eslint-disable react/prop-types */
import { TemplateHeaderProps } from "../header.type.js";
import {
    Avatar,
    Badge,
    Box,
    Button,
    Collapse,
    Dialog,
    DialogContent,
    Divider,
    Drawer,
    Grid,
    IconButton,
    InputAdornment,
    List,
    ListItem,
    ListItemIcon,
    ListItemText,
    Menu,
    TextField,
    Typography,
} from "@mui/material";
import { Close, Menu as MenuIcon, Person, Search, ShoppingCart } from "@mui/icons-material";
import { Link } from "@/lib/router";
import { LogIn } from "lucide-react";

import cartIcon from "../../../../assets/cart_icon.png";
import profileIcon from "../../../../assets/profile_icon.png";

import Shopping_cart from "../../../shopping_cart/Shopping_cart.jsx";
import ProfilePopUp from "../../../popup2/profilePopup.jsx";
import Searchbar from "../../../search-bar/Searchbar.jsx";
import VendorSearchbar from "../../../search-bar/VendorSearchbar.jsx";
import TopBar from "../../../top-bar/TopBar.jsx";
import DynamicImage from "../../../DynamicImage.jsx";
import StyledToolTip from "../../../../theme/styleToolTip/StyledToolTip.jsx";

// =============================================================================
// Mobile helpers
// =============================================================================

function MUISheet({ children, trigger, isOpen, toggleDrawer }) {
    return (
        <>
            <Box onClick={toggleDrawer(true)}>{trigger}</Box>
            <Drawer anchor="right" open={isOpen} onClose={toggleDrawer(false)}>
                <Box sx={{ width: 250 }}>{children}</Box>
            </Drawer>
        </>
    );
}

function MUIScrollArea({ children }) {
    return <Box sx={{ maxHeight: "100vh", overflowY: "auto" }}>{children}</Box>;
}

// =============================================================================
// MobileHeader
// =============================================================================

const MobileHeader = ({
    messages,
    navButtons = [],
    shopSlug,
    theme,
    themeConfig,
    logoSrc,
    logoRadius,
    brandName,
    userAllDetails,
    badgeCount,
    storedVendorDetails,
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
    cartAnchorEl,
    openCart,
    openCartMenu,
    closeCartMenu,
    fullImageUrl,
    displayVendorSearch,
    handleLogout,
    navigateToLogin,
    navigateToSignup,
    navigateToCart,
    renderCategoryListItems,
}) => {
    const CategoryListItems = () => (
        <Collapse in={isCategoryOpen} timeout="auto" unmountOnExit>
            {renderCategoryListItems()}
        </Collapse>
    );

    return (
        <Box sx={{ width: "100%", height: "auto", position: "sticky", top: 0, zIndex: 1100, bgcolor: themeConfig?.palette?.background || theme.palette?.background?.paper || "#FFFFFF" }}>
            {/* Top Blue Bar */}
            <TopBar messages={messages} />

            {/* Main Header */}
            <Grid
                container
                sx={{
                    backgroundColor: theme.palette.grey[200],
                    alignItems: "center",
                    flexWrap: "nowrap",
                    mt: "1px",
                    py: "5px",
                    px: 1,
                }}
                spacing={1}
            >
                {/* Logo */}
                <Grid item xs="auto" display="flex" justifyContent="center" alignItems="center">
                    <Link to={`/`}>
                        <DynamicImage
                            src={logoSrc}
                            alt={brandName}
                            sx={{ width: { xs: 42, sm: 50 }, height: { xs: 42, sm: 50 }, objectFit: "contain", borderRadius: logoRadius || themeConfig?.logoRadius || undefined }}
                        />
                    </Link>
                </Grid>

                {/* Search trigger */}
                <Grid
                    item
                    xs
                    sx={{
                        display: "flex",
                        justifyContent: { xs: null, sm: "space-around" },
                        alignItems: "center",
                        minWidth: 0,
                        px: 1,
                    }}
                >
                    <Button
                        onClick={() => openSearchDialog()}
                        sx={{
                            height: "20px",
                            minHeight: "30px",
                            width: "100%",
                            display: "flex",
                            alignItems: "center",
                            padding: "0 4px",
                            borderRadius: "8px",
                            border: `1px solid ${themeConfig.colors.border}`,
                        }}
                    >
                        <TextField
                            placeholder="Search Shop Buddy"
                            variant="standard"
                            fullWidth
                            sx={{
                                height: "30px",
                                "& .MuiOutlinedInput-root": { height: "30px", borderRadius: "8px" },
                                "& .MuiInputBase-input": { padding: "5px", fontSize: "13px", cursor: "pointer" },
                            }}
                            InputProps={{
                                readOnly: true,
                                disableUnderline: true,
                                startAdornment: (
                                    <InputAdornment position="left">
                                        <Search />
                                    </InputAdornment>
                                ),
                            }}
                        />
                    </Button>

                    {/* Fullscreen Search Modal */}
                    <Dialog
                        fullScreen
                        open={openSearch}
                        onClose={() => closeSearchDialog()}
                        sx={{ "& .MuiDialog-paper": { backgroundColor: themeConfig.colors.background.paper } }}
                    >
                        <DialogContent>
                            <Box
                                sx={{
                                    position: "relative",
                                    width: "100%",
                                    height: "20%",
                                    display: "flex",
                                    justifyContent: "center",
                                    alignItems: "center",
                                    flexDirection: "column",
                                }}
                            >
                                <IconButton
                                    onClick={() => closeSearchDialog()}
                                    sx={{ position: "absolute", top: 1, right: 1 }}
                                >
                                    <Close />
                                </IconButton>
                                <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
                                    {displayVendorSearch ? (
                                        <VendorSearchbar onproductClick={() => closeSearchDialog()} />
                                    ) : (
                                        <Searchbar onproductClick={() => closeSearchDialog()} />
                                    )}
                                </Box>
                            </Box>
                        </DialogContent>
                    </Dialog>
                </Grid>

                {/* Icons: Cart + Profile + Hamburger */}
                <Grid
                    item
                    xs="auto"
                    sx={{
                        display: "flex",
                        justifyContent: "flex-end",
                        alignItems: "center",
                        flexShrink: 0,
                        gap: { xs: 0.75, sm: 1.25 },
                    }}
                >
                    {/* Cart */}
                    <Badge
                        badgeContent={badgeCount}
                        color="primary"
                        sx={{
                            "& .MuiBadge-badge": {
                                right: 5,
                                top: 5,
                                borderRadius: "4px",
                                transition: "all 0.2s ease-in-out",
                            },
                            "&:hover .MuiBadge-badge": {
                                backgroundColor: themeConfig.colors.text.primary,
                                color: themeConfig.colors.background.paper,
                            },
                        }}
                    >
                        <StyledToolTip title="Cart" placement="bottom">
                            <IconButton
                                onClick={navigateToCart}
                                sx={{
                                    bgcolor: "grey.300",
                                    width: 30,
                                    height: 30,
                                    "&:hover": {
                                        bgcolor: themeConfig.colors.primary.main,
                                        transform: "scale(1.05)",
                                        "& .MuiSvgIcon-root": { color: "white" },
                                    },
                                    transition: "all 0.2s ease-in-out",
                                }}
                            >
                                <ShoppingCart fontSize="medium"
                                    sx={{ color: themeConfig.colors.text.primary }} />
                            </IconButton>
                        </StyledToolTip>
                    </Badge>

                    {/* Profile */}
                    <StyledToolTip title="My Profile" placement="bottom">
                        <IconButton
                            sx={{
                                backgroundColor: userAllDetails?.image
                                    ? "transparent"
                                    : theme.palette.grey[300],
                                width: 30,
                                height: 30,
                                p: 0.25,
                            }}
                            onClick={openProfileMenu}
                        >
                            {userAllDetails?.image ? (
                                <Avatar alt="Profile Avatar" src={fullImageUrl} sx={{ width: 28, height: 28 }} />
                            ) : (
                                <img src={profileIcon.src} alt="Profile Icon" width={22} height={22} />
                            )}
                        </IconButton>
                    </StyledToolTip>
                    <Menu
                        open={openProfile}
                        anchorEl={profileAnchorEl}
                        onClose={closeProfileMenu}
                        marginThreshold={8}
                        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                        transformOrigin={{ vertical: "top", horizontal: "right" }}
                        PaperProps={{
                            elevation: 0,
                            sx: {
                                mt: 0.75,
                                minWidth: 220,
                                maxWidth: "calc(100vw - 16px)",
                                overflow: "visible",
                                filter: "drop-shadow(0px 2px 8px rgba(0,0,0,0.32))",
                                "&::before": {
                                    content: '""',
                                    position: "absolute",
                                    top: 0,
                                    right: 16,
                                    width: 15,
                                    height: 15,
                                    bgcolor: "background.paper",
                                    transform: "translateY(-50%) rotate(45deg)",
                                    zIndex: 0,
                                },
                            },
                        }}
                    >
                        <ProfilePopUp />
                    </Menu>

                    {/* Hamburger drawer */}
                    <MUISheet
                        isOpen={mobileDrawerOpen}
                        toggleDrawer={toggleMobileDrawer}
                        trigger={
                            <IconButton sx={{ color: theme.palette.primary.main, width: 30, height: 30, p: 0.25 }}>
                                <MenuIcon />
                            </IconButton>
                        }
                    >
                        <MUIScrollArea>
                            {/* {storedVendorDetails ? (
                                 ---- Vendor drawer ----
                                <List sx={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
                                    <ListItem>
                                        <ListItemText
                                            primary={
                                                userAllDetails?.name ? (
                                                    <Typography variant="subtitle1" sx={{ fontWeight: "bold" }}>
                                                        {userAllDetails.name}
                                                    </Typography>
                                                ) : (
                                                    <Grid container flexDirection="row" alignItems="center">
                                                        <Typography
                                                            sx={{
                                                                color: "inherit",
                                                                cursor: "pointer",
                                                                textDecoration: "none",
                                                                marginRight: 1
                                                            }}
                                                            onClick={navigateToLogin}
                                                        >
                                                            Login /
                                                        </Typography>
                                                        <Typography
                                                            sx={{
                                                                color: "inherit",
                                                                cursor: "pointer",
                                                                textDecoration: "none"
                                                            }}
                                                            onClick={navigateToSignup}
                                                        >
                                                            Signup
                                                        </Typography>
                                                    </Grid>
                                                )
                                            }
                                        />
                                    </ListItem>

                                    <ListItem>
                                        <DynamicImage
                                            src={logoSrc}
                                            alt={brandName}
                                            sx={{ width: 50, height: 50, objectFit: "contain", borderRadius: logoRadius || themeConfig?.logoRadius || undefined }}
                                        />
                                    </ListItem>

                                    <Divider />

                                    {navButtons.map((button) => (
                                        <ListItem
                                            button
                                            component={Link}
                                            to={button.to}
                                            key={`${button.label}-${button.to}`}
                                            onClick={toggleMobileDrawer(false)}
                                        >
                                            <ListItemText primary={button.label} />
                                        </ListItem>
                                    ))}

                                    <Divider sx={{ fontWeight: "bold", height: 1.5, backgroundColor: "gray", my: 1 }} />

                                    <ListItem button onClick={toggleCategoryOpen}>
                                        <ListItemText primary="CATEGORIES" />
                                        {isCategoryOpen ? "▲" : "▼"}
                                    </ListItem>
                                    <CategoryListItems />

                                    <Box sx={{ flexGrow: 1 }} />

                                    <ListItem button onClick={handleLogout} sx={{ position: "relative" }}>
                                        <ListItemIcon>
                                            <LogIn size={20} style={{ color: themeConfig.colors.error.main }} />
                                        </ListItemIcon>
                                        <ListItemText primary="Log out" sx={{ color: themeConfig.colors.error.main }} />
                                    </ListItem>
                                </List> */}
                            {/* ) : (
                             ---- Default (marketplace) drawer ---- */}
                            <List sx={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
                                <ListItem>
                                    <ListItemText
                                        primary={
                                            userAllDetails?.name ? (
                                                <>
                                                    <Typography
                                                        variant="subtitle1"
                                                        sx={{ fontWeight: "bold" }}
                                                        color={theme.palette.error.main}
                                                    >
                                                        Welcome
                                                    </Typography>
                                                    <Typography variant="subtitle1" sx={{ fontWeight: "bold" }}>
                                                        {userAllDetails.name}
                                                    </Typography>
                                                </>
                                            ) : (
                                                <Grid container flexDirection="row" alignItems="center">
                                                    <Typography
                                                        sx={{
                                                            color: "inherit",
                                                            cursor: "pointer",
                                                            textDecoration: "none",
                                                            marginRight: 1
                                                        }}
                                                        onClick={navigateToLogin}
                                                    >
                                                        Login /
                                                    </Typography>
                                                    <Typography
                                                        sx={{
                                                            color: "inherit",
                                                            cursor: "pointer",
                                                            textDecoration: "none"
                                                        }}
                                                        onClick={navigateToSignup}
                                                    >
                                                        Signup
                                                    </Typography>
                                                </Grid>
                                            )
                                        }
                                    />
                                </ListItem>

                                <Divider />

                                {navButtons.map((button) => (
                                    <ListItem
                                        button
                                        component={Link}
                                        to={button.to}
                                        key={`${button.label}-${button.to}`}
                                        onClick={toggleMobileDrawer(false)}
                                    >
                                        <ListItemText primary={button.label} />
                                    </ListItem>
                                ))}

                                <Divider sx={{ fontWeight: "bold", height: 1.5, backgroundColor: "gray", my: 1 }} />

                                <ListItem button onClick={toggleCategoryOpen}>
                                    <ListItemText
                                        primary="Categories"
                                        primaryTypographyProps={{
                                            sx: { fontSize: { xs: "1rem", sm: "1.05rem" }, fontWeight: 600 },
                                        }}
                                    />
                                    {isCategoryOpen ? "▲" : "▼"}
                                </ListItem>
                                <CategoryListItems />

                                <Box sx={{ flexGrow: 1 }} />

                                <ListItem button onClick={handleLogout} sx={{ position: "relative" }}>
                                    <ListItemIcon>
                                        <LogIn size={20} style={{ color: themeConfig.colors.error.main }} />
                                    </ListItemIcon>
                                    <ListItemText primary="Log out" sx={{ color: themeConfig.colors.error.main }} />
                                </ListItem>
                            </List>
                            {/* )} */}
                        </MUIScrollArea>
                    </MUISheet>
                </Grid>
            </Grid>
        </Box>
    );
};

// =============================================================================
// DesktopHeader
// =============================================================================

const DesktopHeader = ({
    messages,
    headerProps,
    shopSlug,
    theme,
    themeConfig,
    logoSrc,
    logoRadius,
    userAllDetails,
    badgeCount,
    profileAnchorEl,
    openProfile,
    openProfileMenu,
    closeProfileMenu,
    isCategoriesRight,
    renderNavButtons,
    renderAllCategoriesButton,
    navigateToLogin,
    navigateToCart,
}) => {

    return (
        <Box sx={{ width: "100%", height: "auto" }}>
            <TopBar messages={messages} />

            <Box
                sx={{
                    width: "100%",
                    bgcolor: "background.paper",
                    py: 0.5,
                    boxShadow: themeConfig.custom.shadow.z1,
                }}
            >
                {/* Top row: Logo + Search + Cart/Profile */}
                {(!headerProps?.settings || headerProps?.settings?.showTopBar) && (
                    <Grid container alignItems="center" px={{ xs: 1, sm: 2, md: 4, lg: 6 }} spacing={2}>
                        {/* Logo */}
                        {(!headerProps?.settings || headerProps?.settings?.showLogo) && (
                            <Grid item xs={2.5} sm={2} md={2}>
                                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                    <Link to={`/`}>
                                        <DynamicImage
                                            src={logoSrc}
                                            alt={headerProps?.props?.topBar?.logoText || themeConfig.brandName}
                                            sx={{ width: 90, height: 90, objectFit: "cover", borderRadius: logoRadius || themeConfig?.logoRadius || undefined }}
                                        />
                                    </Link>
                                    {/* {headerProps?.props?.topBar?.logoText && (
                                        <Typography
                                            variant="h6"
                                            sx={{
                                                fontWeight: "bold",
                                                color: "primary.main",
                                                display: {xs: "none", sm: "block"},
                                            }}
                                        >
                                            {headerProps?.props?.topBar?.logoText}
                                        </Typography>
                                    )} */}
                                </Box>
                            </Grid>
                        )}

                        {/* Search */}
                        <Grid item xs={11.5} sm={7} md={7.5}>
                            <Box sx={{ display: "flex", justifyContent: "center", width: "100%" }}>
                                <Box sx={{ width: "100%", maxWidth: "800px" }}>
                                    <Searchbar />
                                </Box>
                            </Box>
                        </Grid>

                        {/* Cart + Profile */}
                        <Grid
                            item
                            xs={2}
                            sm={3}
                            md={2.5}
                            container
                            justifyContent="flex-end"
                            alignItems="center"
                            spacing={2}
                        >
                            {/* Cart */}
                            <Grid item>
                                <Badge
                                    badgeContent={badgeCount}
                                    color="primary"
                                    sx={{
                                        "& .MuiBadge-badge": {
                                            right: 5,
                                            top: 5,
                                            borderRadius: "4px",
                                            transition: "all 0.2s ease-in-out",
                                        },
                                        "&:hover .MuiBadge-badge": {
                                            backgroundColor: themeConfig.colors.text.primary,
                                            color: themeConfig.colors.background.paper,
                                        },
                                    }}
                                >
                                    <StyledToolTip title="Cart" placement="bottom">
                                        <IconButton
                                            onClick={navigateToCart}
                                            sx={{
                                                cursor: "pointer",
                                                backgroundColor: themeConfig.mainButtonColor.background,
                                                color: themeConfig.mainButtonColor.color,
                                                width: 50,
                                                height: 50,
                                                boxShadow: themeConfig.mainButtonColor.shadow || "none",
                                                "&:hover": {
                                                    backgroundColor: themeConfig.mainButtonColor.background,
                                                    boxShadow: themeConfig.mainButtonColor.shadow || "none",
                                                    transform: "translateY(-1px)",
                                                    transition: "all 0.2s ease-in-out",
                                                },
                                                transition: "all 0.2s ease-in-out",
                                            }}
                                        >
                                            <ShoppingCart fontSize="large"
                                                sx={{ color: themeConfig.mainButtonColor.color }} />
                                        </IconButton>
                                    </StyledToolTip>
                                </Badge>
                            </Grid>

                            {/* Profile or Login */}
                            {userAllDetails?.f_name ? (
                                <Grid item>
                                    <StyledToolTip title="My Profile" placement="bottom">
                                        <IconButton
                                            sx={{
                                                display: "flex",
                                                alignItems: "center",
                                                bgcolor: "grey.300",
                                                color: themeConfig.colors.primary.main,
                                                borderRadius: 5,
                                                px: 2,
                                                py: 0.5,
                                                height: 49,
                                                cursor: "pointer",
                                                gap: 1,
                                                "&:hover": {
                                                    bgcolor: themeConfig.colors.primary.main,
                                                    transform: "scale(1.05)",
                                                    "& .MuiSvgIcon-root": { color: themeConfig.colors.background.paper },
                                                    "& .MuiTypography-root": { color: themeConfig.colors.text.primary },
                                                },
                                                transition: "all 0.2s ease-in-out",
                                            }}
                                            onClick={openProfileMenu}
                                        >
                                            <Person fontSize="large" sx={{ color: theme.palette.text.primary }} />
                                            <Typography sx={{ fontWeight: "bold", fontSize: 16 }}>
                                                {userAllDetails?.f_name || "Amal"}
                                            </Typography>
                                        </IconButton>
                                    </StyledToolTip>
                                    <Menu
                                        anchorEl={profileAnchorEl}
                                        open={openProfile}
                                        onClose={closeProfileMenu}
                                        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
                                        transformOrigin={{ vertical: "top", horizontal: "center" }}
                                    >
                                        <ProfilePopUp onClose={closeProfileMenu} />
                                    </Menu>
                                </Grid>
                            ) : (
                                <Grid item>
                                    <Button
                                        variant="contained"
                                        size="medium"
                                        sx={{
                                            cursor: "pointer",
                                            backgroundColor: themeConfig.mainButtonColor.background,
                                            color: themeConfig.mainButtonColor.color,
                                            borderRadius: themeConfig.mainButtonColor.borderRadius,
                                            minWidth: "85px",
                                            height: "40px",
                                            fontSize: "16px",
                                            boxShadow: themeConfig.mainButtonColor.shadow || "none",
                                            "&:hover": {
                                                boxShadow: themeConfig.mainButtonColor.shadow || "none",
                                                transform: "translateY(-1px)",
                                                transition: "all 0.2s ease-in-out",
                                            },
                                            transition: "all 0.2s ease-in-out",
                                        }}
                                        onClick={navigateToLogin}
                                    >
                                        {headerProps?.props?.topBar?.loginText || "login"}
                                    </Button>
                                </Grid>
                            )}
                        </Grid>
                    </Grid>
                )}

                {/* Bottom row: All Categories + Nav buttons */}
                <Grid container alignItems="center" px={{ xs: 1, sm: 2, md: 4, lg: 6 }} mt={2}>
                    <Grid item xs={12} sx={{ display: "flex", justifyContent: "center", px: { xs: 1, md: 0 } }}>
                        <Box
                            sx={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                gap: { xs: 1, md: 4 },
                                width: "100%",
                            }}
                        >
                            {isCategoriesRight ? (
                                /* Layout: Nav left — Categories right */
                                <>
                                    {(!headerProps?.settings || headerProps.settings.showNavigation !== false) &&
                                        renderNavButtons()}
                                    {(!headerProps?.settings || headerProps.settings.showAllCategories !== false) &&
                                        renderAllCategoriesButton()}
                                </>
                            ) : (
                                /* Default layout: Categories left — Nav right */
                                <>
                                    {(!headerProps?.settings || headerProps.settings.showAllCategories !== false) &&
                                        renderAllCategoriesButton()}
                                    {(!headerProps?.settings || headerProps.settings.showNavigation !== false) &&
                                        renderNavButtons()}
                                </>
                            )}
                        </Box>
                    </Grid>
                </Grid>
            </Box>
        </Box>
    );
};

// =============================================================================
// Header — orchestrator (default export)
// =============================================================================

const HeaderDefault = ({ isMobile, ...templateProps }) => {
    return isMobile ? (
        <MobileHeader {...templateProps} />
    ) : (
        <DesktopHeader {...templateProps} />
    );
};


HeaderDefault.propTypes = TemplateHeaderProps;

export default HeaderDefault;
