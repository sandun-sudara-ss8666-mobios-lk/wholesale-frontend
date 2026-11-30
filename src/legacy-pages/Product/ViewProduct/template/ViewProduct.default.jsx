import { Link } from "@/lib/router";
import { Box, Breadcrumbs, Button, Container, Grid, Typography } from "@mui/material";
import LoadingSpinner from "../../../../components/loading-animation/LoadingSpinner.jsx";
import ProductImages from "../../../../components/product_images/ProductImages";
import DelivaryCard from "../../../../components/delivary-card/DelivaryCard.jsx";
import ProductDescription from "../../../../components/product-description/ProductDescription.jsx";
import CustomerReview from "../../../../components/product-description/CustomerReview.jsx";
import Specifications from "../../../../components/product-description/Specifications.jsx";
import LoginModal from "../../../Auth/components/LoginModal.jsx";
import ProductContainer from "../../../../components/container/ProductContainer/index.jsx";
import { ViewProductTemplateProps } from "../ViewProduct.type.js";
import { buildTypographySxFromSettings } from "@/utils/typographySettings.js";

const productTabs = ["Description", "Customer Reviews", "Specifications"];

const ViewProductDefault = ({
    product,
    productSlug,
    productId,
    reviews,
    errorMessage,
    activeTab,
    pageContent,
    pageLoading,
    token,
    theme,
    themeConfig,
    shopSlug,
    categoryId,
    slug,
    navigationVendorId,
    vendorId,
    productImageProps,
    deliveryProps,
    isModalOpen,
    getPageLimit,
    onModalClose,
    onActiveTabChange,
    onAddToCart,
    onBuyNow,
    children,
}) => {
    if (pageLoading) return <LoadingSpinner />;
    if (!product) return <h2>Product not found</h2>;

    const effectiveVendorId =
        navigationVendorId ||
        vendorId ||
        product?.shop?.vendor?.id ||
        null;

    const buttons = (
        <>
            <Button
                variant="outlined"
                fullWidth
                onClick={onAddToCart}
                sx={{
                    fontSize: "18px",
                    fontWeight: 600,
                    border: "2px solid ",
                    borderColor: theme.palette.primary.main,
                    color: theme.palette.primary.main,
                    "&:hover": {
                        border: `2px solid ${themeConfig.colors.primary.dark}`,
                        color: themeConfig.colors.primary.dark,
                        backgroundColor: themeConfig.colors.primary.lighter,
                    },
                }}
            >
                {pageContent?.addToCartBtnText}
            </Button>
            <Button
                variant="contained"
                fullWidth
                onClick={onBuyNow}
                sx={{
                    fontSize: "18px",
                    fontWeight: 600,
                    boxShadow: "none",
                    "&:hover": {
                        boxShadow: "none",
                        backgroundColor: theme.palette.primary.dark,
                    },
                }}
            >
                {pageContent?.buyNowBtnText}
            </Button>
        </>
    );

    const visibleTabs = productTabs.filter((tab) => {
        if (tab === "Description" && product?.description?.length === 0) return false;
        if (tab === "Customer Reviews" && reviews?.length === 0) return false;
        if (tab === "Specifications" && product?.specifications?.length === 0) return false;
        return product?.description && product?.specifications && reviews;
    });

    const titleTypographySx = buildTypographySxFromSettings(themeConfig.fonts?.header1, {
        fallbackColor: themeConfig.colors.text.primary,
        fallbackSize: "20px",
        fallbackWeight: 700,
        extra: { mt: 1 },
    });
    const subtitleTypographySx = buildTypographySxFromSettings(themeConfig.fonts?.header2, {
        fallbackColor: themeConfig.colors.text.primary,
        fallbackSize: "16px",
        fallbackWeight: 600,
        extra: { mt: 1 },
    });
    const h3titleTypographySx = buildTypographySxFromSettings(themeConfig.fonts?.header3, {
        fallbackColor: themeConfig.colors.text.secondary,
        fallbackSize: "14px",
        fallbackWeight: 500,
    });


    return (
        <Container maxWidth="xl" sx={{ py: 2 }}>
            <Grid container spacing={0}>
                <Grid item xs={12}>
                    <Breadcrumbs aria-label="breadcrumb" sx={{ mb: 3 }}>
                        <Link to={`/`} style={{ textDecoration: "none", color: "inherit" }}>
                            Home
                        </Link>
                        <Link
                            to={`/products/${productSlug}/${productId}`}
                            style={{ textDecoration: "none", color: "inherit" }}
                        >
                            <Typography>{product?.category?.name}</Typography>
                        </Link>
                    </Breadcrumbs>
                </Grid>

                <Grid item xs={12}>
                    <Grid container spacing={3} marginBottom={2}>
                        <Grid item xs={12} md={9}>
                            <ProductImages
                                {...productImageProps}
                                titleTypographySx={titleTypographySx}
                                subtitleTypographySx={subtitleTypographySx}
                                h3titleTypographySx={h3titleTypographySx}
                                buttons={buttons}
                            />

                            <Box
                                sx={{
                                    display: { md: "none", xs: "flex" },
                                    justifyContent: "center",
                                    alignItems: "center",
                                }}
                            />

                            <Box
                                sx={{
                                    display: { xs: "flex", md: "block" },
                                    gap: 5,
                                    overflowX: "auto",
                                    pt: 2,
                                    zIndex: 1,
                                    backgroundColor: themeConfig.colors.background.paper,
                                    mb: 2,
                                }}
                            >
                                <Box className="container">
                                    <Box sx={{ display: "flex", gap: 4 }}>
                                        {visibleTabs.map((tab) => (
                                            <Typography
                                                style={{
                                                    ...(subtitleTypographySx || {}),
                                                    cursor: "pointer",
                                                    color: activeTab === tab ? themeConfig.colors.primary.main : "black",
                                                }}
                                                className={activeTab === tab ? "tab active" : "tab"}
                                                key={tab}
                                                onClick={() => onActiveTabChange(tab)}
                                            >
                                                {tab}
                                            </Typography>
                                        ))}
                                    </Box>

                                    <Box className="content" sx={{ mt: 2 }}>
                                        {children || (
                                            <>
                                                {activeTab === "Description" && <ProductDescription product={product} />}
                                                {activeTab === "Customer Reviews" && <CustomerReview reviews={reviews} />}
                                                {activeTab === "Specifications" && <Specifications product={product} />}
                                            </>
                                        )}
                                    </Box>
                                </Box>
                            </Box>
                        </Grid>

                        <Grid item xs={12} md={3} sx={{ display: { xs: "none", md: "block" } }}>
                            <Box sx={{ my: 2 }}>
                                <DelivaryCard {...deliveryProps} />
                            </Box>

                            <Box sx={{ display: "flex", gap: 2, flexDirection: "column", mt: 2 }}>
                                {buttons}
                                {errorMessage && (
                                    <Typography
                                        color="error"
                                        sx={{
                                            fontSize: "12px",
                                            mt: 1,
                                            textAlign: "center",
                                            width: "100%",
                                            fontWeight: 500,
                                            padding: "4px 8px",
                                            backgroundColor: themeConfig.colors.background.neutral,
                                            borderRadius: "4px",
                                        }}
                                    >
                                        {errorMessage}
                                    </Typography>
                                )}
                            </Box>
                        </Grid>
                    </Grid>
                </Grid>

                <Grid item xs={12}>
                    <LoginModal open={isModalOpen} onClose={onModalClose} />

                    {token && token !== "undefined" && (
                        <Box mt={4} sx={{ width: "100%" }}>
                            <ProductContainer
                                title="JUST FOR YOU"
                                limit={getPageLimit()}
                                type="JUST_FOR_YOU"
                                requestParams={{ category_id: categoryId, vendor_id: effectiveVendorId, product_id: productId }}
                                viewAllLink={`/categories/${slug || "default-slug"}/${categoryId || "default-id"}`}
                            />
                        </Box>
                    )}

                    {token && token !== "undefined" && (
                        <Box mt={4} sx={{ width: "100%" }}>
                            <ProductContainer
                                title="RECOMMENDED PRODUCTS"
                                limit={getPageLimit()}
                                smallMedium={4}
                                medium={3}
                                large={2}
                                extraLarge={2}
                                type="RECOMMENDED_PRODUCTS"
                                requestParams={{ category_id: categoryId, vendor_id: effectiveVendorId, product_id: productId }}
                                viewAllLink={`/categories/${slug || "default-slug"}/${categoryId || "default-id"}`}
                            />
                        </Box>
                    )}
                </Grid>
            </Grid>
        </Container >
    );
};

ViewProductDefault.propTypes = ViewProductTemplateProps;

export default ViewProductDefault;
