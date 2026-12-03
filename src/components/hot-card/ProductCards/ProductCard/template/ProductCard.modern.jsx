import React from "react";
import {
    Alert,
    alpha,
    Box,
    Button,
    Card,
    CardContent,
    CardMedia,
    Chip,
    IconButton,
    Rating,
    Skeleton,
    Snackbar,
    Stack,
    Typography,
} from "@mui/material";
import {
    Favorite,
    FavoriteBorder,
    ShoppingBagOutlined,
    RequestQuoteOutlined,
} from "@mui/icons-material";
import { ProductCardViewProps } from "../ProductCard.type.js";
import useFormatPrice from "@/hooks/useShopCurrency.js";

const ProductCardModern = ({ card, ui, onClick }) => {
    const data = card || {};
    const formatPrice = useFormatPrice(data.currency);
    const state = ui || {};
    const handleClick = onClick || state.handleCardClick;
    const themeConfig = state.themeConfig || {};
    const palette = themeConfig?.palette || themeConfig?.selectedPalette;

    const primaryColor = palette?.primary || state.primaryColor || themeConfig?.colors?.primary?.main || "#0EA5E9";
    const secondaryColor = palette?.secondary || themeConfig?.colors?.secondary?.main || "#E0F2FE";
    const accentColor = palette?.accent || themeConfig?.colors?.accent?.main || "#0369A1";
    const backgroundColor = palette?.background || "#F8FAFC";

    // Format badge text
    const badgeText = data.strikePrice
        ? `${formatPrice(data.strikePrice)}/-`
        : data.discount
            ? (state.formattedDiscount || `${data.discount}${data.discountType ? ` ${data.discountType}` : "% OFF"}`)
            : data.badgeLabel || null;

    const isNew = Boolean(data.isNewProduct);
    const isQuotation = Boolean(data.isQuotationEnable);
    const ratingValue = 4.5;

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
                    sx={{ width: "100%", backgroundColor: "#FFFFFF", borderRadius: "12px" }}
                >
                    {state.alertState?.message}
                </Alert>
            </Snackbar>

            <Card
                elevation={0}
                onClick={() => handleClick?.()}
                onMouseEnter={state.handleMouseEnter}
                onMouseLeave={state.handleMouseLeave}
                sx={{
                    width: "100%",
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    borderRadius: { xs: "16px", sm: "20px", md: "22px" },
                    position: "relative",
                    background: "#FFFFFF",
                    border: state.isHovered
                        ? `1.5px solid ${alpha(primaryColor, 0.45)}`
                        : "1.5px solid rgba(226, 232, 240, 0.85)",
                    boxShadow: state.isHovered
                        ? `0 20px 35px -10px ${alpha(primaryColor, 0.22)}, 0 10px 15px -3px rgba(0, 0, 0, 0.04)`
                        : "0 4px 20px -2px rgba(15, 23, 42, 0.04)",
                    transform: state.isHovered ? "translateY(-6px)" : "translateY(0)",
                    transition: "all 0.35s cubic-bezier(0.16, 1, 0.3, 1)",
                    overflow: "hidden",
                    cursor: "pointer",
                }}
            >
                {/* Product Image Stage */}
                <Box
                    sx={{
                        position: "relative",
                        width: "100%",
                        pt: { xs: "90%", sm: "85%" },
                        bgcolor: backgroundColor ? alpha(backgroundColor, 0.6) : alpha(secondaryColor, 0.3),
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        overflow: "hidden",
                        borderBottom: "1px solid rgba(241, 245, 249, 0.8)",
                    }}
                >
                    {/* Floating Badges */}
                    <Stack
                        direction="column"
                        spacing={0.5}
                        sx={{
                            position: "absolute",
                            top: { xs: 8, sm: 12 },
                            left: { xs: 8, sm: 12 },
                            zIndex: 2,
                        }}
                    >
                        {badgeText && (
                            <Chip
                                label={badgeText}
                                size="small"
                                sx={{
                                    background: `linear-gradient(135deg, ${primaryColor} 0%, ${accentColor} 100%)`,
                                    color: "#FFFFFF",
                                    fontWeight: 800,
                                    fontSize: { xs: "0.62rem", sm: "0.68rem" },
                                    height: { xs: 20, sm: 22 },
                                    borderRadius: "6px",
                                    boxShadow: `0 2px 8px ${alpha(primaryColor, 0.35)}`,
                                }}
                            />
                        )}
                        {isNew && (
                            <Chip
                                label="NEW"
                                size="small"
                                sx={{
                                    background: secondaryColor || alpha(primaryColor, 0.15),
                                    color: accentColor || primaryColor,
                                    fontWeight: 800,
                                    fontSize: { xs: "0.58rem", sm: "0.65rem" },
                                    height: { xs: 18, sm: 20 },
                                    borderRadius: "6px",
                                    border: `1px solid ${alpha(primaryColor, 0.25)}`,
                                    boxShadow: `0 2px 8px ${alpha(primaryColor, 0.12)}`,
                                }}
                            />
                        )}
                    </Stack>

                    {/* Wishlist Button */}
                    <IconButton
                        size="small"
                        aria-label="Add to wishlist"
                        onClick={(e) => {
                            e.stopPropagation();
                            state.handleWishListToggle?.();
                        }}
                        sx={{
                            position: "absolute",
                            top: { xs: 8, sm: 12 },
                            right: { xs: 8, sm: 12 },
                            zIndex: 2,
                            bgcolor: "rgba(255, 255, 255, 0.9)",
                            backdropFilter: "blur(8px)",
                            border: state.isHovered
                                ? `1px solid ${alpha(primaryColor, 0.35)}`
                                : "1px solid rgba(226, 232, 240, 0.8)",
                            boxShadow: "0 2px 8px rgba(0, 0, 0, 0.06)",
                            color: state.isInWishList ? "#EF4444" : "#64748B",
                            width: { xs: 28, sm: 34 },
                            height: { xs: 28, sm: 34 },
                            transition: "all 0.25s ease",
                            "&:hover": {
                                bgcolor: "#FFFFFF",
                                transform: "scale(1.1)",
                                color: "#EF4444",
                            },
                        }}
                    >
                        {state.isInWishList ? (
                            <Favorite sx={{ fontSize: { xs: 15, sm: 18 }, color: "#EF4444" }} />
                        ) : (
                            <FavoriteBorder sx={{ fontSize: { xs: 15, sm: 18 } }} />
                        )}
                    </IconButton>

                    {/* Image or Skeleton */}
                    {!state.isImageLoaded && (
                        <Skeleton
                            variant="rectangular"
                            sx={{
                                position: "absolute",
                                top: 0,
                                left: 0,
                                width: "100%",
                                height: "100%",
                            }}
                        />
                    )}

                    <CardMedia
                        component="img"
                        image={state.displayImageSrc || data.imageSrc}
                        alt={data.title || "Product image"}
                        onLoad={state.handleImageLoad}
                        onError={state.handleImageError}
                        sx={{
                            position: "absolute",
                            top: 0,
                            left: 0,
                            width: "100%",
                            height: "100%",
                            objectFit: "contain",
                            p: { xs: 1, sm: 1.5, md: 2.5 },
                            display: state.isImageLoaded ? "block" : "none",
                            transform: state.isHovered ? "scale(1.08)" : "scale(1)",
                            transition: "transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)",
                        }}
                    />
                </Box>

                {/* Content Details */}
                <CardContent
                    sx={{
                        p: { xs: 1.2, sm: 1.8, md: 2.2 },
                        flex: 1,
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                        "&:last-child": { pb: { xs: 1.2, sm: 1.8, md: 2.2 } },
                    }}
                >
                    <Box>
                        {/* Rating row & Brand / Shop */}
                        {/* <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 0.6, gap: 0.5 }}>
                            <Typography
                                variant="caption"
                                sx={{
                                    color: "#94A3B8",
                                    fontSize: { xs: "0.65rem", sm: "0.72rem" },
                                    fontWeight: 700,
                                    textTransform: "uppercase",
                                    letterSpacing: "0.06em",
                                    overflow: "hidden",
                                    textOverflow: "ellipsis",
                                    whiteSpace: "nowrap",
                                    maxWidth: { xs: "55%", sm: "60%" },
                                }}
                            >
                                {data.brandName || data.shopName || "EXCLUSIVE"}
                            </Typography>

                            <Box sx={{ display: "flex", alignItems: "center", gap: 0.3, flexShrink: 0 }}>
                                <Rating
                                    value={ratingValue}
                                    precision={0.5}
                                    readOnly
                                    size="small"
                                    sx={{ fontSize: { xs: "0.72rem", sm: "0.85rem" }, color: "#F59E0B" }}
                                />
                                <Typography
                                    variant="caption"
                                    sx={{
                                        color: "#94A3B8",
                                        fontWeight: 600,
                                        fontSize: { xs: "0.65rem", sm: "0.72rem" },
                                        display: { xs: "none", sm: "inline" },
                                    }}
                                >
                                    ({ratingValue})
                                </Typography>
                            </Box>
                        </Box> */}

                        {/* Title */}
                        <Typography
                            variant="subtitle2"
                            sx={{
                                fontWeight: 800,
                                color: "#0F172A",
                                fontSize: { xs: "0.82rem", sm: "0.9rem", md: "0.95rem" },
                                lineHeight: { xs: 1.25, sm: 1.35 },
                                mb: 0.5,
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                display: "-webkit-box",
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: "vertical",
                                minHeight: { xs: 32, sm: 38 },
                                transition: "color 0.2s ease",
                                "&:hover": {
                                    color: primaryColor,
                                },
                            }}
                        >
                            {data.title || "Marketplace Product"}
                        </Typography>

                        {/* Description (if provided) */}
                        {data.description && (
                            <Typography
                                variant="caption"
                                sx={{
                                    color: "#64748B",
                                    lineHeight: 1.3,
                                    fontSize: { xs: "0.72rem", sm: "0.78rem" },
                                    mb: 1,
                                    overflow: "hidden",
                                    textOverflow: "ellipsis",
                                    display: "-webkit-box",
                                    WebkitLineClamp: 1,
                                    WebkitBoxOrient: "vertical",
                                }}
                            >
                                {data.description}
                            </Typography>
                        )}
                    </Box>

                    {/* Pricing & Add to Cart Action */}
                    <Box
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            flexWrap: "wrap",
                            gap: 0.6,
                            pt: { xs: 1, sm: 1.5 },
                            borderTop: `1px dashed ${alpha(primaryColor, 0.2)}`,
                            mt: { xs: 1, sm: 1.5 },
                        }}
                    >
                        <Box sx={{ minWidth: 0 }}>
                            <Typography
                                variant="subtitle1"
                                sx={{
                                    fontWeight: 900,
                                    color: primaryColor,
                                    fontSize: { xs: "0.86rem", sm: "0.98rem", md: "1.08rem" },
                                    lineHeight: 1.15,
                                    letterSpacing: "-0.01em",
                                    whiteSpace: "nowrap",
                                }}
                            >
                                {formatPrice(data.price)}
                            </Typography>
                            {data.strikePrice && (
                                <Typography
                                    variant="caption"
                                    sx={{
                                        color: "#94A3B8",
                                        textDecoration: "line-through",
                                        fontSize: { xs: "0.68rem", sm: "0.75rem" },
                                        fontWeight: 500,
                                        whiteSpace: "nowrap",
                                        display: "block",
                                    }}
                                >
                                    {formatPrice(data.strikePrice)}
                                </Typography>
                            )}
                        </Box>

                        {isQuotation ? (
                            <Button
                                size="small"
                                variant="contained"
                                startIcon={<RequestQuoteOutlined sx={{ fontSize: { xs: 14, sm: 16 } }} />}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    if (state.handleQuickViewOpen) {
                                        state.handleQuickViewOpen("quotation");
                                    } else {
                                        state.handleRequestQuotation?.();
                                    }
                                }}
                                sx={{
                                    borderRadius: "50px",
                                    minWidth: { xs: 32, sm: "auto" },
                                    px: { xs: 1.2, sm: 1.8 },
                                    py: { xs: 0.5, sm: 0.7 },
                                    fontSize: { xs: "0.7rem", sm: "0.76rem" },
                                    fontWeight: 700,
                                    textTransform: "none",
                                    color: "#FFFFFF",
                                    background: `linear-gradient(135deg, ${primaryColor} 0%, ${accentColor} 100%)`,
                                    boxShadow: `0 4px 12px ${alpha(primaryColor, 0.25)}`,
                                    transition: "all 0.25s ease",
                                    "&:hover": {
                                        background: `linear-gradient(135deg, ${accentColor} 0%, ${primaryColor} 100%)`,
                                        boxShadow: `0 6px 16px ${alpha(primaryColor, 0.35)}`,
                                        transform: "translateY(-1px)",
                                    },
                                }}
                            >
                                Quote
                            </Button>
                        ) : (
                            <Button
                                size="small"
                                variant="contained"
                                startIcon={<ShoppingBagOutlined sx={{ fontSize: { xs: 14, sm: 16 } }} />}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    if (state.handleQuickViewOpen) {
                                        state.handleQuickViewOpen("cart");
                                    } else {
                                        state.toggleCart?.();
                                    }
                                }}
                                sx={{
                                    borderRadius: "50px",
                                    minWidth: { xs: 32, sm: "auto" },
                                    px: { xs: 1.3, sm: 2 },
                                    py: { xs: 0.5, sm: 0.7 },
                                    fontSize: { xs: "0.7rem", sm: "0.76rem" },
                                    fontWeight: 700,
                                    textTransform: "none",
                                    color: "#FFFFFF",
                                    background: `linear-gradient(135deg, ${primaryColor} 0%, ${accentColor} 100%)`,
                                    boxShadow: `0 4px 12px ${alpha(primaryColor, 0.25)}`,
                                    transition: "all 0.25s ease",
                                    "&:hover": {
                                        background: `linear-gradient(135deg, ${accentColor} 0%, ${primaryColor} 100%)`,
                                        boxShadow: `0 6px 16px ${alpha(primaryColor, 0.35)}`,
                                        transform: "translateY(-1px)",
                                    },
                                }}
                            >
                                Add
                            </Button>
                        )}
                    </Box>
                </CardContent>
            </Card>
        </>
    );
};

ProductCardModern.propTypes = ProductCardViewProps;

export default ProductCardModern;
