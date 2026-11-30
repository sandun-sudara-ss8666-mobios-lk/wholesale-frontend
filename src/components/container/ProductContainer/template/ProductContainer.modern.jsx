import React from "react";
import { alpha, Box, Button, Grid, Skeleton, Typography } from "@mui/material";
import { ArrowForward } from "@mui/icons-material";
import { Link } from "@/lib/router";
import DefaultProductImage from "../../../../assets/img/ShopBuddyProduct.png";
import { calculateDiscountedPrice, calculateStrikePrice } from "../../../../utils/priceCalculations.js";
import { useThemeConfig } from "../../../../context/themeHooks.js";
import ProductCard from "../../../hot-card/ProductCards/ProductCard/index.jsx";
import { ProductContainerTemplateProps } from "../ProductContainer.type.js";

function ProductContainerModern({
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
    const primaryColor = palette?.primary || themeConfig?.colors?.primary?.main || "#0EA5E9";
    const accentColor = palette?.accent || themeConfig?.colors?.accent?.main || "#0369A1";

    if (!loading && (!products || products.length === 0)) {
        return null;
    }

    return (
        <Box component="section" sx={{ mb: { xs: 3.5, md: 5 } }}>
            {/* Modern Section Header */}
            <Box
                sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 1.5,
                    mb: 2.5,
                    pb: 1.5,
                    borderBottom: "1.5px solid rgba(226, 232, 240, 0.7)",
                }}
            >
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.2 }}>
                    {/* Modern Squircle Accent Pill */}
                    <Box
                        sx={{
                            width: 6,
                            height: 24,
                            borderRadius: "4px",
                            background: `linear-gradient(180deg, ${primaryColor} 0%, ${accentColor} 100%)`,
                        }}
                    />
                    <Typography
                        variant="h5"
                        sx={{
                            fontWeight: 900,
                            letterSpacing: "-0.02em",
                            color: "#0F172A",
                            fontSize: { xs: "1.25rem", sm: "1.5rem" },
                        }}
                    >
                        {title || "Catalog Section"}
                    </Typography>
                </Box>

                {/* Modern Pill View All Button */}
                {viewAllLink && (
                    <Button
                        component={Link}
                        to={viewAllLink}
                        state={requestParams}
                        size="small"
                        endIcon={<ArrowForward sx={{ fontSize: 16 }} />}
                        sx={{
                            borderRadius: "50px",
                            px: 2.2,
                            py: 0.6,
                            fontSize: "0.82rem",
                            fontWeight: 700,
                            color: primaryColor,
                            bgcolor: alpha(primaryColor, 0.08),
                            textTransform: "none",
                            transition: "all 0.25s ease",
                            "&:hover": {
                                bgcolor: alpha(primaryColor, 0.16),
                                transform: "translateX(2px)",
                            },
                        }}
                    >
                        View All
                    </Button>
                )}
            </Box>

            {/* Product Grid */}
            <Box sx={{ width: "100%" }}>
                <Grid container spacing={{ xs: 2, sm: 2.5, md: 3 }} alignItems="stretch">
                    {loading
                        ? Array.from({ length: limit || 4 }).map((_, index) => (
                            <Grid
                                item
                                xs={6}
                                sm={smallMedium || 6}
                                md={medium || 4}
                                lg={large || 3}
                                xl={extraLarge || large || 3}
                                key={index}
                            >
                                <Skeleton
                                    variant="rectangular"
                                    sx={{
                                        height: { xs: 280, sm: 340 },
                                        borderRadius: "22px",
                                        backgroundColor: "rgba(226, 232, 240, 0.6)",
                                    }}
                                />
                            </Grid>
                        ))
                        : products.map((product) => {
                            const combinationId = product.combination?.[0]?.id || null;
                            const shopName = product.shop?.name || "";
                            const isWishList = product?.isWishList;

                            return (
                                <Grid
                                    item
                                    xs={6}
                                    sm={smallMedium || 6}
                                    md={medium || 4}
                                    lg={large || 3}
                                    xl={extraLarge || large || 3}
                                    key={product.id}
                                    sx={{ display: "flex" }}
                                >
                                    <ProductCard product={product} source_pricing={product.source_pricing}
                                        productImg={
                                            product.thumbnail
                                                ? `${process.env.NEXT_PUBLIC_BASE_URL}/media/${product.thumbnail}?type=brand`
                                                : DefaultProductImage
                                        }
                                        productTitle={product.name || "No Title"}
                                        productDescription={product.short_description || ""}
                                        price={calculateDiscountedPrice(
                                            product.unit_price,
                                            product.discount_type || "",
                                            product.discount,
                                            product.tax || 0,
                                            product.tax_type || "",
                                            product.tax_model || ""
                                        )}
                                        strikePrice={
                                            product.discount
                                                ? calculateStrikePrice(
                                                    product.unit_price,
                                                    product.tax || 0,
                                                    product.tax_type || "",
                                                    product.tax_model || ""
                                                )
                                                : null
                                        }
                                        discount={product.discount || ""}
                                        hoverImage={
                                            product.brand?.image
                                                ? `${process.env.NEXT_PUBLIC_BASE_URL}/media/${product.brand?.image}?type=brand`
                                                : DefaultProductImage
                                        }
                                        discount_type={product.discount_type || ""}
                                        isWishList={product.isWishList || ""}
                                        slug={product.slug}
                                        id={product.id}
                                        brandName={product.brand?.name || "No Brand"}
                                        soldCount={product.order_count}
                                        stockCount={product.current_stock}
                                        combinationId={combinationId}
                                        shopName={shopName}
                                        isWishlist={isWishList}
                                        moq={product.minimum_order_qty}
                                        isQuotationEnable={product.is_quotation_enabled}
                                        isNewProduct={product.is_new_product}
                                        BadgeLable={product.badge_label}
                                        verified={product.shop?.vendor?.is_verified === "Y"}
                                        productType={product.product_type?.name || "Physical"}
                                    />
                                </Grid>
                            );
                        })}
                </Grid>
            </Box>
        </Box>
    );
}

ProductContainerModern.propTypes = ProductContainerTemplateProps;

export default ProductContainerModern;
