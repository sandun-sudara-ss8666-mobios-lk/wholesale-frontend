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
    Close,
    Favorite,
    FavoriteBorder,
    LocalShipping,
    PlayCircle,
    Remove,
    SpaOutlined,
} from "@mui/icons-material";
import LoadingSpinner from "../../../../components/loading-animation/LoadingSpinner.jsx";
import ProductDescription from "../../../../components/product-description/ProductDescription.jsx";
import CustomerReview from "../../../../components/product-description/CustomerReview.jsx";
import Specifications from "../../../../components/product-description/Specifications.jsx";
import LoginModal from "../../../Auth/components/LoginModal.jsx";
import ProductContainer from "../../../../components/container/ProductContainer/index.jsx";
import useFormatPrice from "@/hooks/useShopCurrency.js";
import useProductImages, {
    getYouTubeEmbedUrl,
    getYouTubeThumbnail,
    isYouTubeUrl,
} from "../../../../components/product_images/useProductImages.js";
import { resolveMediaUrl } from "@/utils/mediaUtils.js";
import { DEFAULT_PRODUCT_IMAGE as productFallbackImg } from "../../../../utils/mediaUtils.js";

const productTabs = ["Description", "Customer Reviews", "Specifications"];

const ViewProductMinimalist = ({
    product,
    productSlug,
    productId,
    isProductLoading,
    productNotFound,
    productError,
    activeTab,
    selectedTab,
    quantity: propQuantity,
    isWishlist: propIsWishlist,
    isOutOfStock: propIsOutOfStock,
    currentStock: propCurrentStock,
    priceInfo,
    alertState,
    authRequiredState,
    isCartMutating,
    isBuyNowMutating,
    themeConfig,
    shopSlug,
    navigationVendorId,
    vendorId,
    productImageProps,
    onTabChange,
    onActiveTabChange,
    onAddToCart,
    onBuyNow,
    onRequestQuotation,
    handleQuantityChange: propHandleQuantityChange,
    handleWishlistToggle: propHandleWishlistToggle,
    handleCloseAlert,
    handleCloseAuthRequiredModal,
    token,
    categoryId,
    slug,
    getPageLimit,
    pageLoading,
    loading,
    tabValue,
    errorMessage,
    isModalOpen,
    onModalClose,
}) => {
  const formatPrice = useFormatPrice(product?.currency);
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down("md"));
    const effectiveVendorId =
        navigationVendorId ||
        vendorId ||
        product?.shop?.vendor?.id ||
        null;
    const resolvedCategoryId = categoryId || product?.category?.id || null;
    const resolvedSlug = slug || product?.category?.slug || null;
    const resolvedLimit = getPageLimit ? getPageLimit() : (isMobile ? 4 : 6);
    const palette = themeConfig?.palette || themeConfig?.selectedPalette;
    const primaryColor =
        palette?.primary ||
        themeConfig?.colors?.primary?.main ||
        theme?.palette?.primary?.main ||
        "#C48464";

    // Helper to safely resolve any image input (object, relative path, or filename) to a full URL
    const resolveImg = (src) => {
        if (!src) return "";
        let val = src;
        if (typeof val === "object") {
            val = val.src || val.url || val.name || val.thumbnail || "";
        }
        if (typeof val !== "string" || !val.trim()) return "";
        return resolveMediaUrl(val, "brand") || val;
    };

    // Determine the base image candidate with graceful fallbacks
    const resolvedBaseImage = (() => {
        if (productImageProps?.image && productImageProps.image !== productFallbackImg) {
            return productImageProps.image;
        }
        if (product?.thumbnail) {
            return resolveImg(product.thumbnail);
        }
        if (typeof product?.image === "string" && product.image.trim()) {
            return resolveImg(product.image);
        }
        if (Array.isArray(product?.image) && product.image.length > 0) {
            return resolveImg(product.image[0]);
        }
        if (Array.isArray(product?.images) && product.images.length > 0) {
            return resolveImg(product.images[0]);
        }
        return productImageProps?.image || productFallbackImg;
    })();

    // Collect additional images across product, productImageProps and images list
    const resolvedAdditionalImages = (() => {
        const list = [];
        if (Array.isArray(productImageProps?.additionalImages)) {
            list.push(...productImageProps.additionalImages);
        }
        if (Array.isArray(product?.image)) {
            product.image.forEach((img) => {
                const name = typeof img === "object" ? (img?.name || img?.url || img?.src) : img;
                if (name && typeof name === "string" && !list.includes(name)) list.push(name);
            });
        }
        if (Array.isArray(product?.images)) {
            product.images.forEach((img) => {
                const name = typeof img === "object" ? (img?.name || img?.url || img?.src) : img;
                if (name && typeof name === "string" && !list.includes(name)) list.push(name);
            });
        }
        return list.filter(Boolean);
    })();

    const hookProps = {
        ...productImageProps,
        image: resolvedBaseImage,
        additionalImages: resolvedAdditionalImages,
        combinations: product?.combination || productImageProps?.combinations || [],
        video_url: product?.video_url || productImageProps?.video_url,
        currentStock: product?.current_stock ?? productImageProps?.currentStock ?? 0,
        unitPrice: product?.unit_price ?? productImageProps?.unitPrice ?? 0,
        discount: product?.discount ?? productImageProps?.discount ?? 0,
        discountType: product?.discount_type ?? productImageProps?.discountType ?? "",
        isWishlist: product?.isWishList ?? productImageProps?.isWishlist ?? false,
    };

    const {
        selectedAttributes = {},
        quantity: hookQuantity,
        currentCombinationStock,
        mainImage,
        currentCombinationPrice,
        isFavorite: hookIsFavorite,
        errorMessage: galleryErrorMessage,
        attributeNames = [],
        thumbnailImages = [],
        isVideoModalOpen,
        currentVideoUrl,
        handleThumbnailClick,
        handleAttributeSelect,
        handleQuantityChange: hookHandleQuantityChange,
        handleQuantityBlur,
        incrementQuantity,
        decrementQuantity,
        handleFavoriteClick,
        handleCloseVideoModal,
        handleImageError,
    } = useProductImages(hookProps);

    // Build unified, deduplicated list of thumbnails
    const thumbnailsList = (() => {
        const items = [];
        const seen = new Set();

        const addCandidate = (rawItem, isVideo = false) => {
            if (!rawItem) return;
            if (isVideo || (typeof rawItem === "object" && rawItem.type === "video")) {
                const videoSrc = typeof rawItem === "object" ? rawItem.src : rawItem;
                const videoKey = `video:${videoSrc}`;
                if (!seen.has(videoKey)) {
                    seen.add(videoKey);
                    items.push(
                        typeof rawItem === "object" && rawItem.type === "video"
                            ? rawItem
                            : {
                                type: "video",
                                src: rawItem,
                                thumbnail: isYouTubeUrl(rawItem) ? getYouTubeThumbnail(rawItem) : rawItem,
                                title: "Product Video",
                            }
                    );
                }
            } else {
                const resolved = resolveImg(rawItem);
                if (resolved && !seen.has(resolved)) {
                    seen.add(resolved);
                    items.push(rawItem);
                }
            }
        };

        (thumbnailImages || []).forEach((item) => addCandidate(item));
        if (resolvedBaseImage) addCandidate(resolvedBaseImage);
        if (product?.thumbnail) addCandidate(product.thumbnail);
        if (Array.isArray(product?.combination)) {
            product.combination.forEach((comb) => {
                if (comb?.image) addCandidate(comb.image);
            });
        }
        (resolvedAdditionalImages || []).forEach((img) => addCandidate(img));
        if (product?.video_url) addCandidate(product.video_url, true);

        return items;
    })();

    const activeMainImage = resolveImg(mainImage) || resolvedBaseImage || productFallbackImg;

    const isBusy = pageLoading || loading || isProductLoading;
    if (isBusy && (!product || (Array.isArray(product) && product.length === 0))) {
        return <LoadingSpinner />;
    }

    if (!product || (Array.isArray(product) && product.length === 0) || productNotFound || productError) {
        return (
            <Container maxWidth="xl" sx={{ py: 8, textAlign: "center" }}>
                <Typography variant="h5" sx={{ mb: 2, fontFamily: "'Playfair Display', serif" }}>
                    {productError || "Product not found."}
                </Typography>
                <Button
                    component={Link}
                    to="/"
                    variant="contained"
                    sx={{ bgcolor: "#000000", color: "#FFFFFF", borderRadius: "24px" }}
                >
                    Back to Store
                </Button>
            </Container>
        );
    }

    const activePrice = currentCombinationPrice ?? productImageProps?.currentPrice ?? product?.unit_price ?? 0;
    const baseOriginalPrice = product?.unit_price || activePrice;
    const hasDiscount = product?.discount && Number(product.discount) > 0 && baseOriginalPrice > activePrice;

    const displayPrice = priceInfo?.displayPrice || formatPrice(activePrice);
    const originalPrice = priceInfo?.originalPrice || (hasDiscount ? formatPrice(baseOriginalPrice) : null);
    const discountLabel = priceInfo?.discountLabel || (hasDiscount
        ? (product?.discount_type?.toUpperCase() === "PERCENT"
            ? `${product.discount}% OFF`
            : `SAVE ${formatPrice(product.discount)}`)
        : null);

    const hasSelectedVariant = Object.values(selectedAttributes || {}).some(Boolean);
    const availableStock = hasSelectedVariant
        ? (currentCombinationStock ?? 0)
        : (Number(product?.current_stock ?? propCurrentStock ?? currentCombinationStock) || 0);
    const isStockEmpty = availableStock <= 0 || Boolean(propIsOutOfStock);

    const currentQty = typeof hookQuantity === "number" && hookQuantity > 0 ? hookQuantity : (typeof propQuantity === "number" && propQuantity > 0 ? propQuantity : 1);
    const isFavoriteActive = Boolean(hookIsFavorite ?? propIsWishlist ?? product?.isWishList);

    const currentTab = typeof selectedTab === "number" ? selectedTab : (typeof tabValue === "number" ? tabValue : 0);
    const handleTabSelect = (idx) => {
        if (onTabChange) onTabChange({ preventDefault: () => { } }, idx);
        const tabName = productTabs[idx];
        if (onActiveTabChange && tabName) onActiveTabChange(tabName);
    };

    return (
        <Box sx={{ bgcolor: "#FAF7F2", minHeight: "100vh", py: { xs: 2.5, md: 5 } }}>
            <Container maxWidth="xl" sx={{ px: { xs: 2, sm: 3, md: 5 } }}>
                {/* Breadcrumbs */}
                <Breadcrumbs sx={{ mb: 3, fontSize: "0.85rem", color: "#8C7E72" }}>
                    <Link to="/" style={{ textDecoration: "none", color: "inherit" }}>
                        Home
                    </Link>
                    <Link to="/products" style={{ textDecoration: "none", color: "inherit" }}>
                        Products
                    </Link>
                    <Typography sx={{ color: "#1F1B18", fontSize: "0.85rem", fontWeight: 600 }}>
                        {product?.name || "Product"}
                    </Typography>
                </Breadcrumbs>

                {alertState?.open && (
                    <Alert
                        severity={alertState.severity || "info"}
                        onClose={handleCloseAlert}
                        sx={{ mb: 3, borderRadius: "14px" }}
                    >
                        {alertState.message}
                    </Alert>
                )}

                {/* Main Product Card */}
                <Box
                    sx={{
                        bgcolor: "#FFFFFF",
                        borderRadius: { xs: "20px", md: "28px" },
                        p: { xs: 2.5, sm: 3.5, md: 5 },
                        border: "1px solid rgba(226, 218, 208, 0.45)",
                        boxShadow: "0 10px 40px -10px rgba(42, 33, 27, 0.05)",
                        mb: 5,
                    }}
                >
                    <Grid container spacing={{ xs: 3, md: 5 }}>
                        {/* Left: Image Gallery */}
                        <Grid item xs={12} md={6}>
                            <Box sx={{ position: "sticky", top: 100 }}>
                                {/* Main Image Display */}
                                <Box
                                    sx={{
                                        position: "relative",
                                        width: "100%",
                                        height: { xs: 340, sm: 440, md: 480 },
                                        borderRadius: "20px",
                                        overflow: "hidden",
                                        bgcolor: "#FAF7F2",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        border: "1px solid rgba(226, 218, 208, 0.3)",
                                        mb: 2,
                                    }}
                                >
                                    <Box
                                        component="img"
                                        src={activeMainImage}
                                        alt={product?.name || "Product image"}
                                        onError={handleImageError}
                                        sx={{
                                            maxWidth: "90%",
                                            maxHeight: "90%",
                                            objectFit: "contain",
                                            transition: "transform 0.35s ease",
                                            "&:hover": {
                                                transform: "scale(1.04)",
                                            },
                                        }}
                                    />

                                    {discountLabel && (
                                        <Chip
                                            label={discountLabel}
                                            size="small"
                                            sx={{
                                                position: "absolute",
                                                top: 16,
                                                left: 16,
                                                bgcolor: alpha(primaryColor, 0.15),
                                                color: primaryColor,
                                                fontWeight: 700,
                                                borderRadius: "12px",
                                            }}
                                        />
                                    )}

                                    <IconButton
                                        onClick={handleFavoriteClick || propHandleWishlistToggle}
                                        sx={{
                                            position: "absolute",
                                            top: 14,
                                            right: 14,
                                            bgcolor: "#FFFFFF",
                                            boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                                            color: isFavoriteActive ? "#EF4444" : "rgba(0,0,0,0.3)",
                                            transition: "all 0.2s ease",
                                            "&:hover": {
                                                bgcolor: "#FFFFFF",
                                                transform: "scale(1.1)",
                                                color: "#EF4444",
                                            },
                                        }}
                                    >
                                        {isFavoriteActive ? (
                                            <Favorite sx={{ color: "#EF4444" }} />
                                        ) : (
                                            <FavoriteBorder />
                                        )}
                                    </IconButton>
                                </Box>

                                {/* Thumbnails Strip */}
                                {thumbnailsList.length > 1 && (
                                    <Box
                                        sx={{
                                            display: "flex",
                                            gap: 1.5,
                                            overflowX: "auto",
                                            pb: 1,
                                            pt: 0.5,
                                            "&::-webkit-scrollbar": { height: 6 },
                                            "&::-webkit-scrollbar-thumb": {
                                                backgroundColor: "rgba(0,0,0,0.15)",
                                                borderRadius: 3,
                                            },
                                        }}
                                    >
                                        {thumbnailsList.map((item, idx) => {
                                            const isVideo = typeof item === "object" && item?.type === "video";
                                            const thumbSrc = isVideo
                                                ? (item.thumbnail || item.src)
                                                : (resolveImg(item) || productFallbackImg);
                                            const isSelected = isVideo
                                                ? currentVideoUrl === item.src && isVideoModalOpen
                                                : (mainImage === item || resolveImg(mainImage) === resolveImg(item));

                                            return (
                                                <Box
                                                    key={idx}
                                                    onClick={() => handleThumbnailClick(item)}
                                                    sx={{
                                                        width: { xs: 64, sm: 72 },
                                                        height: { xs: 64, sm: 72 },
                                                        borderRadius: "14px",
                                                        border: isSelected
                                                            ? `2px solid ${primaryColor}`
                                                            : "1px solid rgba(226, 218, 208, 0.5)",
                                                        boxShadow: isSelected
                                                            ? `0 2px 10px ${alpha(primaryColor, 0.25)}`
                                                            : "0 1px 3px rgba(0,0,0,0.03)",
                                                        overflow: "hidden",
                                                        cursor: "pointer",
                                                        bgcolor: "#FFFFFF",
                                                        display: "flex",
                                                        alignItems: "center",
                                                        justifyContent: "center",
                                                        flexShrink: 0,
                                                        p: 0.75,
                                                        position: "relative",
                                                        transition: "all 0.2s ease",
                                                        "&:hover": {
                                                            borderColor: primaryColor,
                                                            transform: "translateY(-2px)",
                                                        },
                                                    }}
                                                >
                                                    <Box
                                                        component="img"
                                                        src={thumbSrc}
                                                        alt={`Product thumbnail ${idx + 1}`}
                                                        onError={handleImageError}
                                                        sx={{
                                                            width: "100%",
                                                            height: "100%",
                                                            objectFit: "contain",
                                                            borderRadius: "8px",
                                                        }}
                                                    />
                                                    {isVideo && (
                                                        <Box
                                                            sx={{
                                                                position: "absolute",
                                                                inset: 0,
                                                                bgcolor: "rgba(0,0,0,0.3)",
                                                                display: "flex",
                                                                alignItems: "center",
                                                                justifyContent: "center",
                                                                borderRadius: "12px",
                                                            }}
                                                        >
                                                            <PlayCircle sx={{ color: "#FFFFFF", fontSize: 24 }} />
                                                        </Box>
                                                    )}
                                                </Box>
                                            );
                                        })}
                                    </Box>
                                )}
                            </Box>
                        </Grid>

                        {/* Right: Product Details */}
                        <Grid item xs={12} md={6}>
                            <Box sx={{ display: "flex", flexDirection: "column", height: "100%" }}>
                                <Typography
                                    variant="overline"
                                    sx={{
                                        color: primaryColor,
                                        letterSpacing: "0.15em",
                                        fontWeight: 700,
                                        fontSize: "0.78rem",
                                        mb: 0.5,
                                    }}
                                >
                                    {product?.category?.name || "Botanical Skincare"}
                                </Typography>

                                <Typography
                                    variant="h3"
                                    sx={{
                                        fontFamily: "'Playfair Display', serif",
                                        fontWeight: 600,
                                        fontSize: { xs: "1.8rem", sm: "2.3rem", md: "2.6rem" },
                                        color: "#1F1B18",
                                        lineHeight: 1.15,
                                        letterSpacing: "-0.01em",
                                        mb: 1.5,
                                    }}
                                >
                                    {product?.name}
                                </Typography>

                                {/* Rating & Reviews */}
                                <Box sx={{ display: "flex", alignItems: "center", gap: 1.2, mb: 2 }}>
                                    <Rating
                                        value={Number(product?.average_rating) || 5}
                                        precision={0.5}
                                        readOnly
                                        size="small"
                                        sx={{ color: primaryColor }}
                                    />
                                    <Typography variant="body2" sx={{ color: "#7B6F64", fontSize: "0.85rem" }}>
                                        ({product?.review_count || 12} reviews)
                                    </Typography>
                                </Box>

                                {/* Price Lockup */}
                                <Box sx={{ display: "flex", alignItems: "baseline", gap: 1.5, mb: 3 }}>
                                    <Typography
                                        variant="h4"
                                        sx={{
                                            fontWeight: 800,
                                            fontSize: { xs: "1.7rem", md: "2rem" },
                                            color: "#111111",
                                            fontFamily: "'Inter', sans-serif",
                                        }}
                                    >
                                        {displayPrice}
                                    </Typography>

                                    {originalPrice && (
                                        <Typography
                                            variant="body1"
                                            sx={{
                                                textDecoration: "line-through",
                                                color: "#9CA3AF",
                                                fontSize: "1.05rem",
                                            }}
                                        >
                                            {originalPrice}
                                        </Typography>
                                    )}
                                </Box>

                                <Divider sx={{ borderColor: "rgba(226, 218, 208, 0.4)", mb: 3 }} />

                                {/* Short Description */}
                                <Typography
                                    variant="body1"
                                    sx={{
                                        color: "#4A4038",
                                        lineHeight: 1.7,
                                        fontSize: "0.95rem",
                                        fontFamily: "'Inter', sans-serif",
                                        mb: 3,
                                    }}
                                >
                                    {product?.short_description ||
                                        product?.description ||
                                        "Crafted with pure active botanicals, this restorative treatment nourishes, hydrates, and restores natural radiance."}
                                </Typography>

                                {/* Variants / Attributes Selection */}
                                {attributeNames.length > 0 && (
                                    <Box sx={{ mb: 3 }}>
                                        {attributeNames.map((attrName) => {
                                            const currentSelected = selectedAttributes[attrName];
                                            const matchingValues = (product?.attributeValue || hookProps.attributes || [])
                                                .filter((attr) => attr?.attribute?.name === attrName);

                                            return (
                                                <Box key={attrName} sx={{ mb: 2 }}>
                                                    <Typography
                                                        variant="caption"
                                                        sx={{
                                                            color: "#7B6F64",
                                                            fontWeight: 600,
                                                            letterSpacing: "0.06em",
                                                            textTransform: "uppercase",
                                                            display: "block",
                                                            mb: 1,
                                                        }}
                                                    >
                                                        {attrName}:{" "}
                                                        <Box component="span" sx={{ color: "#1F1B18", fontWeight: 700 }}>
                                                            {currentSelected || "Select"}
                                                        </Box>
                                                    </Typography>
                                                    <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                                                        {matchingValues.map((attr) => {
                                                            const isSelected = currentSelected === attr.value;
                                                            return (
                                                                <Chip
                                                                    key={attr.id || attr.value}
                                                                    label={attr.value}
                                                                    onClick={() => handleAttributeSelect(attrName, attr.value)}
                                                                    clickable
                                                                    sx={{
                                                                        borderRadius: "20px",
                                                                        fontWeight: isSelected ? 700 : 500,
                                                                        bgcolor: isSelected ? primaryColor : "#FAF7F2",
                                                                        color: isSelected ? "#FFFFFF" : "#4A4038",
                                                                        border: isSelected
                                                                            ? `1px solid ${primaryColor}`
                                                                            : "1px solid rgba(226, 218, 208, 0.6)",
                                                                        px: 1,
                                                                        height: 34,
                                                                        transition: "all 0.2s ease",
                                                                        "&:hover": {
                                                                            bgcolor: isSelected ? primaryColor : alpha(primaryColor, 0.1),
                                                                            borderColor: primaryColor,
                                                                        },
                                                                    }}
                                                                />
                                                            );
                                                        })}
                                                    </Box>
                                                </Box>
                                            );
                                        })}
                                    </Box>
                                )}

                                {(galleryErrorMessage || errorMessage) && (
                                    <Typography
                                        variant="caption"
                                        sx={{
                                            color: "#EF4444",
                                            fontWeight: 600,
                                            display: "block",
                                            mb: 2,
                                        }}
                                    >
                                        {galleryErrorMessage || errorMessage}
                                    </Typography>
                                )}

                                {/* Quantity Selector */}
                                <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 4 }}>
                                    <Typography variant="subtitle2" sx={{ fontWeight: 600, color: "#1F1B18" }}>
                                        Quantity:
                                    </Typography>
                                    <Box
                                        sx={{
                                            display: "flex",
                                            alignItems: "center",
                                            border: "1px solid rgba(226, 218, 208, 0.6)",
                                            borderRadius: "24px",
                                            bgcolor: "#FAF7F2",
                                            px: 1,
                                            py: 0.4,
                                        }}
                                    >
                                        <IconButton
                                            size="small"
                                            disabled={currentQty <= 1}
                                            onClick={() => {
                                                decrementQuantity();
                                                propHandleQuantityChange?.(currentQty - 1);
                                            }}
                                        >
                                            <Remove sx={{ fontSize: 16 }} />
                                        </IconButton>
                                        <Typography sx={{ px: 2, fontWeight: 700, minWidth: 24, textAlign: "center" }}>
                                            {currentQty}
                                        </Typography>
                                        <IconButton
                                            size="small"
                                            disabled={isStockEmpty || (availableStock > 0 && currentQty >= availableStock)}
                                            onClick={() => {
                                                incrementQuantity();
                                                propHandleQuantityChange?.(currentQty + 1);
                                            }}
                                        >
                                            <Add sx={{ fontSize: 16 }} />
                                        </IconButton>
                                    </Box>

                                    <Typography
                                        variant="caption"
                                        sx={{
                                            color: isStockEmpty ? "#EF4444" : "#10B981",
                                            fontWeight: 600,
                                        }}
                                    >
                                        {isStockEmpty ? "Out of Stock" : `${availableStock} in Stock Available`}
                                    </Typography>
                                </Box>

                                {/* Actions: Add to Cart and Buy Now */}
                                <Box sx={{ display: "flex", gap: 2, mb: 4, flexWrap: "wrap" }}>
                                    <Button
                                        variant="outlined"
                                        disabled={isStockEmpty || isCartMutating}
                                        onClick={onAddToCart}
                                        sx={{
                                            flex: 1,
                                            minWidth: 160,
                                            py: 1.4,
                                            borderRadius: "26px",
                                            borderColor: "#1F1B18",
                                            color: "#1F1B18",
                                            fontWeight: 600,
                                            textTransform: "none",
                                            fontSize: "0.95rem",
                                            "&:hover": {
                                                borderColor: primaryColor,
                                                color: primaryColor,
                                                bgcolor: alpha(primaryColor, 0.05),
                                            },
                                        }}
                                    >
                                        Add to Cart
                                    </Button>

                                    <Button
                                        variant="contained"
                                        disabled={isStockEmpty || isBuyNowMutating}
                                        onClick={onBuyNow}
                                        sx={{
                                            flex: 1,
                                            minWidth: 160,
                                            py: 1.4,
                                            borderRadius: "26px",
                                            bgcolor: "#000000",
                                            color: "#FFFFFF",
                                            fontWeight: 600,
                                            textTransform: "none",
                                            fontSize: "0.95rem",
                                            boxShadow: "none",
                                            "&:hover": {
                                                bgcolor: primaryColor,
                                            },
                                        }}
                                    >
                                        Buy Now
                                    </Button>
                                </Box>

                                {/* Editorial Guarantees */}
                                <Box
                                    sx={{
                                        mt: "auto",
                                        pt: 3,
                                        borderTop: "1px solid rgba(226, 218, 208, 0.4)",
                                        display: "grid",
                                        gridTemplateColumns: "1fr 1fr",
                                        gap: 2,
                                    }}
                                >
                                    <Box sx={{ display: "flex", alignItems: "center", gap: 1.2 }}>
                                        <LocalShipping sx={{ color: primaryColor, fontSize: 20 }} />
                                        <Typography variant="caption" sx={{ color: "#61554B", fontWeight: 500 }}>
                                            Carbon-Neutral Express Delivery
                                        </Typography>
                                    </Box>
                                    <Box sx={{ display: "flex", alignItems: "center", gap: 1.2 }}>
                                        <SpaOutlined sx={{ color: primaryColor, fontSize: 20 }} />
                                        <Typography variant="caption" sx={{ color: "#61554B", fontWeight: 500 }}>
                                            100% Pure Botanical Formulations
                                        </Typography>
                                    </Box>
                                </Box>
                            </Box>
                        </Grid>
                    </Grid>
                </Box>

                {/* Tabs Section: Description, Reviews, Specs */}
                <Box
                    sx={{
                        bgcolor: "#FFFFFF",
                        borderRadius: { xs: "20px", md: "28px" },
                        p: { xs: 2.5, sm: 3.5, md: 5 },
                        border: "1px solid rgba(226, 218, 208, 0.45)",
                        boxShadow: "0 10px 40px -10px rgba(42, 33, 27, 0.05)",
                    }}
                >
                    <Box sx={{ display: "flex", gap: 2, borderBottom: "1px solid rgba(226, 218, 208, 0.4)", pb: 2, mb: 3 }}>
                        {productTabs.map((tab, idx) => {
                            const isSelected = currentTab === idx;
                            return (
                                <Button
                                    key={tab}
                                    onClick={() => handleTabSelect(idx)}
                                    sx={{
                                        color: isSelected ? primaryColor : "#786C60",
                                        fontWeight: isSelected ? 700 : 500,
                                        fontSize: "0.95rem",
                                        textTransform: "none",
                                        position: "relative",
                                        "&::after": {
                                            content: '""',
                                            position: "absolute",
                                            bottom: -17,
                                            left: 0,
                                            right: 0,
                                            height: 2,
                                            bgcolor: isSelected ? primaryColor : "transparent",
                                        },
                                    }}
                                >
                                    {tab}
                                </Button>
                            );
                        })}
                    </Box>

                    {/* Tab Panels */}
                    {currentTab === 0 && <ProductDescription description={product?.description} />}
                    {currentTab === 1 && <CustomerReview product={product} />}
                    {currentTab === 2 && <Specifications specifications={product?.specifications} />}
                </Box>

                {/* Just For You Products */}
                {token && token !== "undefined" && (
                    <Box sx={{ mt: { xs: 5, md: 7 }, width: "100%" }}>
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
                    <Box sx={{ mt: { xs: 4, md: 6 }, width: "100%" }}>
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
            <Modal
                open={Boolean(isVideoModalOpen)}
                onClose={handleCloseVideoModal}
                sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    p: 2,
                    backdropFilter: "blur(6px)",
                }}
            >
                <Box
                    sx={{
                        position: "relative",
                        bgcolor: "#000000",
                        borderRadius: "16px",
                        overflow: "hidden",
                        boxShadow: 24,
                        outline: "none",
                        maxWidth: "90vw",
                        maxHeight: "85vh",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                    }}
                >
                    <IconButton
                        onClick={handleCloseVideoModal}
                        sx={{
                            position: "absolute",
                            top: 12,
                            right: 12,
                            color: "#FFFFFF",
                            bgcolor: "rgba(0, 0, 0, 0.5)",
                            zIndex: 10,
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
                                        style={{ borderRadius: "16px" }}
                                    />
                                </Box>
                            ) : (
                                <video
                                    controls
                                    autoPlay
                                    muted
                                    playsInline
                                    style={{
                                        maxWidth: "90vw",
                                        maxHeight: "80vh",
                                        borderRadius: "16px",
                                    }}
                                >
                                    <source src={currentVideoUrl} type="video/mp4" />
                                    <source src={currentVideoUrl} type="video/webm" />
                                    <source src={currentVideoUrl} type="video/ogg" />
                                    Your browser does not support the video tag.
                                </video>
                            )}
                        </>
                    )}
                </Box>
            </Modal>

            {/* Auth Required Modal */}
            <LoginModal
                open={Boolean(authRequiredState?.open || isModalOpen)}
                onClose={handleCloseAuthRequiredModal || onModalClose}
            />
        </Box>
    );
};

export default ViewProductMinimalist;

