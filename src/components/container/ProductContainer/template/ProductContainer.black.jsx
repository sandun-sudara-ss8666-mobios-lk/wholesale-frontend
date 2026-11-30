import React from "react";
import {Box, Button, Grid, Skeleton, Typography} from "@mui/material";
import ArrowForwardIosRoundedIcon from "@mui/icons-material/ArrowForwardIosRounded";
import {Link} from "@/lib/router";
import {ProductContainerTemplateProps} from "../ProductContainer.type.js";
import {useThemeConfig} from "../../../../context/themeHooks.js";
import ProductCard from "../../../hot-card/ProductCards/ProductCard/index.jsx";
import DefaultProductImage from "../../../../assets/img/ShopBuddyProduct.png";
import {calculateDiscountedPrice, calculateStrikePrice} from "../../../../utils/priceCalculations.js";

const ProductContainerBlack = ({title, type, limit, requestParams = {}, fetchProducts, products, loading, viewAllLink}) => {
    const {themeConfig} = useThemeConfig();
    console.log(products, 'products')

    if (!loading && products.length === 0) {
        return null;
    }

    return (
        <Box marginY={'1rem'}>
            <Box
                sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    flexWrap: "wrap",
                    gap: 1,
                    marginBottom: "1rem",
                }}
            >
                <Typography sx={{ fontSize: { xs: "16px", sm: "18px", md: "24px" }, color: "goldenrod", fontWeight: "700", textTransform: "capitalize" }}>
                    {title}
                </Typography>
                {viewAllLink && (
                    <Button
                        component={Link}
                        to={viewAllLink}
                        state={requestParams}
                        size="small"
                        endIcon={<ArrowForwardIosRoundedIcon sx={{fontSize: "0.75rem !important"}}/>}
                        sx={{
                            ml: "auto",
                            minWidth: "auto",
                            px: {xs: 0.75, sm: 1.25},
                            color: themeConfig.colors.primary.main || "goldenrod",
                            fontSize: {xs: 12, sm: 13},
                            fontWeight: 700,
                            textTransform: "none",
                            whiteSpace: "nowrap",
                        }}
                    >
                        View all
                    </Button>
                )}
            </Box>

            <Grid container spacing={2}>
                {loading
                    ? Array.from({length: limit}).map((_, index) => (
                        <Grid
                            item
                            xs={6}
                            sm={4}
                            md={3}
                            lg={2}
                            xl={2}
                            key={index}
                        >
                            <Skeleton
                                variant="rectangular"
                                sx={{
                                    height: {xs: 200, sm: 240, lg: 240},
                                    borderRadius: "10px",
                                    backgroundColor: themeConfig.colors.background.neutral,
                                }}
                            />
                        </Grid>
                    ))
                    : products.length > 0
                        ? products.map((product) => {
                            const combinationId = product.combination?.[0]?.id || null;
                            const shopName = product.shop?.name || "";
                            const isWishList = product?.isWishList;

                            return (
                                <Grid
                                    item
                                    xs={6}
                                    sm={4}
                                    md={3}
                                    lg={2}
                                    xl={2}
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
                                                ? calculateStrikePrice(product.unit_price, product.tax || 0, product.tax_type || "", product.tax_model || "")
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
                        })
                        : null
                }
            </Grid>
        </Box>
    );
};

ProductContainerBlack.propTypes = ProductContainerTemplateProps;

export default ProductContainerBlack;

