/* eslint-disable react/prop-types */
import { Box, Button, Card, CardContent, CardMedia, IconButton, Typography } from "@mui/material";
import { Check, Favorite, FavoriteBorder, RequestQuoteOutlined, ShoppingBagOutlined } from "@mui/icons-material";
import PropTypes from "prop-types";
import { ProductCardViewProps } from "../ProductCard.type.js";
import useFormatPrice from "@/hooks/useShopCurrency.js";

const GoldButton = ({ children, primaryColor, sx = {}, ...props }) => (
    <Button
        {...props}
        variant="outlined"
        sx={{
            borderColor: primaryColor,
            color: primaryColor,
            fontSize: "10px",
            px: 3,
            py: 1,
            textTransform: "uppercase",
            letterSpacing: 1,
            borderRadius: 0,
            "&:hover": {
                borderColor: primaryColor,
                backgroundColor: `${primaryColor}14`,
            },
            ...sx,
        }}
    >
        {children}
    </Button>
);

GoldButton.propTypes = {
    children: PropTypes.node,
    primaryColor: PropTypes.string,
    sx: PropTypes.object,
};

const ProductCardBlack = ({ card, ui, onClick }) => {
    const data = card || {};
    const formatPrice = useFormatPrice(data.currency);
    const state = ui || {};
    const themeConfig = state.themeConfig || {};
    const primaryColor = state.primaryColor || themeConfig?.colors?.primary?.main || "#C9A84C";
    const handleClick = onClick || state.handleCardClick;

    const isOutOfStock = data.stockCount != null && Number(data.stockCount) <= 0;
    const isQuotation = Boolean(data.isQuotationEnable);
    const isInCart = Boolean(state.isInCart);

    const badgeText = data.strikePrice
        ? (state.formattedDiscount || "SALE")
        : data.discount
        ? (state.formattedDiscount || `${data.discount}${data.discountType ? ` ${data.discountType}` : "% OFF"}`)
        : data.badgeLabel || (data.isNewProduct ? "NEW" : null);

    const handleAddToCart = (event) => {
        event.stopPropagation();
        if (isOutOfStock) return;
        if (isQuotation) {
            if (state.handleQuickViewOpen) {
                state.handleQuickViewOpen("quotation");
            } else {
                state.handleRequestQuotation?.();
            }
        } else {
            if (state.handleQuickViewOpen) {
                state.handleQuickViewOpen("cart");
            } else {
                state.toggleCart?.();
            }
        }
    };

    return (
        <Card
            elevation={0}
            sx={{
                height: "100%",
                borderRadius: 0,
                overflow: "hidden",
                border: "1px solid rgba(255,255,255,0.16)",
                bgcolor: "#111",
                color: "#fff",
                display: "flex",
                flexDirection: "column",
                transition: "all 0.3s ease",
                "&:hover": {
                    borderColor: primaryColor,
                    boxShadow: `0 8px 24px ${primaryColor}20`,
                },
            }}
            onMouseEnter={state.handleMouseEnter}
            onMouseLeave={state.handleMouseLeave}
        >
            <Box
                onClick={() => handleClick?.()}
                sx={{
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    cursor: "pointer",
                }}
            >
                <Box sx={{ position: "relative", overflow: "hidden", bgcolor: "#222", aspectRatio: "1 / 1" }}>
                    {badgeText && (
                        <Box
                            sx={{
                                position: "absolute",
                                top: 10,
                                left: 10,
                                zIndex: 2,
                                bgcolor: "rgba(10, 10, 10, 0.88)",
                                color: primaryColor,
                                border: `1px solid ${primaryColor}`,
                                fontSize: "10px",
                                fontWeight: 700,
                                letterSpacing: "0.08em",
                                px: 1,
                                py: 0.3,
                                textTransform: "uppercase",
                            }}
                        >
                            {badgeText}
                        </Box>
                    )}

                    <IconButton
                        size="small"
                        onClick={(e) => {
                            e.stopPropagation();
                            state.handleWishListToggle?.();
                        }}
                        sx={{
                            position: "absolute",
                            top: 8,
                            right: 8,
                            zIndex: 2,
                            bgcolor: "rgba(15, 15, 15, 0.75)",
                            color: state.isInWishList ? "#EF4444" : "rgba(255, 255, 255, 0.75)",
                            border: "1px solid rgba(255, 255, 255, 0.15)",
                            p: 0.6,
                            borderRadius: "4px",
                            transition: "all 0.2s ease",
                            "&:hover": {
                                bgcolor: "rgba(0, 0, 0, 0.95)",
                                color: state.isInWishList ? "#EF4444" : primaryColor,
                                borderColor: primaryColor,
                            },
                        }}
                    >
                        {state.isInWishList ? (
                            <Favorite sx={{ fontSize: 16 }} />
                        ) : (
                            <FavoriteBorder sx={{ fontSize: 16 }} />
                        )}
                    </IconButton>

                    <Box
                        sx={{
                            position: "absolute",
                            inset: 0,
                            background: `linear-gradient(to bottom, transparent, ${primaryColor}0d)`,
                            opacity: 0,
                            transition: "opacity 0.3s ease",
                            "&:hover": { opacity: 1 },
                        }}
                    />
                    <CardMedia
                        component="img"
                        image={state.displayImageSrc}
                        alt={data.title || "Product image"}
                        loading="lazy"
                        onLoad={state.handleImageLoad}
                        onError={state.handleImageError}
                        sx={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                            transition: "transform 0.7s ease",
                            "&:hover": { transform: "scale(1.05)" },
                        }}
                    />
                </Box>

                <CardContent sx={{ textAlign: "center", pt: 2, pb: 2.5, flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                    <Box>
                        <Typography variant="h6" component="h3" sx={{ fontFamily: "serif", fontSize: { xs: "1.1rem", md: "1.25rem" }, mb: 0.5, color: "#fff" }}>
                            {data.title}
                        </Typography>

                        <Typography variant="body2" sx={{ mb: 2 }}>
                            {data.oldPrice ? (
                                <Box component="span" sx={{ textDecoration: "line-through", color: "rgba(255,255,255,0.6)", mr: 1 }}>
                                    {formatPrice(data.oldPrice)}
                                </Box>
                            ) : null}
                            <Box component="span" sx={{ color: primaryColor, fontWeight: 700 }}>
                                {formatPrice(data.price)}
                            </Box>
                        </Typography>
                    </Box>

                    <Box sx={{ mt: "auto" }}>
                        <GoldButton
                            primaryColor={primaryColor}
                            disabled={isOutOfStock}
                            startIcon={
                                isQuotation ? (
                                    <RequestQuoteOutlined sx={{ fontSize: "15px !important" }} />
                                ) : isInCart ? (
                                    <Check sx={{ fontSize: "15px !important" }} />
                                ) : (
                                    <ShoppingBagOutlined sx={{ fontSize: "15px !important" }} />
                                )
                            }
                            onClick={handleAddToCart}
                            sx={{
                                width: "100%",
                                maxWidth: 200,
                                mx: "auto",
                                py: 0.9,
                                fontSize: "10px",
                                fontWeight: 700,
                                letterSpacing: "0.12em",
                                border: `1px solid ${isOutOfStock ? "rgba(255,255,255,0.2)" : primaryColor}`,
                                color: isOutOfStock
                                    ? "rgba(255,255,255,0.4)"
                                    : isInCart
                                    ? "#000"
                                    : primaryColor,
                                bgcolor: isInCart ? primaryColor : "transparent",
                                transition: "all 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
                                "&:hover": isOutOfStock
                                    ? {}
                                    : {
                                        borderColor: primaryColor,
                                        bgcolor: primaryColor,
                                        color: "#000",
                                        boxShadow: `0 4px 16px ${primaryColor}40`,
                                        transform: "translateY(-1px)",
                                    },
                                "&.Mui-disabled": {
                                    borderColor: "rgba(255,255,255,0.15)",
                                    color: "rgba(255,255,255,0.35)",
                                },
                            }}
                        >
                            {isOutOfStock
                                ? "Out of Stock"
                                : isQuotation
                                ? "Request Quote"
                                : isInCart
                                ? "In Cart"
                                : "Add to Cart"}
                        </GoldButton>
                    </Box>
                </CardContent>
            </Box>
        </Card>
    );
};

ProductCardBlack.propTypes = ProductCardViewProps;

export default ProductCardBlack;
