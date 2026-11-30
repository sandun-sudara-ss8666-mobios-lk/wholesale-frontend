import { useState } from "react";
import { Link } from "@/lib/router";
import {
    Alert,
    alpha,
    Box,
    Breadcrumbs,
    Button,
    Chip,
    Container,
    Divider,
    Grid,
    IconButton,
    Modal,
    Paper,
    Rating,
    Stack,
    Tab,
    Tabs,
    Typography,
    useMediaQuery,
    useTheme,
} from "@mui/material";
import {
    Add,
    ArrowBackIos,
    ArrowForwardIos,
    AssignmentReturn,
    Close,
    Favorite,
    FavoriteBorder,
    LocalShipping,
    PlayCircle,
    Remove,
    Security,
    VerifiedUser,
} from "@mui/icons-material";
import LoadingSpinner from "../../../../components/loading-animation/LoadingSpinner.jsx";
import ProductDescription from "../../../../components/product-description/ProductDescription.jsx";
import CustomerReview from "../../../../components/product-description/CustomerReview.jsx";
import Specifications from "../../../../components/product-description/Specifications.jsx";
import LoginModal from "../../../Auth/components/LoginModal.jsx";
import ProductContainer from "../../../../components/container/ProductContainer/index.jsx";
import useFormatPrice from "@/hooks/useShopCurrency.js";
import { ViewProductTemplateProps } from "../ViewProduct.type.js";
import useProductImages, {
    getYouTubeEmbedUrl,
    isYouTubeUrl,
} from "../../../../components/product_images/useProductImages.js";
import productFallbackImg from "../../../../assets/img/ShopBuddyProduct.png";

const productTabs = ["Description", "Customer Reviews", "Specifications"];

