/* eslint-disable react/prop-types */
import { useState, useRef, useEffect } from "react";
import {
    alpha,
    Box,
    Button,
    Card,
    CardMedia,
    Chip,
    IconButton,
    Snackbar,
    Alert,
    Tooltip,
    Typography,
    useTheme,
} from "@mui/material";
import {
    AddShoppingCart,
    Favorite,
    FavoriteBorder,
    ShoppingBag,
} from "@mui/icons-material";
import { ProductCardViewProps } from "../ProductCard.type.js";
import useFormatPrice from "@/hooks/useShopCurrency.js";
import { useThemeConfig } from "@/context/themeHooks.js";

const ProductCardMinimalist = ({ card, ui, onClick }) => {
    const data = card || {};
    const formatPrice = useFormatPrice(data.currency);
    const state = ui || {};
    const handleClick = onClick || state.handleCardClick;

    // Extract dynamic theme and palette from template-page/view (path: "main") API
    const muiTheme = useTheme();
    const { themeConfig: contextThemeConfig } = useThemeConfig();
    const themeConfig = state.themeConfig || contextThemeConfig || {};
    const palette = themeConfig?.palette || themeConfig?.selectedPalette;

    // Palette values directly from template-page/view main path
    const primaryColor =
        palette?.primary ||
        state.primaryColor ||
        themeConfig?.colors?.primary?.main ||
        muiTheme?.palette?.primary?.main ||
        "#C48464";

    const secondaryColor =
        palette?.secondary ||
        themeConfig?.colors?.secondary?.main ||
        muiTheme?.palette?.secondary?.main ||
        themeConfig?.colors?.primary?.lighter ||
        alpha(primaryColor, 0.12);

    const primaryLighter =
        themeConfig?.colors?.primary?.lighter ||
        muiTheme?.palette?.primary?.lighter ||
        state.primaryLighter ||
        secondaryColor;

    const textPrimary =
        palette?.accent ||
        themeConfig?.colors?.text?.primary ||
        muiTheme?.palette?.text?.primary ||
        "#1F1B18";

    const textSecondary =
        palette?.textSecondary ||
        themeConfig?.colors?.text?.secondary ||
        muiTheme?.palette?.text?.secondary ||
        alpha(textPrimary, 0.6);

    const cardBg =
        themeConfig?.custom?.card?.bg ||
        palette?.cardBg ||
        palette?.paper ||
        themeConfig?.colors?.background?.paper ||
        muiTheme?.palette?.background?.paper ||
        "#FFFFFF";

    const cardBorder =
        themeConfig?.custom?.card?.border ||
        themeConfig?.colors?.border ||
        palette?.border ||
        muiTheme?.palette?.divider ||
        alpha(textPrimary, 0.08);

    const cardShadow =
        themeConfig?.custom?.card?.shadow ||
        muiTheme?.customShadows?.card ||
        themeConfig?.custom?.shadow?.z8 ||
        `0 8px 24px -4px ${alpha(textPrimary, 0.06)}`;

    const cardHoverShadow =
        themeConfig?.custom?.card?.hoverShadow ||
        themeConfig?.custom?.shadow?.z16 ||
        `0 22px 42px -10px ${alpha(textPrimary, 0.14)}`;

    const cardRadius =
        themeConfig?.custom?.card?.borderRadius ?? 26;

    const imageAreaBg =
        cardBg;

    const buttonBg =
        themeConfig?.custom?.button?.primaryBg ||
        themeConfig?.mainButtonColor?.background ||
        palette?.accent ||
        textPrimary;

    const buttonTextColor =
        themeConfig?.custom?.button?.primaryText ||
        themeConfig?.mainButtonColor?.color ||
        themeConfig?.colors?.background?.paper ||
        cardBg;

    const buttonHoverBg =
        themeConfig?.custom?.button?.hoverBg ||
        primaryColor;

    const wishlistBg = alpha(cardBg, 0.9);
    const wishlistHoverBg = cardBg;
    const wishlistInactiveColor = alpha(textPrimary, 0.35);

    const primaryFont =
        themeConfig?.fonts?.primary ||
        muiTheme?.typography?.fontFamily ||
        "'Inter', sans-serif";

    const [isHovered, setIsHovered] = useState(false);
    const [isTitleOverflowing, setIsTitleOverflowing] = useState(false);
    const titleRef = useRef(null);

    const title = typeof (data.title || data.name) === "string" ? (data.title || data.name) : "Product Title";

    const checkTitleOverflow = () => {
        if (titleRef.current) {
            setIsTitleOverflowing(titleRef.current.scrollWidth > titleRef.current.clientWidth);
        }
    };

    useEffect(() => {
        checkTitleOverflow();
        window.addEventListener("resize", checkTitleOverflow);
        return () => window.removeEventListener("resize", checkTitleOverflow);
    }, [title]);
    const rawPrice = typeof data.price === "object" ? (data.price?.unit_price ?? data.currentPrice) : (data.price ?? data.currentPrice);
    const formattedPrice = formatPrice(rawPrice);

    const rawImage = data.imageSrc || data.hoverImage || "/no-image.png";
    const image = typeof rawImage === "object" && rawImage?.src ? rawImage.src : (typeof rawImage === "string" ? rawImage : "");

    const handleWishlistClick = (e) => {
        e.stopPropagation();
        if (state.handleWishListToggle) {
            state.handleWishListToggle(e);
        }
    };

    const handleAddToCartClick = (e) => {
        e.stopPropagation();
        if (state.handleCartClick) {
            state.handleCartClick(e);
        } else if (handleClick) {
            handleClick();
        }
    };

    return (
        <>
            <Snackbar
                open={Boolean(state.alertState?.open)}
                autoHideDuration={3000}
                onClose={state.handleCloseAlert}
                anchorOrigin={{ vertical: "top", horizontal: "right" }}
            >
                <Alert
                    onClose={state.handleCloseAlert}
                    severity={state.alertState?.severity || "success"}
                    variant="outlined"
                    sx={{ width: "100%", backgroundColor: cardBg, color: textPrimary }}
                >
                    {state.alertState?.message}
                </Alert>
            </Snackbar>

            <Card
                onMouseEnter={() => {
                    setIsHovered(true);
                    state.handleMouseEnter?.();
                }}
                onMouseLeave={() => {
                    setIsHovered(false);
                    state.handleMouseLeave?.();
                }}
                sx={{
                    width: "100%",
                    maxWidth: 290,
                    height: "100%",
                    mx: "auto",
                    borderRadius: `${cardRadius}px`,
                    position: "relative",
                    background: cardBg,
                    border: `1px solid ${cardBorder}`,
                    boxShadow: isHovered ? cardHoverShadow : cardShadow,
                    transform: isHovered ? "translateY(-5px)" : "translateY(0)",
                    transition: "all 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
                    display: "flex",
                    flexDirection: "column",
                    overflow: "hidden",
                    p: { xs: 1, sm: 1.5 },
                }}
            >
                {/* Product Image Area */}
                <Box
                    onClick={() => handleClick?.()}
                    sx={{
                        position: "relative",
                        width: "100%",
                        height: { xs: 170, sm: 200 },
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        overflow: "hidden",
                        mb: 1.2,
                        cursor: "pointer",
                        borderRadius: "18px",
                        bgcolor: imageAreaBg,
                    }}
                >
                    {/* New Badge */}
                    {data.isNewProduct && (
                        <Chip
                            label="New"
                            size="small"
                            sx={{
                                position: "absolute",
                                top: 6,
                                left: 6,
                                zIndex: 2,
                                fontSize: "0.8rem",
                                fontWeight: 700,
                                bgcolor: secondaryColor,
                                color: textPrimary,
                                height: 25,
                            }}
                        />
                    )}

                    {/* Discount Badge */}
                    {Boolean(data.discount && data.discount > 0) && (
                        <Chip
                            label={state.formattedDiscount || `${data.discount}% OFF`}
                            size="small"
                            sx={{
                                position: "absolute",
                                top: 6,
                                left: data.isNewProduct ? 56 : 6,
                                zIndex: 2,
                                fontSize: "0.8rem",
                                fontWeight: 700,
                                bgcolor: secondaryColor,
                                color: primaryColor,
                                height: 25,
                            }}
                        />
                    )}

                    {/* Wishlist Button */}
                    <IconButton
                        size="small"
                        onClick={handleWishlistClick}
                        sx={{
                            position: "absolute",
                            top: 6,
                            right: 6,
                            zIndex: 2,
                            bgcolor: wishlistBg,
                            color: state.isInWishList ? primaryColor : wishlistInactiveColor,
                            transition: "all 0.2s ease",
                            "&:hover": {
                                bgcolor: wishlistHoverBg,
                                color: primaryColor,
                                transform: "scale(1.1)",
                            },
                        }}
                    >
                        {state.isInWishList ? (
                            <Favorite sx={{ fontSize: 25 }} />
                        ) : (
                            <FavoriteBorder sx={{ fontSize: 25 }} />
                        )}
                    </IconButton>

                    {image ? (
                        <CardMedia
                            component="img"
                            image={image}
                            alt={title}
                            onLoad={state.handleImageLoad}
                            onError={state.handleImageError}
                            sx={{
                                maxHeight: "100%",
                                maxWidth: "100%",
                                objectFit: "contain",
                                transform: isHovered ? "scale(1.06)" : "scale(1)",
                                transition: "transform 0.35s ease",
                            }}
                        />
                    ) : (
                        <Box
                            sx={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                flexDirection: "column",
                                color: textSecondary,
                            }}
                        >
                            <ShoppingBag sx={{ fontSize: 44, opacity: 0.35, mb: 1 }} />
                            <Typography variant="caption" sx={{ letterSpacing: "0.08em" }}>
                                {themeConfig?.brandName || "LUMIÈRE"}
                            </Typography>
                        </Box>
                    )}
                </Box>

                {/* Product Title (Single line with matching minimalist Tooltip if overflowing) */}
                <Tooltip
                    title={title}
                    disableHoverListener={!isTitleOverflowing}
                    disableFocusListener={!isTitleOverflowing}
                    disableTouchListener={!isTitleOverflowing}
                    arrow
                    placement="top"
                    enterDelay={250}
                    leaveDelay={100}
                    slotProps={{
                        popper: {
                            modifiers: [
                                {
                                    name: "offset",
                                    options: {
                                        offset: [0, -4],
                                    },
                                },
                            ],
                        },
                        tooltip: {
                            sx: {
                                bgcolor: "#3634349e",
                                color: cardBg,
                                fontFamily: primaryFont,
                                fontSize: "0.78rem",
                                fontWeight: 600,
                                borderRadius: "10px",
                                px: 1.4,
                                py: 0.7,
                                maxWidth: 240,
                                textAlign: "center",
                                lineHeight: 1.35,
                                boxShadow: `0 6px 20px -2px ${alpha(textPrimary, 0.28)}`,
                                letterSpacing: "0.01em",
                                "& .MuiTooltip-arrow": {
                                    color: "#3634349e",
                                },
                            },
                        },
                    }}
                >
                    <Typography
                        ref={titleRef}
                        variant="body1"
                        onClick={() => handleClick?.()}
                        onMouseEnter={checkTitleOverflow}
                        sx={{
                            fontWeight: 700,
                            fontSize: "0.95rem",
                            fontFamily: primaryFont,
                            color: textPrimary,
                            lineHeight: 1.25,
                            minHeight: 20,
                            width: "100%",
                            maxWidth: "100%",
                            display: "block",
                            whiteSpace: "nowrap",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            mb: 1,
                            cursor: "pointer",
                            transition: "color 0.2s ease",
                            "&:hover": {
                                color: primaryColor,
                            },
                        }}
                    >
                        {title}
                    </Typography>
                </Tooltip>

                {/* Price & Pill Buy / Add to Cart Button */}
                <Box
                    sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        mt: "auto",

                    }}
                >
                    <Box sx={{ display: "flex", flexDirection: "column" }}>
                        <Typography
                            variant="h6"
                            sx={{
                                fontWeight: 800,
                                fontSize: "1.32rem",
                                color: textPrimary,
                                fontFamily: primaryFont,
                                letterSpacing: "-0.02em",
                                lineHeight: 1.1,
                            }}
                        >
                            {formattedPrice}
                        </Typography>
                        {Boolean(data.strikePrice && typeof data.strikePrice !== "object") && (
                            <Typography
                                variant="caption"
                                sx={{
                                    textDecoration: "line-through",
                                    color: textSecondary,
                                    fontSize: "0.78rem",
                                    fontFamily: primaryFont,
                                    mt: 0.2,
                                }}
                            >
                                {typeof data.strikePrice === "number" ? formatPrice(data.strikePrice) : String(data.strikePrice)}
                            </Typography>
                        )}
                    </Box>

                    <Button
                        variant="contained"
                        size="small"
                        onClick={handleAddToCartClick}
                        aria-label="Add to cart"
                        sx={{
                            bgcolor: buttonBg,
                            color: buttonTextColor,
                            borderRadius: "50%",
                            p: 0,
                            minWidth: 38,
                            width: 38,
                            height: 38,
                            textTransform: "none",
                            boxShadow: "none",
                            transition: "all 0.2s ease",
                            "&:hover": {
                                bgcolor: buttonHoverBg,
                                boxShadow: `0 4px 14px ${alpha(buttonBg, 0.35)}`,
                                transform: "scale(1.06)",
                            },
                        }}
                    >
                        <AddShoppingCart sx={{ fontSize: 19 }} />
                    </Button>
                </Box>
            </Card>
        </>
    );
};

ProductCardMinimalist.displayName = "ProductCardMinimalist";
ProductCardMinimalist.propTypes = ProductCardViewProps;

export default ProductCardMinimalist;
