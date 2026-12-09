import { Alert, Box, Card, CardContent, CardMedia, Fab, Skeleton, Snackbar, Tooltip, Typography } from "@mui/material";
import { alpha } from "@mui/material/styles";
import { Heart } from "lucide-react";
import { AddShoppingCart as AddShoppingCartIcon } from "@mui/icons-material";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import { ProductCardViewProps } from "../ProductCard.type.js";
import useFormatPrice from "@/hooks/useShopCurrency.js";

const ProductCardDefault = ({ card, ui, onClick }) => {
    const data = card || {};
    const formatPrice = useFormatPrice(data.currency);
    const state = ui || {};
    const handleClick = onClick || state.handleCardClick;
    const themeConfig = state.themeConfig || {};
    const primary = state.primaryColor || "#1a73e8";
    const lighter = state.primaryLighter || "#ffffff";

    console.log('ss', state.displayImageSrc);

    return (
        <>
            <Snackbar
                open={Boolean(state.alertState?.open)}
                autoHideDuration={3000}
                onClose={state.handleCloseAlert}
                anchorOrigin={{ vertical: "top", horizontal: "right" }}
            >
                <Alert onClose={state.handleCloseAlert} severity={state.alertState?.severity || "success"} variant="outlined" sx={{ width: "100%", backgroundColor: themeConfig.colors.background.paper }}>
                    {state.alertState?.message}
                </Alert>
            </Snackbar>

            <Card
                sx={{
                    height: { sm: "300px", md: "315px", lg: "365px" },
                    cursor: "pointer",
                    boxShadow: themeConfig?.custom?.shadow?.z1 || "0 2px 8px rgba(0, 0, 0, 0.1)",
                    bgcolor: lighter,
                    borderRadius: "12px",
                    overflow: "hidden",
                    position: "relative",
                    "&:hover": {
                        boxShadow: themeConfig?.custom?.shadow?.z8 || "0 4px 16px rgba(0, 0, 0, 0.15)",
                        transform: "translateY(-2px)",
                        transition: "all 0.3s ease",
                    },
                }}
            >
                {!state.isImageLoaded && (
                    <Skeleton
                        variant="rectangular"
                        sx={{ height: { xs: 240 }, borderRadius: "10px", backgroundColor: themeConfig?.colors?.background?.neutral || "#f0f0f0" }}
                    />
                )}

                <Box onMouseMove={state.trackProductImagePointer} sx={{ ...state.productImageZoomSx, display: "flex", justifyContent: "center" }}>
                    <CardMedia
                        component="img"
                        sx={{
                            height: { xs: 200, sm: 220, lg: 260 },
                            width: "100%",
                            objectFit: "cover",
                            display: state.isImageLoaded ? "block" : "none",
                        }}
                        onClick={() => handleClick?.()}
                        onLoad={state.handleImageLoad}
                        onError={state.handleImageError}
                        onMouseEnter={state.handleMouseEnter}
                        onMouseLeave={state.handleMouseLeave}
                        src={state.displayImageSrc}
                        alt={data.title || "Product image"}
                    />
                </Box>

                <Box sx={{ position: "absolute", top: 8, left: 8, display: "flex", flexDirection: "column", gap: "4px" }}>
                    {data.discount != null && data.discount > 0 && (
                        <Box sx={{ backgroundColor: "error.main", color: "white", padding: "5px 10px", borderRadius: "5px", display: "block" }} onClick={() => handleClick?.()}>
                            <Typography sx={{ fontWeight: 700, fontSize: "12px" }}>{state.formattedDiscount || `${data.discount}${data.discountType ? ` ${data.discountType}` : ""}`}</Typography>
                        </Box>
                    )}

                    {data.badgeLabel && (
                        <Box sx={{ backgroundColor: data.badgeLabel === "NEW" ? "green" : "purple", color: "white", px: 1, py: 0.5, borderRadius: "5px", fontSize: "11px", fontWeight: 400, display: "inline-block", width: "fit-content" }} onClick={() => handleClick?.()}>
                            <Typography sx={{ fontWeight: 700, fontSize: "12px" }}>{data.badgeLabel}</Typography>
                        </Box>
                    )}
                </Box>

                <Box sx={{ position: "absolute", bottom: 16, left: "50%", transform: "translateX(-50%)", opacity: state.isHovered ? 1 : 0, transition: "opacity 0.3s ease-in-out", zIndex: 2 }} onMouseEnter={state.handleMouseEnter} onMouseLeave={state.handleMouseLeave}>
                    {/* hover actions managed in index */}
                </Box>

                <Box sx={{ position: "absolute", top: data.productType !== "Service" ? { xs: 100, lg: 160 } : { xs: 140, lg: 200 }, right: { xs: 7, md: 7 } }}>
                    <Fab
                        aria-label="Add to favorites"
                        onClick={state.handleWishListToggle}
                        sx={{ boxShadow: "none", width: "35px", height: "35px", backgroundColor: themeConfig?.colors?.background?.neutral || "#F3F3F3", "&:hover": { backgroundColor: themeConfig?.colors?.background?.neutral || "#F2F2F2" } }}
                    >
                        <Heart size={20} style={{ color: state.isInWishList ? primary : themeConfig?.colors?.text?.primary || "#000", fill: state.isInWishList ? primary : "none", cursor: "pointer", backgroundColor: "transparent", border: "none", transition: "all 0.3s ease-in-out" }} />
                    </Fab>
                </Box>

                {data.productType !== "Service" && (
                    <Box sx={{ position: "absolute", top: { xs: 140, lg: 200 }, right: 8 }}>
                        <Fab
                            aria-label="Add to cart"
                            onClick={() => state.handleQuickViewOpen?.("cart")}
                            sx={{ boxShadow: "none", width: "35px", height: "35px", backgroundColor: themeConfig?.colors?.background?.neutral || "#F3F3F3", "&:hover": { backgroundColor: themeConfig?.colors?.background?.neutral || "#F2F2F2" } }}
                        >
                            {state.isInCart ? <ShoppingCartIcon size={20} style={{ color: themeConfig?.colors?.text?.primary || "#000" }} /> : <AddShoppingCartIcon size={20} style={{ color: themeConfig?.colors?.text?.primary || "#000" }} />}
                        </Fab>
                    </Box>
                )}

                <CardContent sx={{ p: "8px", backgroundColor: themeConfig?.colors.secondary.main }} onClick={() => handleClick?.()} >
                    {state.isTitleTruncated ? (
                        <Tooltip title={data.title} arrow>
                            <Typography ref={state.titleRef} fontWeight="700" textAlign="start" sx={{ fontSize: "15px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} color={themeConfig?.colors?.text?.primary || "#000000"}>
                                {data.title}
                            </Typography>
                        </Tooltip>
                    ) : (
                        <Typography ref={state.titleRef} fontWeight="700" textAlign="start" sx={{ fontSize: "16px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} color={themeConfig?.colors?.text?.primary || "#000000"}>
                            {data.title}
                        </Typography>
                    )}

                    <Typography fontWeight="500" color="gray" variant="p" sx={{ display: { xs: "none", md: "block" } }}>
                        {data.description ? (data.description.length > 30 ? `${data.description.slice(0, 25)}...` : data.description) : ""}
                    </Typography>

                    <Box sx={{ display: "flex", gap: 1, mt: "2px", alignItems: { xs: "start", md: "center" } }}>
                        <Typography fontWeight="700" sx={{ fontSize: "16px", whiteSpace: "nowrap", color: primary, backgroundColor: alpha(primary, 0.08), px: 1, py: 0.25, borderRadius: "8px", lineHeight: 1.2, boxShadow: `inset 0 0 0 1px ${alpha(primary, 0.12)}` }}>
                            {formatPrice(data.price)}
                        </Typography>
                        {data.strikePrice ? (
                            <Typography fontWeight="500" color={alpha(themeConfig?.colors?.text?.secondary || "#666", 0.75)} sx={{ textDecoration: "line-through", fontSize: "11px", whiteSpace: "nowrap", display: { xs: "none", md: "block" }, alignSelf: "center" }}>
                                {formatPrice(data.strikePrice)}
                            </Typography>
                        ) : null}
                    </Box>

                    {data.moq ? (
                        <Box sx={{ display: "flex", gap: 1, color:"gray", mt: "2px", alignItems: { xs: "start", md: "center" } }}>
                            <Typography fontWeight="500" sx={{ fontSize: "13px", whiteSpace: "nowrap" }}>
                                Min. order:
                            </Typography>
                            <Typography fontWeight="500" color={themeConfig?.colors?.text?.disabled || "#AEAEAE"} sx={{ fontSize: "13px", whiteSpace: "nowrap" }}>
                                {data.moq}
                            </Typography>
                        </Box>
                    ) : null}
                </CardContent>
            </Card>
        </>
    );
};

ProductCardDefault.propTypes = ProductCardViewProps;

export default ProductCardDefault;