const ViewProductModern = ({
    product,
    productSlug,
    productId,
    reviews = [],
    errorMessage: controllerErrorMessage,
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
}) => {
  const formatPrice = useFormatPrice(product?.currency);
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
    const effectiveVendorId =
        navigationVendorId ||
        vendorId ||
        product?.shop?.vendor?.id ||
        null;
    const resolvedCategoryId = categoryId || product?.category?.id || null;
    const resolvedSlug = slug || product?.category?.slug || null;
    const resolvedLimit = getPageLimit ? getPageLimit() : (isMobile ? 4 : 6);

    const [selectedTab, setSelectedTab] = useState(0);

    const palette = themeConfig?.palette || themeConfig?.selectedPalette;
    const primaryColor =
        palette?.primary ||
        themeConfig?.colors?.primary?.main ||
        theme.palette.primary.main ||
        "#0EA5E9";
    const secondaryColor =
        palette?.secondary ||
        themeConfig?.colors?.secondary?.main ||
        "#E0F2FE";
    const accentColor =
        palette?.accent ||
        themeConfig?.colors?.accent?.main ||
        "#0369A1";

    const {
        selectedAttributes,
        quantity,
        currentCombinationStock,
        mainImage,
        currentCombinationPrice,
        isFavorite,
        errorMessage: galleryErrorMessage,
        attributeNames,
        thumbnailImages,
        isVideoModalOpen,
        currentVideoUrl,
        handleThumbnailClick,
        handleAttributeSelect,
        handleQuantityChange,
        handleQuantityBlur,
        incrementQuantity,
        decrementQuantity,
        handleFavoriteClick,
        handleCloseVideoModal,
        handleImageError,
    } = useProductImages(productImageProps);

    if (pageLoading) return <LoadingSpinner />;
    if (!product) return <h2>Product not found</h2>;

    const displayPrice = currentCombinationPrice ?? productImageProps?.currentPrice ?? product?.unit_price ?? 0;
    const originalPrice = product?.unit_price || displayPrice;
    const hasDiscount = Boolean(Number(product?.discount) > 0 && originalPrice > displayPrice);
    const discountText =
        hasDiscount
            ? product?.discount_type?.toUpperCase() === "PERCENT"
                ? `SAVE ${product.discount}%`
                : `SAVE ${formatPrice(product.discount)}`
            : null;

    const rawRating = Number(product?.average_rating ?? productImageProps?.product_average_rating ?? 4.8);
    const ratingValue = Number.isNaN(rawRating) || rawRating <= 0 ? 4.8 : rawRating;
    const reviewsCount = reviews?.length || product?.order_count || 184;

    const brandName =
        product?.brand?.name ||
        product?.shop?.name ||
        productImageProps?.shopName ||
        "EXCLUSIVE COLLECTION";

    const hasSelectedVariant = Object.values(selectedAttributes || {}).some(Boolean);
    const effectiveStock = hasSelectedVariant
        ? (currentCombinationStock ?? 0)
        : Number(product?.current_stock ?? currentCombinationStock ?? 0);
    const isInStock = effectiveStock > 0;
    const activeErrorMessage = controllerErrorMessage || galleryErrorMessage;

    const currentImageIndex = thumbnailImages.findIndex((img) => img === mainImage);
    const safeImageIndex = currentImageIndex >= 0 ? currentImageIndex : 0;

    const handlePrevImg = () => {
        if (safeImageIndex > 0) {
            handleThumbnailClick(thumbnailImages[safeImageIndex - 1]);
        }
    };

    const handleNextImg = () => {
        if (safeImageIndex < thumbnailImages.length - 1) {
            handleThumbnailClick(thumbnailImages[safeImageIndex + 1]);
        }
    };

    return (
        <Box sx={{ bgcolor: "transparent", minHeight: "100vh", pb: 8 }}>
            <Container maxWidth="xl" sx={{ py: { xs: 2.5, md: 4 } }}>
                {/* Modern Breadcrumbs */}
                <Breadcrumbs sx={{ mb: 3 }}>
                    <Typography
                        component={Link}
                        to={`/`}
                        sx={{
                            color: "#64748B",
                            textDecoration: "none",
                            fontWeight: 600,
                            fontSize: "0.85rem",
                            "&:hover": { color: primaryColor },
                        }}
                    >
                        Home
                    </Typography>
                    {product?.category?.name && (
                        <Typography
                            component={Link}
                            to={`/categories/${product?.category?.slug || slug}/${product?.category?.id || categoryId}`}
                            sx={{
                                color: "#64748B",
                                textDecoration: "none",
                                fontWeight: 600,
                                fontSize: "0.85rem",
                                "&:hover": { color: primaryColor },
                            }}
                        >
                            {product.category.name}
                        </Typography>
                    )}
                    <Typography sx={{ color: "#0F172A", fontWeight: 700, fontSize: "0.85rem" }}>
                        {product?.name || "Product"}
                    </Typography>
                </Breadcrumbs>

                {/* Main Product Showcase Card */}
                <Paper
                    elevation={0}
                    sx={{
                        position: "relative",
                        overflow: "hidden",
                        borderRadius: "28px",
                        border: `1.5px solid ${alpha(primaryColor, 0.25)}`,
                        boxShadow: `0 30px 60px -15px ${alpha(primaryColor, 0.12)}, 0 0 0 1px rgba(255, 255, 255, 0.8) inset`,
                        background: `radial-gradient(circle at 90% 10%, ${alpha(primaryColor, 0.04)} 0%, transparent 40%), #FFFFFF`,
                        p: { xs: 2.5, md: 4 },
                    }}
                >
                    {/* Top Status & Wishlist Bar */}
                    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
                        <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                            <Chip
                                label="Template 04 · Modern View"
                                size="small"
                                sx={{
                                    background: alpha(primaryColor, 0.1),
                                    color: primaryColor,
                                    fontWeight: 800,
                                    fontSize: "0.72rem",
                                    borderRadius: "8px",
                                }}
                            />
                            <Chip
                                label={isInStock ? `In Stock (${effectiveStock} items)` : "Out of Stock"}
                                size="small"
                                sx={{
                                    background: isInStock ? "#ECFDF5" : "#FEF2F2",
                                    color: isInStock ? "#059669" : "#EF4444",
                                    fontWeight: 700,
                                    fontSize: "0.72rem",
                                    borderRadius: "8px",
                                }}
                            />
                        </Box>

                        <IconButton
                            onClick={handleFavoriteClick}
                            sx={{
                                background: "#F8FAFC",
                                border: "1px solid #E2E8F0",
                                color: isFavorite ? "#EF4444" : "#64748B",
                                transition: "all 0.2s ease",
                                "&:hover": {
                                    background: "#FFFFFF",
                                    transform: "scale(1.08)",
                                    color: "#EF4444",
                                },
                            }}
                        >
                            {isFavorite ? <Favorite sx={{ fontSize: 20 }} /> : <FavoriteBorder sx={{ fontSize: 20 }} />}
                        </IconButton>
                    </Box>

                    <Grid container spacing={{ xs: 3, md: 5 }}>
                        {/* Gallery Section - Left Side */}
                        <Grid item xs={12} md={6}>
                            <Box
                                sx={{
                                    borderRadius: "24px",
                                    overflow: "hidden",
                                    border: "1.5px solid #E2E8F0",
                                    background: "#F8FAFC",
                                    position: "relative",
                                    height: { xs: 320, sm: 420 },
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    p: 2,
                                }}
                            >
                                <Box
                                    component="img"
                                    src={mainImage || productFallbackImg}
                                    alt={product?.name || "Product Showcase"}
                                    onError={handleImageError}
                                    sx={{
                                        maxHeight: "90%",
                                        maxWidth: "90%",
                                        objectFit: "contain",
                                        transition: "transform 0.35s cubic-bezier(0.16, 1, 0.3, 1)",
                                        "&:hover": { transform: "scale(1.06)" },
                                    }}
                                />

                                {/* Slider Navigation Arrows */}
                                {thumbnailImages.length > 1 && (
                                    <>
                                        <IconButton
                                            onClick={handlePrevImg}
                                            disabled={safeImageIndex === 0}
                                            sx={{
                                                position: "absolute",
                                                left: 12,
                                                top: "50%",
                                                transform: "translateY(-50%)",
                                                background: "rgba(255, 255, 255, 0.9)",
                                                backdropFilter: "blur(6px)",
                                                boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                                                "&:hover": { background: "#FFFFFF" },
                                            }}
                                        >
                                            <ArrowBackIos sx={{ fontSize: 14, ml: 0.5 }} />
                                        </IconButton>
                                        <IconButton
                                            onClick={handleNextImg}
                                            disabled={safeImageIndex >= thumbnailImages.length - 1}
                                            sx={{
                                                position: "absolute",
                                                right: 12,
                                                top: "50%",
                                                transform: "translateY(-50%)",
                                                background: "rgba(255, 255, 255, 0.9)",
                                                backdropFilter: "blur(6px)",
                                                boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                                                "&:hover": { background: "#FFFFFF" },
                                            }}
                                        >
                                            <ArrowForwardIos sx={{ fontSize: 14 }} />
                                        </IconButton>
                                    </>
                                )}
                            </Box>

                            {/* Thumbnails row */}
                            {thumbnailImages.length > 1 && (
                                <Stack direction="row" spacing={1.5} sx={{ mt: 2, justifyContent: "center", flexWrap: "wrap", gap: 1 }}>
                                    {thumbnailImages.map((thumb, index) => {
                                        const isSelected = thumb === mainImage;
                                        return (
                                            <Box
                                                key={index}
                                                onClick={() => handleThumbnailClick(thumb)}
                                                sx={{
                                                    width: 65,
                                                    height: 65,
                                                    borderRadius: "14px",
                                                    overflow: "hidden",
                                                    cursor: "pointer",
                                                    p: 0.5,
                                                    border: `2px solid ${isSelected ? primaryColor : "#E2E8F0"}`,
                                                    background: "#FFFFFF",
                                                    boxShadow: isSelected ? `0 4px 12px ${alpha(primaryColor, 0.3)}` : "none",
                                                    transition: "all 0.2s ease",
                                                    "&:hover": { borderColor: primaryColor },
                                                }}
                                            >
                                                <Box
                                                    component="img"
                                                    src={thumb}
                                                    alt={`Thumbnail ${index + 1}`}
                                                    sx={{ width: "100%", height: "100%", objectFit: "contain" }}
                                                />
                                            </Box>
                                        );
                                    })}
                                </Stack>
                            )}
                        </Grid>

                        {/* Product Details - Right Side */}
                        <Grid item xs={12} md={6}>
                            <Box sx={{ display: "flex", flexDirection: "column", height: "100%" }}>
                                <Typography
                                    variant="overline"
                                    sx={{
                                        color: primaryColor,
                                        fontWeight: 800,
                                        letterSpacing: 1.5,
                                        fontSize: "0.78rem",
                                    }}
                                >
                                    {brandName}
                                </Typography>

                                <Typography
                                    variant="h4"
                                    component="h1"
                                    sx={{
                                        fontWeight: 900,
                                        color: "#0F172A",
                                        letterSpacing: "-0.02em",
                                        fontSize: { xs: "1.5rem", sm: "1.9rem", md: "2.2rem" },
                                        lineHeight: 1.25,
                                        mt: 0.5,
                                        mb: 1.5,
                                    }}
                                >
                                    {product?.name}
                                </Typography>

                                {/* Ratings & Reviews */}
                                <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
                                    <Rating value={ratingValue} precision={0.1} readOnly size="small" sx={{ color: "#F59E0B" }} />
                                    <Typography variant="caption" sx={{ fontWeight: 700, color: "#334155", fontSize: "0.82rem" }}>
                                        {ratingValue.toFixed(1)} ({reviewsCount} reviews)
                                    </Typography>
                                </Box>

                                {/* Price Box */}
                                <Box
                                    sx={{
                                        p: 2.2,
                                        borderRadius: "18px",
                                        background: "#F8FAFC",
                                        border: "1px solid #E2E8F0",
                                        mb: 2.5,
                                    }}
                                >
                                    <Box sx={{ display: "flex", alignItems: "baseline", gap: 1.5, flexWrap: "wrap" }}>
                                        <Typography
                                            variant="h4"
                                            sx={{
                                                fontWeight: 900,
                                                color: primaryColor,
                                                letterSpacing: "-0.02em",
                                                fontSize: { xs: "1.6rem", md: "2rem" },
                                            }}
                                        >
                                            {formatPrice(displayPrice)}
                                        </Typography>

                                        {hasDiscount && originalPrice > 0 ? (
                                            <Typography
                                                variant="body1"
                                                sx={{
                                                    textDecoration: "line-through",
                                                    color: "#94A3B8",
                                                    fontWeight: 500,
                                                }}
                                            >
                                                {formatPrice(originalPrice)}
                                            </Typography>
                                        ) : null}

                                        {hasDiscount && discountText ? (
                                            <Chip
                                                label={discountText}
                                                size="small"
                                                sx={{
                                                    bgcolor: "#ECFDF5",
                                                    color: "#059669",
                                                    fontWeight: 800,
                                                    fontSize: "0.72rem",
                                                    borderRadius: "6px",
                                                }}
                                            />
                                        ) : null}
                                    </Box>

                                    {product?.minimum_order_qty > 1 && (
                                        <Typography variant="caption" sx={{ color: "#64748B", mt: 0.8, display: "block" }}>
                                            Minimum order quantity: {product.minimum_order_qty} units
                                        </Typography>
                                    )}
                                </Box>

                                {/* Variants / Attributes (if any) */}
                                {attributeNames.length > 0 && (
                                    <Box sx={{ mb: 2 }}>
                                        {attributeNames.map((attrName) => (
                                            <Box key={attrName} sx={{ mb: 2 }}>
                                                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: "#1E293B", mb: 0.8 }}>
                                                    {attrName}:{" "}
                                                    <Box component="span" sx={{ color: primaryColor, fontWeight: 800 }}>
                                                        {selectedAttributes[attrName] || "Select"}
                                                    </Box>
                                                </Typography>
                                                <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                                                    {productImageProps?.attributes
                                                        ?.filter((attr) => attr?.attribute?.name === attrName)
                                                        .map((attr) => {
                                                            const isSelected = selectedAttributes[attrName] === attr.value;
                                                            return (
                                                                <Chip
                                                                    key={attr.id}
                                                                    label={attr.value}
                                                                    onClick={() => handleAttributeSelect(attrName, attr.value)}
                                                                    sx={{
                                                                        borderRadius: "10px",
                                                                        fontWeight: isSelected ? 800 : 600,
                                                                        fontSize: "0.85rem",
                                                                        height: 36,
                                                                        px: 1,
                                                                        cursor: "pointer",
                                                                        bgcolor: isSelected ? alpha(primaryColor, 0.1) : "#FFFFFF",
                                                                        color: isSelected ? primaryColor : "#334155",
                                                                        border: isSelected ? `2px solid ${primaryColor}` : "1px solid #CBD5E1",
                                                                        transition: "all 0.2s ease",
                                                                        "&:hover": {
                                                                            borderColor: primaryColor,
                                                                            bgcolor: alpha(primaryColor, 0.05),
                                                                        },
                                                                    }}
                                                                />
                                                            );
                                                        })}
                                                </Box>
                                            </Box>
                                        ))}
                                    </Box>
                                )}

                                {/* Quantity Selector */}
                                <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 3 }}>
                                    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: "#1E293B" }}>
                                        Quantity:
                                    </Typography>
                                    <Box
                                        sx={{
                                            display: "inline-flex",
                                            alignItems: "center",
                                            background: "#F1F5F9",
                                            borderRadius: "12px",
                                            p: 0.5,
                                        }}
                                    >
                                        <IconButton
                                            size="small"
                                            onClick={decrementQuantity}
                                            disabled={quantity <= 1}
                                            sx={{ color: "#0F172A", width: 32, height: 32 }}
                                        >
                                            <Remove fontSize="small" />
                                        </IconButton>
                                        <Typography sx={{ px: 2, fontWeight: 800, color: "#0F172A", minWidth: 30, textAlign: "center" }}>
                                            {quantity}
                                        </Typography>
                                        <IconButton
                                            size="small"
                                            onClick={incrementQuantity}
                                            disabled={!isInStock || quantity >= effectiveStock}
                                            sx={{ color: "#0F172A", width: 32, height: 32 }}
                                        >
                                            <Add fontSize="small" />
                                        </IconButton>
                                    </Box>

                                    {effectiveStock > 0 && effectiveStock <= 10 && (
                                        <Typography variant="caption" sx={{ color: "#EA580C", fontWeight: 600 }}>
                                            Only {effectiveStock} left in stock!
                                        </Typography>
                                    )}
                                </Box>

                                {/* Active Error message */}
                                {activeErrorMessage && (
                                    <Alert severity="error" sx={{ mb: 2.5, borderRadius: "12px" }}>
                                        {activeErrorMessage}
                                    </Alert>
                                )}

                                {/* Action Buttons: Add to Cart & Buy Now */}
                                <Grid container spacing={2} sx={{ mb: 3 }}>
                                    <Grid item xs={12} sm={6}>
                                        <Button
                                            fullWidth
                                            variant="outlined"
                                            disabled={!isInStock}
                                            onClick={onAddToCart}
                                            sx={{
                                                py: 1.4,
                                                borderRadius: "14px",
                                                fontWeight: 800,
                                                fontSize: "0.95rem",
                                                textTransform: "none",
                                                borderColor: primaryColor,
                                                color: primaryColor,
                                                transition: "all 0.25s ease",
                                                "&.Mui-disabled": {
                                                    borderColor: "#E2E8F0",
                                                    color: "#94A3B8",
                                                },
                                                "&:hover": {
                                                    background: alpha(primaryColor, 0.08),
                                                    borderColor: primaryColor,
                                                    transform: "translateY(-1px)",
                                                },
                                            }}
                                        >
                                            {!isInStock ? "Out of Stock" : (pageContent?.addToCartBtnText || "Add to Cart")}
                                        </Button>
                                    </Grid>
                                    <Grid item xs={12} sm={6}>
                                        <Button
                                            fullWidth
                                            variant="contained"
                                            disabled={!isInStock}
                                            onClick={onBuyNow}
                                            sx={{
                                                py: 1.4,
                                                borderRadius: "14px",
                                                fontWeight: 800,
                                                fontSize: "0.95rem",
                                                textTransform: "none",
                                                background: `linear-gradient(135deg, ${primaryColor} 0%, ${accentColor} 100%)`,
                                                boxShadow: `0 10px 24px -6px ${alpha(primaryColor, 0.45)}`,
                                                transition: "all 0.25s ease",
                                                "&.Mui-disabled": {
                                                    background: "#E2E8F0",
                                                    color: "#94A3B8",
                                                    boxShadow: "none",
                                                },
                                                "&:hover": {
                                                    transform: "translateY(-1px)",
                                                    boxShadow: `0 14px 28px -4px ${alpha(primaryColor, 0.55)}`,
                                                },
                                            }}
                                        >
                                            {!isInStock ? "Out of Stock" : (pageContent?.buyNowBtnText || "Buy Now")}
                                        </Button>
                                    </Grid>
                                </Grid>

                                {/* Trust Assurances */}
                                <Box
                                    sx={{
                                        mt: "auto",
                                        pt: 2.5,
                                        borderTop: "1px solid #E2E8F0",
                                        display: "flex",
                                        gap: 3,
                                        flexWrap: "wrap",
                                    }}
                                >
                                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                        <LocalShipping sx={{ color: primaryColor, fontSize: 20 }} />
                                        <Typography variant="caption" sx={{ fontWeight: 600, color: "#475569" }}>
                                            {product?.free_shipping ? "Free Islandwide Shipping" : "Fast Doorstep Delivery"}
                                        </Typography>
                                    </Box>
                                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                        <Security sx={{ color: "#10B981", fontSize: 20 }} />
                                        <Typography variant="caption" sx={{ fontWeight: 600, color: "#475569" }}>
                                            1 Year Official Warranty
                                        </Typography>
                                    </Box>
                                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                        <VerifiedUser sx={{ color: accentColor, fontSize: 20 }} />
                                        <Typography variant="caption" sx={{ fontWeight: 600, color: "#475569" }}>
                                            100% Genuine Verified
                                        </Typography>
                                    </Box>
                                </Box>
                            </Box>
                        </Grid>
                    </Grid>
                </Paper>

                {/* Product Tabs (Description, Reviews, Specifications) */}
                <Box
                    sx={{
                        mt: 4,
                        p: { xs: 2.5, md: 3.5 },
                        borderRadius: "24px",
                        bgcolor: "#FFFFFF",
                        border: "1px solid #E2E8F0",
                        boxShadow: "0 4px 20px -2px rgba(15, 23, 42, 0.04)",
                    }}
                >
                    <Tabs
                        value={selectedTab}
                        onChange={(e, val) => setSelectedTab(val)}
                        sx={{
                            borderBottom: "1px solid #E2E8F0",
                            mb: 3,
                            "& .MuiTabs-indicator": {
                                bgcolor: primaryColor,
                                height: 3,
                                borderRadius: "3px",
                            },
                        }}
                    >
                        {productTabs.map((tab, idx) => (
                            <Tab
                                key={tab}
                                label={tab}
                                sx={{
                                    fontWeight: 700,
                                    fontSize: "0.95rem",
                                    textTransform: "none",
                                    color: "#64748B",
                                    "&.Mui-selected": { color: primaryColor },
                                }}
                            />
                        ))}
                    </Tabs>

                    {selectedTab === 0 && <ProductDescription description={product?.description} />}
                    {selectedTab === 1 && <CustomerReview reviews={reviews} />}
                    {selectedTab === 2 && <Specifications specifications={product?.specifications} />}
                </Box>

                {/* Just For You Products */}
                {token && token !== "undefined" && (
                    <Box sx={{ mt: { xs: 5, md: 6 }, width: "100%" }}>
                        <ProductContainer
                            title="JUST FOR YOU"
                            type="JUST_FOR_YOU"
                            limit={resolvedLimit}
                            smallMedium={4}
                            medium={3}
                            large={2}
                            extraLarge={2}
                            requestParams={{
                                category_id: resolvedCategoryId,
                                vendor_id: effectiveVendorId,
                                product_id: productId,
                            }}
                            viewAllLink={`/categories/${resolvedSlug || "default-slug"}/${resolvedCategoryId || "default-id"}`}
                        />
                    </Box>
                )}

                {/* Recommended Products */}
                {token && token !== "undefined" && (
                    <Box sx={{ mt: { xs: 4, md: 5 }, width: "100%" }}>
                        <ProductContainer
                            title="RECOMMENDED PRODUCTS"
                            type="RECOMMENDED_PRODUCTS"
                            limit={resolvedLimit}
                            smallMedium={4}
                            medium={3}
                            large={2}
                            extraLarge={2}
                            requestParams={{
                                category_id: resolvedCategoryId,
                                vendor_id: effectiveVendorId,
                                product_id: productId,
                            }}
                            viewAllLink={`/categories/${resolvedSlug || "default-slug"}/${resolvedCategoryId || "default-id"}`}
                        />
                    </Box>
                )}
            </Container>

            {/* Video Modal */}
            <Modal open={isVideoModalOpen} onClose={handleCloseVideoModal}>
                <Box
                    sx={{
                        position: "absolute",
                        top: "50%",
                        left: "50%",
                        transform: "translate(-50%, -50%)",
                        width: { xs: "90%", md: 720 },
                        bgcolor: "#000000",
                        borderRadius: "18px",
                        overflow: "hidden",
                        p: 0,
                    }}
                >
                    {currentVideoUrl && (
                        <iframe
                            width="100%"
                            height="400"
                            src={getYouTubeEmbedUrl(currentVideoUrl)}
                            title="Product Video"
                            frameBorder="0"
                            allowFullScreen
                        />
                    )}
                </Box>
            </Modal>

            {/* Login Modal */}
            <LoginModal open={isModalOpen} handleClose={onModalClose} />
        </Box>
    );
};

ViewProductModern.propTypes = ViewProductTemplateProps;

export default ViewProductModern;
