import React from "react";
import {
    Alert,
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
    Typography,
} from "@mui/material";
import { Favorite, FavoriteBorder, ShoppingCart } from "@mui/icons-material";
import { ProductCardViewProps } from "../ProductCard.type.js";
import useFormatPrice from "@/hooks/useShopCurrency.js";

const ProductCardClassic = ({ card, ui, onClick }) => {
    const data = card || {};
    const formatPrice = useFormatPrice(data.currency);
    const state = ui || {};
    const handleClick = onClick || state.handleCardClick;
    const themeConfig = state.themeConfig || {};
    const palette = themeConfig?.palette || themeConfig?.selectedPalette;
    const primaryColor = palette?.primary || state.primaryColor || themeConfig?.colors?.primary?.main || "#1E40AF";

    // Format display badge (e.g. "Rs 2900/-" or "-20%")
    const badgeText = data.strikePrice
        ? `${formatPrice(data.strikePrice)}/-`
        : data.discount
            ? (state.formattedDiscount || `${data.discount}${data.discountType ? ` ${data.discountType}` : "% OFF"}`)
            : data.badgeLabel || null;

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
                    sx={{ width: "100%", backgroundColor: "#FFFFFF" }}
                >
                    {state.alertState?.message}
                </Alert>
            </Snackbar>

            <Card
                elevation={0}
                sx={{
                    width: "100%",
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    bgcolor: "#FFFFFF",
                    border: "1px solid #E2E8F0",
                    borderRadius: "14px",
                    overflow: "hidden",
                    position: "relative",
                    transition: "all 0.25s ease-in-out",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
                    cursor: "pointer",
                    "&:hover": {
                        borderColor: primaryColor,
                        boxShadow: `0 10px 25px -5px ${primaryColor}25`,
                        transform: "translateY(-3px)",
                    },
                }}
                onClick={() => handleClick?.()}
            >
                {/* Image Section */}
                <Box
                    sx={{
                        position: "relative",
                        width: "100%",
                        pt: "92%",
                        bgcolor: "#FFFFFF",
                        borderBottom: "1px solid #F1F5F9",
                    }}
                >
                    {/* Badge top-left */}
                    {badgeText && (
                        <Chip
                            label={badgeText}
                            size="small"
                            sx={{
                                position: "absolute",
                                top: 10,
                                left: 10,
                                zIndex: 2,
                                bgcolor: primaryColor,
                                color: "#FFFFFF",
                                fontWeight: 800,
                                fontSize: "0.72rem",
                                borderRadius: "6px",
                                height: 24,
                                boxShadow: "0 2px 6px rgba(0,0,0,0.12)",
                            }}
                        />
                    )}

                    {/* Wishlist Button top-right */}
                    <IconButton
                        size="small"
                        aria-label="Add to wishlist"
                        onClick={(e) => {
                            e.stopPropagation();
                            state.handleWishListToggle?.();
                        }}
                        sx={{
                            position: "absolute",
                            top: 10,
                            right: 10,
                            zIndex: 2,
                            bgcolor: "#FFFFFF",
                            color: state.isInWishList ? "#EF4444" : "#64748B",
                            width: 32,
                            height: 32,
                            border: "1px solid #E2E8F0",
                            boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
                            transition: "all 0.2s ease",
                            "&:hover": {
                                color: "#EF4444",
                                bgcolor: "#FFFFFF",
                                transform: "scale(1.08)",
                            },
                        }}
                    >
                        {state.isInWishList ? (
                            <Favorite sx={{ fontSize: 18, color: "#EF4444" }} />
                        ) : (
                            <FavoriteBorder sx={{ fontSize: 18 }} />
                        )}
                    </IconButton>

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
                            p: 2,
                            display: state.isImageLoaded ? "block" : "none",
                            transition: "transform 0.3s ease",
                            "&:hover": { transform: "scale(1.05)" },
                        }}
                    />
                </Box>

                {/* Content */}
                <CardContent
                    sx={{
                        p: 2,
                        flex: 1,
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                        "&:last-child": { pb: 2 },
                    }}
                >
                    <Box>
                        <Typography
                            variant="caption"
                            sx={{
                                color: "#94A3B8",
                                fontSize: "0.72rem",
                                fontWeight: 700,
                                textTransform: "uppercase",
                                letterSpacing: "0.05em",
                                display: "block",
                                mb: 0.5,
                            }}
                        >
                            {data.shopName || data.brandName || "GENERAL STORE"}
                        </Typography>

                        <Typography
                            variant="subtitle2"
                            sx={{
                                fontWeight: 700,
                                color: "#0F172A",
                                fontSize: "0.95rem",
                                lineHeight: 1.35,
                                display: "-webkit-box",
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: "vertical",
                                overflow: "hidden",
                                minHeight: 40,
                                mb: 1,
                            }}
                        >
                            {data.title || "Marketplace Product"}
                        </Typography>
                    </Box>

                    <Box sx={{ mt: "auto" }}>
                        {/* Price */}
                        <Box
                            sx={{
                                display: "flex",
                                alignItems: "baseline",
                                gap: 1,
                                mb: 1.5,
                                flexWrap: "nowrap",
                                overflow: "hidden",
                            }}
                        >
                            <Typography
                                variant="h6"
                                sx={{
                                    fontWeight: 800,
                                    color: "#0F172A",
                                    fontSize: "1.15rem",
                                    lineHeight: 1.2,
                                    whiteSpace: "nowrap",
                                    letterSpacing: "-0.01em",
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
                                        fontSize: "0.82rem",
                                        whiteSpace: "nowrap",
                                        fontWeight: 500,
                                    }}
                                >
                                    {formatPrice(data.strikePrice)}
                                </Typography>
                            )}
                        </Box>

                        {/* Add to Cart Button */}
                        <Button
                            fullWidth
                            variant="contained"
                            startIcon={<ShoppingCart sx={{ fontSize: 17 }} />}
                            onClick={(e) => {
                                e.stopPropagation();
                                if (state.handleQuickViewOpen) {
                                    state.handleQuickViewOpen("cart");
                                } else {
                                    handleClick?.();
                                }
                            }}
                            sx={{
                                bgcolor: primaryColor,
                                color: "#FFFFFF",
                                fontWeight: 700,
                                fontSize: "0.85rem",
                                textTransform: "none",
                                py: 0.9,
                                borderRadius: "8px",
                                boxShadow: "none",
                                transition: "all 0.2s ease",
                                "&:hover": {
                                    bgcolor: primaryColor,
                                    filter: "brightness(0.92)",
                                    boxShadow: `0 4px 12px ${primaryColor}35`,
                                },
                            }}
                        >
                            Add to Cart
                        </Button>
                    </Box>
                </CardContent>
            </Card>
        </>
    );
};

ProductCardClassic.propTypes = ProductCardViewProps;

export default ProductCardClassic;
