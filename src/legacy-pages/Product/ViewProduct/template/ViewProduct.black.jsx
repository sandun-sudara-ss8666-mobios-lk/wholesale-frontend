import PropTypes from "prop-types";
import {Link} from "@/lib/router";
import {Box, Breadcrumbs, Button, Container, Grid, Stack, Typography} from "@mui/material";
import {CalendarClock, MapPin, Truck} from "lucide-react";
import LoadingSpinner from "../../../../components/loading-animation/LoadingSpinner.jsx";
import ProductImages from "../../../../components/product_images/ProductImages";
import ProductDescription from "../../../../components/product-description/ProductDescription.jsx";
import CustomerReview from "../../../../components/product-description/CustomerReview.jsx";
import Specifications from "../../../../components/product-description/Specifications.jsx";
import LoginModal from "../../../Auth/components/LoginModal.jsx";
import ProductContainer from "../../../../components/container/ProductContainer/index.jsx";
import useFormatPrice from "@/hooks/useShopCurrency.js";
import {ViewProductTemplateProps} from "../ViewProduct.type.js";

const productTabs = ["Description", "Customer Reviews", "Specifications"];

const DeliveryRow = ({icon: Icon, label, value, accent, accentColor}) => (
    <Box
        sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 2,
            py: 1.5,
            borderBottom: "1px solid rgba(255,255,255,0.10)",
            "&:last-of-type": {borderBottom: 0},
        }}
    >
        <Box sx={{display: "flex", alignItems: "center", gap: 1.5, color: "rgba(255,255,255,0.62)", fontSize: 14}}>
            <Icon size={16} color={accentColor}/>
            {label}
        </Box>
        <Typography sx={{fontSize: 14, color: accent ? accentColor : "rgba(255,255,255,0.86)"}}>
            {value}
        </Typography>
    </Box>
);

const EleganceDeliveryCard = ({deliveryProps, accent}) => {
  const formatPrice = useFormatPrice();
    const shippingText = deliveryProps?.is_shipping_available
        ? deliveryProps?.freeShiping
            ? "Free"
            : formatPrice(deliveryProps?.shippingCost || 0)
        : "Unavailable";
    const pickupText = deliveryProps?.is_pickup_available ? "Free" : "Unavailable";
    const daysText = deliveryProps?.shippingDays ? `${deliveryProps.shippingDays} day(s)` : "Contact vendor";

    return (
        <Box
            sx={{
                border: `1px solid ${accent}55`,
                backgroundColor: "rgba(255,255,255,0.055)",
                p: 3,
            }}
        >
            <Typography
                sx={{
                    fontFamily: "Georgia, serif",
                    fontSize: 22,
                    mb: 1.5,
                    color: accent,
                    letterSpacing: 0.3,
                }}
            >
                Delivery Options
            </Typography>
            <DeliveryRow icon={Truck} label="Shipping Available" value={shippingText} accentColor={accent}/>
            <DeliveryRow icon={MapPin} label="Pickup Available" value={pickupText} accent={deliveryProps?.is_pickup_available} accentColor={accent}/>
            <DeliveryRow icon={CalendarClock} label="Estimated Delivery" value={daysText} accentColor={accent}/>
        </Box>
    );
};

const RelatedTags = ({tags, accent}) => (
    <Box sx={{mt: 4, pt: 3, borderTop: "1px solid rgba(255,255,255,0.12)", display: "flex", flexWrap: "wrap", gap: 1.5, alignItems: "center"}}>
        <Typography sx={{fontFamily: "Georgia, serif", color: accent, fontSize: 17, mr: 1}}>
            Related Tags:
        </Typography>
        {tags.filter(Boolean).map((tag) => (
            <Box
                key={tag}
                sx={{
                    border: "1px solid rgba(255,255,255,0.14)",
                    color: "rgba(255,255,255,0.72)",
                    px: 1.75,
                    py: 0.75,
                    fontSize: 12,
                    letterSpacing: "0.12em",
                    textTransform: "uppercase",
                }}
            >
                {tag}
            </Box>
        ))}
    </Box>
);

