import React from "react";
import { Box, Button, Grid, Skeleton, Typography } from "@mui/material";
import { ArrowForward } from "@mui/icons-material";
import { Link } from "@/lib/router";
import DefaultProductImage from "../../../../assets/img/ShopBuddyProduct.png";
import { calculateDiscountedPrice, calculateStrikePrice } from "../../../../utils/priceCalculations.js";
import { useThemeConfig } from "../../../../context/themeHooks.js";
import ProductCard from "../../../hot-card/ProductCards/ProductCard/index.jsx";
import { ProductContainerTemplateProps } from "../ProductContainer.type.js";

function ProductContainerClassic({
    title,
    type,
    limit,
    requestParams = {},
    fetchProducts,
    products,
    loading,
    viewAllLink,
    extraSmall,
    smallMedium,
    medium,
    large,
    extraLarge,
}) {
    const { themeConfig } = useThemeConfig();
    const palette = themeConfig?.palette || themeConfig?.selectedPalette;
    const primaryColor = palette?.primary || themeConfig?.colors?.primary?.main || "#1E40AF";

    if (!loading && (!products || products.length === 0)) {
        return null;
    }

    return (
        <Box component="section" sx={{ mb: { xs: 3, md: 4 } }}>
            {/* Classic Retail Section Header */}
            <Box
                sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 1.5,
                    mb: 2,
                    pb: 1,
                    borderBottom: `2px solid ${primaryColor}`,
                }}
            >
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.2 }}>
                    {/* Left Solid Accent Bar */}
                    <Box
                        sx={{
                            width: 5,
                            height: 24,
                            bgcolor: primaryColor,
                            borderRadius: "3px",
                        }}
                    />
                    <Typography
                        variant="h6"
                        sx={{
                            fontWeight: 800,
                            color: "#0F172A",
                            fontSize: { xs: "1.05rem", md: "1.25rem" },
                            letterSpacing: "-0.01em",
                            textTransform: "uppercase",
                        }}
                    >
                        {title || "Catalog Section"}
                    </Typography>
                </Box>

                {/* Classic "View All" link */}
                {viewAllLink && (
                    <Button
                        component={Link}
                        to={viewAllLink}
                        state={requestParams}
                        size="small"
                        endIcon={<ArrowForward sx={{ fontSize: 15 }} />}
                        sx={{
                            color: primaryColor,
                            fontWeight: 700,
                            fontSize: "0.9rem",
                            textTransform: "none",
                            "&:hover": { bgcolor: `${primaryColor}10` },
                        }}
                    >
                        View All
                    </Button>
                )}
            </Box>

            {/* White Box Container matching preview panel */}
            <Box
                sx={{
                    borderRadius: "14px",
                    bgcolor: "#FFFFFF",
                    border: "1px solid #E2E8F0",
                    p: { xs: 1.5, sm: 2, md: 2.5 },
                    boxShadow: "0 2px 12px rgba(15, 23, 42, 0.04)",
                }}
            >
                <Grid container spacing={{ xs: 1.5, sm: 2, md: 2.5 }}>
                    {loading
                        ? Array.from({ length: limit || 4 }).map((_, index) => (
                            <Grid
                                item
                                xs={extraSmall || 6}
                                sm={smallMedium || 6}
                                md={medium || 4}
                                lg={large || 3}
                                xl={extraLarge || large || 3}
                                key={index}
                            >
                                <Skeleton
                                    variant="rectangular"
                                    sx={{
                                        height: { xs: 200, sm: 260, md: 340 },
                                        borderRadius: "12px",
                                        backgroundColor: "#F1F5F9",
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
                                    xs={extraSmall || 6}
                                    sm={smallMedium || 6}
                                    md={medium || 4}
                                    lg={large || 3}
                                    xl={extraLarge || large || 3}
                                    key={product.id}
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

ProductContainerClassic.propTypes = ProductContainerTemplateProps;

export default ProductContainerClassic;
