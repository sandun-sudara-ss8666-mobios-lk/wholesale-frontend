import React from "react";
import { Box, Button, Grid, Skeleton, Typography } from "@mui/material";
import { ArrowForward } from "@mui/icons-material";
import { Link } from "@/lib/router";
import DefaultProductImage from "../../../../assets/img/ShopBuddyProduct.png";
import { calculateDiscountedPrice, calculateStrikePrice } from "../../../../utils/priceCalculations.js";
import { useThemeConfig } from "../../../../context/themeHooks.js";
import ProductCard from "../../../hot-card/ProductCards/ProductCard/index.jsx";
import { ProductContainerTemplateProps } from "../ProductContainer.type.js";

function ProductContainerMinimalist({
    title,
    type,
    limit,
    requestParams = {},
    fetchProducts,
    products,
    loading,
    viewAllLink,
    smallMedium,
    medium,
    large,
    extraLarge,
}) {
    const { themeConfig } = useThemeConfig();
    const palette = themeConfig?.palette || themeConfig?.selectedPalette;
    const primaryColor = palette?.primary || themeConfig?.colors?.primary?.main || "#C48464";

    if (!loading && (!products || products.length === 0)) {
        return null;
    }

    return (
        <Box component="section" sx={{ mb: { xs: 4, md: 6 } }}>
            {/* Minimalist Editorial Section Header */}
            <Box
                sx={{
                    display: "flex",
                    flexDirection: { xs: "column", sm: "row" },
                    alignItems: { xs: "flex-start", sm: "flex-end" },
                    justifyContent: "space-between",
                    gap: 1.5,
                    mb: 3,
                    pb: 1.5,
                    borderBottom: "1px solid rgba(226, 218, 208, 0.4)",
                }}
            >
                <Box>
                    <Typography
                        variant="h4"
                        sx={{
                            fontWeight: 600,
                            fontSize: { xs: "1.45rem", sm: "1.85rem", md: "2.1rem" },
                            color: "#1F1B18",
                            fontFamily: "'Playfair Display', serif, sans-serif",
                            letterSpacing: "-0.01em",
                        }}
                    >
                        {title}
                    </Typography>
                </Box>

                {viewAllLink && (
                    <Button
                        component={Link}
                        to={viewAllLink}
                        endIcon={<ArrowForward sx={{ fontSize: 16 }} />}
                        sx={{
                            color: "#1F1B18",
                            textTransform: "none",
                            fontWeight: 500,
                            fontSize: "0.88rem",
                            letterSpacing: "0.02em",
                            transition: "all 0.2s ease",
                            "&:hover": {
                                color: primaryColor,
                                backgroundColor: "transparent",
                                transform: "translateX(3px)",
                            },
                        }}
                    >
                        Explore All
                    </Button>
                )}
            </Box>

            {/* Product Grid */}
            <Grid container spacing={{ xs: 2, sm: 2.5, md: 3 }} alignItems="stretch">
                {loading
                    ? Array.from(new Array(limit || 4)).map((_, index) => (
                        <Grid
                            item
                            xs={6}
                            sm={smallMedium || 4}
                            md={medium || 3}
                            lg={large || 2}
                            xl={extraLarge || large || 2}
                            key={`skeleton-${index}`}
                        >
                            <Box
                                sx={{
                                    p: 2,
                                    borderRadius: "26px",
                                    bgcolor: "#FFFFFF",
                                    border: "1px solid rgba(0,0,0,0.06)",
                                    height: "100%",
                                }}
                            >
                                <Skeleton variant="rounded" width="100%" height={170} sx={{ borderRadius: "18px" }} />
                                <Skeleton width="80%" height={24} sx={{ mt: 2 }} />
                                <Skeleton width="50%" height={20} />
                                <Skeleton width="40%" height={32} sx={{ mt: 1 }} />
                            </Box>
                        </Grid>
                    ))
                    : (products || []).slice(0, limit || products.length).map((product, index) => {
                        const defaultImgSrc = DefaultProductImage?.src || DefaultProductImage;
                        const calculatedDiscountedPrice = calculateDiscountedPrice(
                            product.unit_price,
                            product.discount_type || "",
                            product.discount,
                            product.tax || 0,
                            product.tax_type || "",
                            product.tax_model || ""
                        );
                        const calculatedStrikePrice = product.discount
                            ? calculateStrikePrice(product.unit_price, product.tax || 0, product.tax_type || "", product.tax_model || "")
                            : null;
                        const productImg = product.thumbnail
                            ? `${process.env.NEXT_PUBLIC_BASE_URL}/media/${product.thumbnail}?type=brand`
                            : defaultImgSrc;
                        const hoverImage = product.hoverImage
                            ? `${process.env.NEXT_PUBLIC_BASE_URL}/media/${product.hoverImage}?type=brand`
                            : product.thumbnail
                                ? `${process.env.NEXT_PUBLIC_BASE_URL}/media/${product.thumbnail}?type=brand`
                                : defaultImgSrc;

                        return (
                            <Grid
                                item
                                xs={6}
                                sm={smallMedium || 4}
                                md={medium || 3}
                                lg={large || 2}
                                xl={extraLarge || large || 2}
                                key={product.id || index}
                                sx={{ display: "flex" }}
                            >
                                <ProductCard  source_pricing={product.source_pricing}
                                    product={product}
                                    id={product.id}
                                    productTitle={product.name || "No Title"}
                                    productDescription={product.short_description || product.description || ""}
                                    productImg={productImg}
                                    hoverImage={hoverImage}
                                    price={calculatedDiscountedPrice}
                                    currentPrice={calculatedDiscountedPrice}
                                    strikePrice={calculatedStrikePrice}
                                    discount={product.discount || ""}
                                    discountType={product.discount_type || ""}
                                    brandName={product.brand?.name || ""}
                                    shopName={product.shop?.name || ""}
                                    productType={product.product_type?.name || "Physical"}
                                    stockCount={product.current_stock}
                                    soldCount={product.order_count}
                                    moq={product.minimum_order_qty}
                                    verified={product.shop?.vendor?.is_verified === "Y"}
                                    isNewProduct={product.is_new_product}
                                    isQuotationEnable={product.is_quotation_enabled}
                                    badgeLabel={product.badge_label || ""}
                                    isWishlist={product.isWishList}
                                    combinationId={product.combination_id}
                                    slug={product.slug}
                                    templateId={5}
                                />
                            </Grid>
                        );
                    })}
            </Grid>
        </Box>
    );
}

ProductContainerMinimalist.displayName = "ProductContainerMinimalist";
ProductContainerMinimalist.propTypes = ProductContainerTemplateProps;

export default ProductContainerMinimalist;