const ViewProductBlack = ({
    product,
    productSlug,
    productId,
    reviews,
    errorMessage,
    activeTab,
    pageContent,
    pageLoading,
    token,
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
    if (pageLoading) return <LoadingSpinner/>;
    if (!product) return <h2>Product not found</h2>;

    const effectiveVendorId =
        navigationVendorId ||
        vendorId ||
        product?.shop?.vendor?.id ||
        product?.vendor_id ||
        product?.vendor?.id ||
        product?.shop?.vendor_id ||
        null;

    const accent = themeConfig?.colors?.primary?.main || "#c9a45c";
    const accentDark = themeConfig?.colors?.primary?.dark || accent;
    const pageBg = "#070706";
    const panelBg = "rgba(18,17,15,0.74)";
    const borderColor = "rgba(255,255,255,0.12)";

    const createButtons = (direction = {xs: "column", sm: "row"}) => (
        <Stack direction={direction} spacing={1.5} sx={{width: "100%"}}>
            <Button
                variant="outlined"
                fullWidth
                onClick={onAddToCart}
                sx={{
                    minWidth: 0,
                    py: 1.45,
                    borderRadius: 0,
                    color: accent,
                    border: `1px solid ${accent}aa`,
                    fontWeight: 800,
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    "&:hover": {
                        border: `1px solid ${accent}`,
                        backgroundColor: `${accent}18`,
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
                    minWidth: 0,
                    py: 1.45,
                    borderRadius: 0,
                    backgroundColor: accent,
                    color: "#11100d",
                    fontWeight: 900,
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    boxShadow: "none",
                    "&:hover": {
                        backgroundColor: accentDark,
                        boxShadow: "none",
                    },
                }}
            >
                {pageContent?.buyNowBtnText}
            </Button>
        </Stack>
    );

    const visibleTabs = productTabs.filter((tab) => {
        if (tab === "Description" && product?.description?.length === 0) return false;
        if (tab === "Customer Reviews" && reviews?.length === 0) return false;
        if (tab === "Specifications" && product?.specifications?.length === 0) return false;
        return product?.description || product?.specifications || reviews?.length > 0;
    });

    const relatedTags = [
        product?.name,
        product?.category?.name,
        product?.product_type?.name,
        product?.shop?.name,
    ];

    return (
        <Box
            sx={{
                minHeight: "100vh",
                background: `radial-gradient(circle at top left, ${accent}20 0, transparent 34%), linear-gradient(135deg, ${pageBg} 0%, #12110f 58%, #050504 100%)`,
                color: "rgba(255,255,255,0.88)",
                pb: 8,
            }}
        >
            <Container maxWidth="xl" sx={{pt: {xs: 3, md: 5}}}>
                <Box sx={{mb: {xs: 5, md: 7}}}>
                    <Breadcrumbs
                        aria-label="breadcrumb"
                        sx={{
                            mb: 2,
                            color: "rgba(255,255,255,0.58)",
                            fontSize: 13,
                            letterSpacing: "0.16em",
                            textTransform: "uppercase",
                            "& .MuiBreadcrumbs-separator": {color: "rgba(255,255,255,0.28)"},
                        }}
                    >
                        <Link to={`/`} style={{textDecoration: "none", color: "inherit"}}>
                            Home
                        </Link>
                        <Typography sx={{color: accent, fontSize: 13, letterSpacing: "0.16em"}}>
                            {product?.category?.name || product?.name}
                        </Typography>
                    </Breadcrumbs>
                    <Typography sx={{color: accent, fontSize: 12, letterSpacing: "0.32em", textTransform: "uppercase", mb: 1.5}}>
                        {product?.category?.name || "Featured Product"}
                    </Typography>
                    <Typography
                        component="h1"
                        sx={{
                            fontFamily: "Georgia, serif",
                            fontSize: {xs: 36, md: 56},
                            lineHeight: 1.02,
                            color: "#fff",
                            maxWidth: 900,
                        }}
                    >
                        {product?.name}
                    </Typography>
                </Box>

                <Grid container spacing={{xs: 4, lg: 6}} alignItems="flex-start">
                    <Grid item xs={12} lg={9}>
                        <Box
                            sx={{
                                border: `1px solid ${borderColor}`,
                                backgroundColor: panelBg,
                                backdropFilter: "blur(18px)",
                                p: {xs: 2, md: 3},
                                boxShadow: "0 30px 90px rgba(0,0,0,0.36)",
                                "& .MuiTypography-root": {color: "inherit"},
                                "& .MuiChip-root": {
                                    borderRadius: 0,
                                    backgroundColor: "rgba(255,255,255,0.06)",
                                    color: "rgba(255,255,255,0.78)",
                                },
                                "& input": {
                                    color: "#fff",
                                },
                            }}
                        >
                            <ProductImages {...productImageProps} buttons={createButtons()}/>
                        </Box>
                    </Grid>

                    <Grid item xs={12} lg={3}>
                        <Stack spacing={3} sx={{position: {lg: "sticky"}, top: {lg: 28}}}>
                            <Box
                                sx={{
                                    border: `1px solid ${borderColor}`,
                                    backgroundColor: "rgba(255,255,255,0.045)",
                                    p: 2.5,
                                }}
                            >
                                {createButtons({xs: "column"})}
                                {errorMessage && (
                                    <Typography
                                        color="error"
                                        sx={{
                                            fontSize: 12,
                                            mt: 1.5,
                                            textAlign: "center",
                                            fontWeight: 700,
                                            p: 1,
                                            backgroundColor: "rgba(255,255,255,0.08)",
                                        }}
                                    >
                                        {errorMessage}
                                    </Typography>
                                )}
                            </Box>
                            <EleganceDeliveryCard deliveryProps={deliveryProps} accent={accent}/>
                        </Stack>
                    </Grid>
                </Grid>

                <Box sx={{mt: {xs: 6, md: 8}, pb: 4}}>
                    <Box sx={{display: "flex", gap: {xs: 2.5, md: 4}, borderBottom: `1px solid ${borderColor}`, overflowX: "auto"}}>
                        {visibleTabs.map((tab) => (
                            <Button
                                key={tab}
                                onClick={() => onActiveTabChange(tab)}
                                sx={{
                                    position: "relative",
                                    minWidth: "max-content",
                                    pb: 1.5,
                                    px: 0,
                                    borderRadius: 0,
                                    color: activeTab === tab ? accent : "rgba(255,255,255,0.54)",
                                    fontSize: 12,
                                    letterSpacing: "0.24em",
                                    textTransform: "uppercase",
                                    "&:hover": {backgroundColor: "transparent", color: activeTab === tab ? accent : "rgba(255,255,255,0.82)"},
                                    "&::after": activeTab === tab ? {
                                        content: '""',
                                        position: "absolute",
                                        left: 0,
                                        right: 0,
                                        bottom: -1,
                                        height: "1px",
                                        backgroundColor: accent,
                                    } : {},
                                }}
                            >
                                {tab}
                            </Button>
                        ))}
                    </Box>

                    <Box sx={{py: 4}}>
                        <Box
                            sx={{
                                maxWidth: activeTab === "Specifications" ? "100%" : 900,
                                color: "rgba(255,255,255,0.72)",
                                border: `1px solid ${borderColor}`,
                                backgroundColor: "rgba(18,17,15,0.58)",
                                p: {xs: 2, md: 3},
                                "& .MuiCard-root, & .MuiPaper-root": {
                                    backgroundColor: "rgba(18,17,15,0.84)",
                                    color: "rgba(255,255,255,0.78)",
                                    borderColor: "rgba(255,255,255,0.12)",
                                },
                                "& .MuiTypography-root": {color: "rgba(255,255,255,0.78)"},
                                "& h1, & h2, & h3, & h4, & h5, & h6": {color: "#fff"},
                                "& p, & span, & li, & td, & div": {color: "rgba(255,255,255,0.72)", lineHeight: 1.8},
                                "& table": {backgroundColor: "transparent", color: "rgba(255,255,255,0.72)"},
                                "& tr": {borderColor: "rgba(255,255,255,0.12)"},
                                "& a": {color: accent},
                            }}
                        >
                            {children || (
                                <>
                                    {activeTab === "Description" && <ProductDescription product={product}/>}
                                    {activeTab === "Customer Reviews" && <CustomerReview reviews={reviews}/>}
                                    {activeTab === "Specifications" && <Specifications product={product}/>}
                                </>
                            )}
                        </Box>
                        {activeTab === "Description" && <RelatedTags tags={relatedTags} accent={accent}/>} 
                    </Box>
                </Box>

                <LoginModal open={isModalOpen} onClose={onModalClose}/>

                {token && token !== "undefined" && (
                    <Box mt={4} sx={{width: "100%"}}>
                        <ProductContainer
                            title="JUST FOR YOU"
                            limit={getPageLimit()}
                            type="JUST_FOR_YOU"
                            requestParams={{
                                category_id: categoryId,
                                vendor_id: effectiveVendorId,
                                product_id: productId,
                            }}
                            viewAllLink={`/categories/${slug || "default-slug"}/${categoryId || "default-id"}`}
                        />
                    </Box>
                )}

                {token && token !== "undefined" && (
                    <Box mt={4} sx={{width: "100%"}}>
                        <ProductContainer
                            title="RECOMMENDED PRODUCTS"
                            limit={getPageLimit()}
                            type="RECOMMENDED_PRODUCTS"
                            requestParams={{
                                category_id: categoryId,
                                vendor_id: effectiveVendorId,
                                product_id: productId,
                            }}
                            viewAllLink={`/categories/${slug || "default-slug"}/${categoryId || "default-id"}`}
                        />
                    </Box>
                )}
            </Container>
        </Box>
    );
};

DeliveryRow.propTypes = {
    icon: PropTypes.elementType.isRequired,
    label: PropTypes.string.isRequired,
    value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    accent: PropTypes.bool,
    accentColor: PropTypes.string.isRequired,
};
EleganceDeliveryCard.propTypes = {
    deliveryProps: PropTypes.shape({
        freeShiping: PropTypes.bool,
        is_pickup_available: PropTypes.bool,
        is_shipping_available: PropTypes.bool,
        shippingCost: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
        shippingDays: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    }),
    accent: PropTypes.string.isRequired,
};
RelatedTags.propTypes = {
    tags: PropTypes.arrayOf(PropTypes.string),
    accent: PropTypes.string.isRequired,
};
ViewProductBlack.propTypes = ViewProductTemplateProps;

export default ViewProductBlack;
