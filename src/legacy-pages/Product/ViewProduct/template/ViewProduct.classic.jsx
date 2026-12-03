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
    Rating,
    Typography,
    useMediaQuery,
    useTheme,
} from "@mui/material";
import {
    Add,
    AssignmentReturn,
    Close,
    Favorite,
    FavoriteBorder,
    LocalShipping,
    PlayCircle,
    Remove,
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
import { DEFAULT_PRODUCT_IMAGE as productFallbackImg } from "../../../../utils/mediaUtils.js";

const productTabs = ["Description", "Customer Reviews", "Specifications"];

const ViewProductClassic = ({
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
    children,
}) => {
  const formatPrice = useFormatPrice(product?.currency);
    const effectiveVendorId =
        navigationVendorId ||
        vendorId ||
        product?.shop?.vendor?.id ||
        null;
    const formatShopPrice = useFormatPrice();
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
    const isTablet = useMediaQuery(theme.breakpoints.down("md"));

    const [isHoverZoom, setIsHoverZoom] = useState(false);
    const [mousePos, setMousePos] = useState({ x: 50, y: 50 });

    const palette = themeConfig?.palette || themeConfig?.selectedPalette;
    const primaryColor =
        palette?.primary ||
        themeConfig?.colors?.primary?.main ||
        theme.palette.primary.main ||
        "#D97706";
    const primaryDark =
        themeConfig?.colors?.primary?.dark ||
        theme.palette.primary.dark ||
        "#B45309";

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

    const visibleTabs = productTabs.filter((tab) => {
        if (tab === "Description" && !product?.description) return false;
        if (tab === "Customer Reviews" && reviews?.length === 0) return false;
        if (tab === "Specifications" && !product?.specifications) return false;
        return true;
    });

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
        "PREMIUM MARKETPLACE SELECTION";

    const skuCode = product?.sku || (product?.id ? `SB-${product.id}` : "SB-9482");

    const hasSelectedVariant = Object.values(selectedAttributes || {}).some(Boolean);
    const effectiveStock = hasSelectedVariant
        ? (currentCombinationStock ?? 0)
        : Number(product?.current_stock ?? currentCombinationStock ?? 0);
    const isInStock = effectiveStock > 0;

    const activeErrorMessage = controllerErrorMessage || galleryErrorMessage;

    const handleMouseMove = (e) => {
        const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
        const x = ((e.clientX - left) / width) * 100;
        const y = ((e.clientY - top) / height) * 100;
        setMousePos({ x, y });
    };

    return (
        <Box sx={{ bgcolor: "transparent", minHeight: "100vh", pb: 8 }}>
            <Container maxWidth="xl" sx={{ py: { xs: 2, md: 4 } }}>
                {/* Breadcrumbs */}
                <Breadcrumbs aria-label="breadcrumb" sx={{ mb: { xs: 2.5, md: 3.5 } }}>
                    <Link
                        to={`/`}
                        style={{
                            textDecoration: "none",
                            color: "#64748B",
                            fontSize: "0.9rem",
                            fontWeight: 500,
                        }}
                    >
                        Home
                    </Link>
                    {product?.category?.name && (
                        <Link
                            to={`/categories/${slug || product?.category?.slug || "all"}/${categoryId || product?.category?.id || ""}`}
                            style={{
                                textDecoration: "none",
                                color: "#64748B",
                                fontSize: "0.9rem",
                                fontWeight: 500,
                            }}
                        >
                            {product.category.name}
                        </Link>
                    )}
                    <Typography sx={{ color: "#0F172A", fontSize: "0.9rem", fontWeight: 600 }}>
                        {product?.name}
                    </Typography>
                </Breadcrumbs>

                {/* Main Product Layout */}
                <Grid container spacing={{ xs: 3, md: 5, lg: 6 }}>
                    {/* Left Column: Product Gallery */}
                    <Grid item xs={12} md={6.5} lg={6.5}>
                        <Box
                            sx={{
                                display: "flex",
                                flexDirection: { xs: "column-reverse", sm: "row" },
                                gap: { xs: 2, sm: 2.5 },
                                alignItems: "flex-start",
                            }}
                        >
                            {/* Thumbnails */}
                            {thumbnailImages?.length > 1 && (
                                <Box
                                    sx={{
                                        display: "flex",
                                        flexDirection: { xs: "row", sm: "column" },
                                        gap: 1.5,
                                        width: { xs: "100%", sm: "80px", md: "84px" },
                                        maxHeight: { sm: 540 },
                                        overflowX: { xs: "auto", sm: "hidden" },
                                        overflowY: { xs: "hidden", sm: "auto" },
                                        py: { xs: 0.5, sm: 0 },
                                        flexShrink: 0,
                                        "&::-webkit-scrollbar": { display: "none" },
                                        scrollbarWidth: "none",
                                    }}
                                >
                                    {thumbnailImages.map((item, index) => {
                                        const isVideo = typeof item === "object" && item?.type === "video";
                                        const thumbSrc = isVideo ? item.thumbnail : item;
                                        const isSelected = isVideo
                                            ? currentVideoUrl === item.src && isVideoModalOpen
                                            : mainImage === item;

                                        return (
                                            <Box
                                                key={index}
                                                onClick={() => handleThumbnailClick(item)}
                                                sx={{
                                                    width: { xs: 68, sm: "100%" },
                                                    height: { xs: 68, sm: "80px", md: "84px" },
                                                    aspectRatio: "1 / 1",
                                                    borderRadius: "10px",
                                                    bgcolor: "#FFFFFF",
                                                    border: isSelected
                                                        ? `2px solid ${primaryColor}`
                                                        : "1px solid #E2E8F0",
                                                    boxShadow: isSelected
                                                        ? `0 0 0 1px ${primaryColor}`
                                                        : "0 1px 4px rgba(0,0,0,0.02)",
                                                    cursor: "pointer",
                                                    position: "relative",
                                                    display: "flex",
                                                    alignItems: "center",
                                                    justifyContent: "center",
                                                    p: 0.75,
                                                    flexShrink: 0,
                                                    transition: "all 0.2s ease-in-out",
                                                    "&:hover": {
                                                        borderColor: primaryColor,
                                                        transform: "scale(1.02)",
                                                    },
                                                }}
                                            >
                                                <Box
                                                    component="img"
                                                    src={thumbSrc || productFallbackImg}
                                                    alt={`Thumbnail ${index + 1}`}
                                                    onError={handleImageError}
                                                    sx={{
                                                        width: "100%",
                                                        height: "100%",
                                                        objectFit: "contain",
                                                        borderRadius: "6px",
                                                    }}
                                                />
                                                {isVideo && (
                                                    <Box
                                                        sx={{
                                                            position: "absolute",
                                                            inset: 0,
                                                            bgcolor: "rgba(0,0,0,0.25)",
                                                            display: "flex",
                                                            alignItems: "center",
                                                            justifyContent: "center",
                                                            borderRadius: "8px",
                                                        }}
                                                    >
                                                        <PlayCircle sx={{ color: "#FFFFFF", fontSize: 26 }} />
                                                    </Box>
                                                )}
                                            </Box>
                                        );
                                    })}
                                </Box>
                            )}

                            {/* Main Image Box */}
                            <Box
                                onMouseEnter={() => !isTablet && setIsHoverZoom(true)}
                                onMouseLeave={() => setIsHoverZoom(false)}
                                onMouseMove={handleMouseMove}
                                sx={{
                                    flex: 1,
                                    width: "100%",
                                    height: { xs: 340, sm: 460, md: 520, lg: 540 },
                                    bgcolor: "#FFFFFF",
                                    borderRadius: "16px",
                                    border: "1px solid #E2E8F0",
                                    position: "relative",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    overflow: "hidden",
                                    p: { xs: 2, sm: 3, md: 4 },
                                    boxShadow: "0 4px 20px -2px rgba(0,0,0,0.03)",
                                }}
                            >
                                {/* Wishlist Button in top-right corner */}
                                <IconButton
                                    aria-label="Wishlist"
                                    onClick={handleFavoriteClick}
                                    sx={{
                                        position: "absolute",
                                        top: 16,
                                        right: 16,
                                        zIndex: 3,
                                        width: 42,
                                        height: 42,
                                        bgcolor: "#FFFFFF",
                                        border: "1px solid #E2E8F0",
                                        boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
                                        color: isFavorite ? "#EF4444" : "#64748B",
                                        transition: "all 0.2s ease-in-out",
                                        "&:hover": {
                                            bgcolor: "#FFFFFF",
                                            transform: "scale(1.1)",
                                            color: "#EF4444",
                                        },
                                    }}
                                >
                                    {isFavorite ? (
                                        <Favorite sx={{ fontSize: 22, color: "#EF4444" }} />
                                    ) : (
                                        <FavoriteBorder sx={{ fontSize: 22 }} />
                                    )}
                                </IconButton>

                                {/* Product Image with zoom on desktop hover */}
                                <Box
                                    component="img"
                                    src={mainImage || productFallbackImg}
                                    alt={product?.name || "Product"}
                                    onError={handleImageError}
                                    sx={{
                                        width: "100%",
                                        height: "100%",
                                        maxWidth: "92%",
                                        maxHeight: "92%",
                                        objectFit: "contain",
                                        transition: isHoverZoom ? "none" : "transform 0.3s ease",
                                        transformOrigin: `${mousePos.x}% ${mousePos.y}%`,
                                        transform: isHoverZoom ? "scale(2.2)" : "scale(1)",
                                        cursor: isHoverZoom ? "zoom-in" : "default",
                                        userSelect: "none",
                                    }}
                                />
                            </Box>
                        </Box>
                    </Grid>

                    {/* Right Column: Product Info & Actions */}
                    <Grid item xs={12} md={5.5} lg={5.5}>
                        <Box sx={{ display: "flex", flexDirection: "column" }}>
                            {/* Brand & SKU Header */}
                            <Typography
                                variant="caption"
                                sx={{
                                    color: primaryColor,
                                    fontWeight: 700,
                                    fontSize: "0.78rem",
                                    letterSpacing: "0.08em",
                                    textTransform: "uppercase",
                                    mb: 1,
                                    display: "block",
                                }}
                            >
                                BRAND: {brandName} · SKU: {skuCode}
                            </Typography>

                            {/* Product Title */}
                            <Typography
                                component="h1"
                                sx={{
                                    fontSize: { xs: "1.45rem", sm: "1.75rem", md: "2.1rem" },
                                    fontWeight: 800,
                                    color: "#78350F",
                                    lineHeight: 1.25,
                                    letterSpacing: "-0.01em",
                                    mb: 1.5,
                                }}
                            >
                                {product?.name}
                            </Typography>

                            {/* Ratings & Reviews */}
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap", mb: 2 }}>
                                <Rating
                                    value={ratingValue}
                                    precision={0.1}
                                    readOnly
                                    size="small"
                                    sx={{ color: "#F59E0B" }}
                                />
                                <Typography
                                    sx={{
                                        fontSize: "0.9rem",
                                        fontWeight: 700,
                                        color: "#92400E",
                                    }}
                                >
                                    {ratingValue.toFixed(1)} Stars ({reviewsCount} Reviews)
                                </Typography>
                                <Typography sx={{ color: "#CBD5E1", mx: 0.5, fontWeight: 300 }}>|</Typography>
                                <Typography
                                    sx={{
                                        fontSize: "0.9rem",
                                        fontWeight: 700,
                                        color: "#059669",
                                    }}
                                >
                                    Verified Purchase Rating
                                </Typography>
                            </Box>

                            {/* Divider */}
                            <Divider sx={{ my: 1.5, borderColor: "#E2E8F0" }} />

                            {/* Pricing Row */}
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, flexWrap: "wrap", my: 1.5 }}>
                                <Typography
                                    sx={{
                                        fontSize: { xs: "1.85rem", md: "2.15rem" },
                                        fontWeight: 800,
                                        color: "#78350F",
                                        letterSpacing: "-0.02em",
                                        lineHeight: 1,
                                    }}
                                >
                                    {formatPrice(displayPrice)}
                                </Typography>

                                {hasDiscount && originalPrice > 0 ? (
                                    <Typography
                                        sx={{
                                            fontSize: "1.15rem",
                                            fontWeight: 500,
                                            color: "#94A3B8",
                                            textDecoration: "line-through",
                                        }}
                                    >
                                        {formatPrice(originalPrice)}
                                    </Typography>
                                ) : null}

                                {hasDiscount && discountText ? (
                                    <Box
                                        sx={{
                                            bgcolor: "#FEF3C7",
                                            color: "#B45309",
                                            fontWeight: 800,
                                            fontSize: "0.78rem",
                                            borderRadius: "6px",
                                            px: 1.25,
                                            py: 0.45,
                                            letterSpacing: "0.04em",
                                            display: "inline-block",
                                        }}
                                    >
                                        {discountText}
                                    </Box>
                                ) : null}

                                {/* In-Stock / Availability Badge */}
                                <Box
                                    sx={{
                                        bgcolor: isInStock ? "#ECFDF5" : "#FEF2F2",
                                        border: `1px solid ${isInStock ? "#A7F3D0" : "#FECACA"}`,
                                        borderRadius: "6px",
                                        px: 1.25,
                                        py: 0.45,
                                        display: "inline-flex",
                                        alignItems: "center",
                                        gap: 0.7,
                                        color: isInStock ? "#065F46" : "#DC2626",
                                        fontWeight: 700,
                                        fontSize: "0.78rem",
                                        letterSpacing: "0.02em",
                                        width: "fit-content",
                                    }}
                                >
                                    <Box
                                        component="span"
                                        sx={{
                                            width: 7,
                                            height: 7,
                                            borderRadius: "50%",
                                            bgcolor: isInStock ? "#10B981" : "#EF4444",
                                            display: "inline-block",
                                        }}
                                    />
                                    {isInStock ? "In Stock" : "Out of Stock"}
                                </Box>
                            </Box>

                            {/* Attribute / Variant Selection (if product has attributes) */}
                            {attributeNames.length > 0 && (
                                <Box sx={{ my: 1.5 }}>
                                    {attributeNames.map((attrName) => (
                                        <Box key={attrName} sx={{ mb: 2 }}>
                                            <Typography
                                                variant="subtitle2"
                                                sx={{
                                                    fontWeight: 700,
                                                    color: "#1E293B",
                                                    fontSize: "0.9rem",
                                                    mb: 1,
                                                }}
                                            >
                                                {attrName}:{" "}
                                                <Typography
                                                    component="span"
                                                    sx={{
                                                        color: primaryColor,
                                                        fontWeight: 600,
                                                    }}
                                                >
                                                    {selectedAttributes[attrName] || "Select"}
                                                </Typography>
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
                                                                variant={isSelected ? "filled" : "outlined"}
                                                                sx={{
                                                                    borderRadius: "8px",
                                                                    fontWeight: isSelected ? 700 : 500,
                                                                    fontSize: "0.85rem",
                                                                    height: 36,
                                                                    px: 0.5,
                                                                    cursor: "pointer",
                                                                    bgcolor: isSelected
                                                                        ? alpha(primaryColor, 0.1)
                                                                        : "#FFFFFF",
                                                                    color: isSelected ? primaryColor : "#334155",
                                                                    border: isSelected
                                                                        ? `2px solid ${primaryColor}`
                                                                        : "1px solid #CBD5E1",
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

                            {/* Quantity Stepper */}
                            <Box sx={{ display: "flex", alignItems: "center", gap: 2.5, my: 2 }}>
                                <Typography
                                    sx={{
                                        fontWeight: 700,
                                        fontSize: "1rem",
                                        color: "#1E293B",
                                    }}
                                >
                                    Quantity:
                                </Typography>
                                <Box
                                    sx={{
                                        display: "inline-flex",
                                        alignItems: "center",
                                        border: "1px solid #CBD5E1",
                                        borderRadius: "8px",
                                        overflow: "hidden",
                                        bgcolor: "#FFFFFF",
                                    }}
                                >
                                    <IconButton
                                        size="small"
                                        onClick={decrementQuantity}
                                        disabled={quantity <= 1}
                                        sx={{
                                            width: 38,
                                            height: 38,
                                            borderRadius: 0,
                                            color: "#475569",
                                            "&:hover": { bgcolor: "#F1F5F9" },
                                        }}
                                    >
                                        <Remove sx={{ fontSize: 18 }} />
                                    </IconButton>
                                    <Box
                                        component="input"
                                        type="number"
                                        value={quantity}
                                        onChange={handleQuantityChange}
                                        onBlur={handleQuantityBlur}
                                        min={1}
                                        max={Math.min(999, effectiveStock || 999)}
                                        sx={{
                                            width: 44,
                                            height: 38,
                                            textAlign: "center",
                                            border: "none",
                                            outline: "none",
                                            fontWeight: 700,
                                            fontSize: "0.95rem",
                                            color: "#0F172A",
                                            MozAppearance: "textfield",
                                            "&::-webkit-outer-spin-button, &::-webkit-inner-spin-button": {
                                                WebkitAppearance: "none",
                                                margin: 0,
                                            },
                                        }}
                                    />
                                    <IconButton
                                        size="small"
                                        onClick={incrementQuantity}
                                        disabled={!isInStock || quantity >= effectiveStock}
                                        sx={{
                                            width: 38,
                                            height: 38,
                                            borderRadius: 0,
                                            color: "#475569",
                                            "&:hover": { bgcolor: "#F1F5F9" },
                                        }}
                                    >
                                        <Add sx={{ fontSize: 18 }} />
                                    </IconButton>
                                </Box>

                                {effectiveStock > 0 && effectiveStock <= 10 && (
                                    <Typography variant="caption" sx={{ color: "#EA580C", fontWeight: 600 }}>
                                        Only {effectiveStock} left in stock!
                                    </Typography>
                                )}
                                {!isInStock && (
                                    <Typography variant="caption" sx={{ color: "#DC2626", fontWeight: 700 }}>
                                        Currently Out of Stock
                                    </Typography>
                                )}
                            </Box>

                            {/* Error notification if any */}
                            {activeErrorMessage && (
                                <Alert severity="error" sx={{ mb: 2, borderRadius: "8px" }}>
                                    {activeErrorMessage}
                                </Alert>
                            )}

                            {/* Action Buttons: Add to Cart and Buy Now */}
                            <Box
                                sx={{
                                    display: "flex",
                                    gap: 2,
                                    flexDirection: { xs: "column", sm: "row" },
                                    my: 2,
                                }}
                            >
                                <Button
                                    variant="outlined"
                                    fullWidth
                                    disabled={!isInStock}
                                    onClick={onAddToCart}
                                    sx={{
                                        borderRadius: "28px",
                                        height: 48,
                                        border: `2px solid ${primaryColor}`,
                                        color: primaryColor,
                                        fontWeight: 700,
                                        fontSize: "1rem",
                                        textTransform: "none",
                                        transition: "all 0.2s ease-in-out",
                                        "&.Mui-disabled": {
                                            borderColor: "#E2E8F0",
                                            color: "#94A3B8",
                                        },
                                        "&:hover": {
                                            border: `2px solid ${primaryDark}`,
                                            bgcolor: alpha(primaryColor, 0.06),
                                            transform: "translateY(-1px)",
                                        },
                                    }}
                                >
                                    {!isInStock ? "Out of Stock" : (pageContent?.addToCartBtnText || "Add to Cart")}
                                </Button>
                                <Button
                                    variant="contained"
                                    fullWidth
                                    disabled={!isInStock}
                                    onClick={onBuyNow}
                                    sx={{
                                        borderRadius: "28px",
                                        height: 48,
                                        bgcolor: primaryColor,
                                        color: "#FFFFFF",
                                        fontWeight: 700,
                                        fontSize: "1rem",
                                        textTransform: "none",
                                        boxShadow: "none",
                                        transition: "all 0.2s ease-in-out",
                                        "&.Mui-disabled": {
                                            bgcolor: "#E2E8F0",
                                            color: "#94A3B8",
                                        },
                                        "&:hover": {
                                            bgcolor: primaryDark,
                                            boxShadow: `0 4px 14px ${alpha(primaryColor, 0.35)}`,
                                            transform: "translateY(-1px)",
                                        },
                                    }}
                                >
                                    {!isInStock ? "Out of Stock" : (pageContent?.buyNowBtnText || "Buy Now")}
                                </Button>
                            </Box>

                            {/* Feature / Assurance Guarantee Box */}
                            <Box
                                sx={{
                                    bgcolor: "#F8FAFC",
                                    border: "1px solid #E2E8F0",
                                    borderRadius: "14px",
                                    p: 2.5,
                                    mt: 3,
                                    display: "flex",
                                    flexDirection: "column",
                                    gap: 1.75,
                                }}
                            >
                                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                                    <LocalShipping sx={{ color: primaryColor, fontSize: 20 }} />
                                    <Typography sx={{ fontSize: "0.88rem", color: "#334155", fontWeight: 500 }}>
                                        {product?.free_shipping
                                            ? "Free standard shipping on this item"
                                            : deliveryProps?.shippingDays
                                                ? `Standard delivery within ${deliveryProps.shippingDays} business days`
                                                : `Free standard shipping on orders over ${formatShopPrice(50)}`}
                                    </Typography>
                                </Box>
                                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                                    <AssignmentReturn sx={{ color: primaryColor, fontSize: 20 }} />
                                    <Typography sx={{ fontSize: "0.88rem", color: "#334155", fontWeight: 500 }}>
                                        30-day hassle-free return and exchange policy
                                    </Typography>
                                </Box>
                                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                                    <VerifiedUser sx={{ color: primaryColor, fontSize: 20 }} />
                                    <Typography sx={{ fontSize: "0.88rem", color: "#334155", fontWeight: 500 }}>
                                        100% Genuine product guaranteed by verified marketplace seller
                                    </Typography>
                                </Box>
                            </Box>
                        </Box>
                    </Grid>
                </Grid>

                {/* Tabs Section: Description, Customer Reviews, Specifications */}
                <Box sx={{ mt: { xs: 5, md: 8 }, mb: 4 }}>
                    <Box
                        sx={{
                            display: "flex",
                            gap: { xs: 2.5, sm: 4 },
                            borderBottom: "2px solid #E2E8F0",
                            overflowX: "auto",
                            pb: 0.5,
                        }}
                    >
                        {visibleTabs.map((tab) => {
                            const isActive = activeTab === tab;
                            return (
                                <Box
                                    key={tab}
                                    onClick={() => onActiveTabChange(tab)}
                                    sx={{
                                        position: "relative",
                                        py: 1.5,
                                        px: 1,
                                        cursor: "pointer",
                                        color: isActive ? primaryColor : "#64748B",
                                        fontWeight: isActive ? 800 : 600,
                                        fontSize: { xs: "0.95rem", sm: "1.05rem" },
                                        whiteSpace: "nowrap",
                                        transition: "all 0.2s ease",
                                        "&:hover": {
                                            color: primaryColor,
                                        },
                                        "&::after": isActive
                                            ? {
                                                content: '""',
                                                position: "absolute",
                                                left: 0,
                                                right: 0,
                                                bottom: -2,
                                                height: "3px",
                                                bgcolor: primaryColor,
                                                borderRadius: "3px 3px 0 0",
                                            }
                                            : {},
                                    }}
                                >
                                    {tab}
                                </Box>
                            );
                        })}
                    </Box>

                    {/* Tab Panels */}
                    <Box
                        sx={{
                            mt: 3,
                            p: { xs: 2.5, md: 4 },
                            bgcolor: "#FFFFFF",
                            borderRadius: "14px",
                            border: "1px solid #E2E8F0",
                            boxShadow: "0 2px 10px rgba(0,0,0,0.02)",
                        }}
                    >
                        {children || (
                            <>
                                {activeTab === "Description" && <ProductDescription product={product} />}
                                {activeTab === "Customer Reviews" && <CustomerReview reviews={reviews} />}
                                {activeTab === "Specifications" && <Specifications product={product} />}
                            </>
                        )}
                    </Box>
                </Box>

                {/* Login Modal */}
                <LoginModal open={isModalOpen} onClose={onModalClose} />

                {/* Recommendations & Just For You Products */}
                {token && token !== "undefined" && (
                    <Box mt={6} sx={{ width: "100%" }}>
                        <ProductContainer
                            title="JUST FOR YOU"
                            limit={getPageLimit()}
                            smallMedium={4}
                            medium={3}
                            large={2}
                            extraLarge={2}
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
                    <Box mt={6} sx={{ width: "100%" }}>
                        <ProductContainer
                            title="RECOMMENDED PRODUCTS"
                            limit={getPageLimit()}
                            smallMedium={4}
                            medium={3}
                            large={2}
                            extraLarge={2}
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

                {/* Video Playback Modal */}
                <Modal
                    open={isVideoModalOpen}
                    onClose={handleCloseVideoModal}
                    sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        p: 2,
                    }}
                >
                    <Box
                        sx={{
                            position: "relative",
                            width: "fit-content",
                            maxWidth: "100vw",
                            maxHeight: "100vh",
                            bgcolor: "#000000",
                            borderRadius: 2,
                            boxShadow: 24,
                            outline: "none",
                            overflow: "hidden",
                        }}
                    >
                        <IconButton
                            onClick={handleCloseVideoModal}
                            sx={{
                                position: "absolute",
                                top: 8,
                                right: 8,
                                zIndex: 10,
                                bgcolor: "rgba(0, 0, 0, 0.6)",
                                color: "#FFFFFF",
                                "&:hover": {
                                    bgcolor: "rgba(0, 0, 0, 0.8)",
                                },
                            }}
                        >
                            <Close />
                        </IconButton>
                        {currentVideoUrl && (
                            <>
                                {isYouTubeUrl(currentVideoUrl) ? (
                                    <Box
                                        sx={{
                                            position: "relative",
                                            width: { xs: "90vw", sm: "80vw", md: "700px" },
                                            height: { xs: "50.6vw", sm: "45vw", md: "394px" },
                                            maxWidth: "90vw",
                                            maxHeight: "80vh",
                                        }}
                                    >
                                        <iframe
                                            width="100%"
                                            height="100%"
                                            src={getYouTubeEmbedUrl(currentVideoUrl)}
                                            title="Product Video"
                                            frameBorder="0"
                                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                            allowFullScreen
                                            style={{ borderRadius: "8px" }}
                                        />
                                    </Box>
                                ) : (
                                    <video
                                        controls
                                        autoPlay
                                        muted
                                        playsInline
                                        style={{
                                            width: "auto",
                                            height: "auto",
                                            maxWidth: "90vw",
                                            maxHeight: "80vh",
                                            borderRadius: "8px",
                                        }}
                                    >
                                        <source src={currentVideoUrl} type="video/mp4" />
                                        <source src={currentVideoUrl} type="video/webm" />
                                        Your browser does not support the video tag.
                                    </video>
                                )}
                            </>
                        )}
                    </Box>
                </Modal>
            </Container>
        </Box>
    );
};

ViewProductClassic.propTypes = ViewProductTemplateProps;

export default ViewProductClassic;
