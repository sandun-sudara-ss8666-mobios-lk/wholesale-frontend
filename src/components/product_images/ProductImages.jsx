import SourcePrice from "@/components/pricing/SourcePrice.jsx";
import { Box, Button, CardMedia, Chip, Grid, IconButton, Modal, Typography, useMediaQuery, } from "@mui/material";
import { ChevronDown, ChevronUp, Heart, PlayCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useTheme } from "@mui/material/styles";
import { useThemeConfig } from "../../context/themeHooks.js";
import { useNavigate } from "@/lib/router";
import { SELLER_CARD } from "../../utils/constants";
import Swal from "sweetalert2";
import ProductsService from "../../service/product/ProductsService.js";
import { useDispatch, useSelector } from "react-redux";
import { setOrderData } from "../../features/buyNowSlice.js";
import { DEFAULT_PRODUCT_IMAGE as productImg, handleImageError as applyMediaFallback } from "../../utils/mediaUtils.js";

import useFormatPrice from "@/hooks/useShopCurrency.js";
import calculateDiscountedPrice from "../../utils/discount.js";
import ImageZoom from "../image-zoom/ImageZoom.jsx";
import { Add, Close, Remove, Star, StarBorder } from "@mui/icons-material";
import { ProductShopCard } from "../product-shop-card/ProductShopCard.jsx";
import DelivaryCard from "../delivary-card/DelivaryCard.jsx";
import ProductSharing from "../product-sharing/ProductSharing.jsx";
import { useCurrentShopSlug } from "../../utils/shopUtils.js";
import { buildTypographySxFromSettings } from "@/utils/typographySettings.js";

const ProductImages = ({
    id,
    productName,
    productType,
    image,
    description,
    currentPrice,
    unitPrice,
    discount,
    discountType,
    attributes = [],
    sourcePricing,
    priceCurrency,
    combinations = [],
    currentStock,
    video_url,
    order_count,
    product_average_rating,
    average_rating,
    onAttributeSelect,
    thumbnail,
    additionalImages,
    is_show_stock,
    showAllImages,
    isWishlist,
    moq,
    buttons,
    errorMessagePI,
    storeEnability,
    shopName,
    shop,
    shopVendor,
    vendorId,
    shopImage,
    vendorDetails,
    shopPhoneNumber,
    shopAddress_line1,
    shopAddress_line2,
    city,
    zip_code,
    district,
    orderCount,
    verified,
    freeShiping,
    is_pickup_available,
    is_shipping_available,
    shippingCost,
    shippingDays,
    titleTypographySx,
    subtitleTypographySx,
    h3titleTypographySx,
}) => {
  const formatPrice = useFormatPrice(priceCurrency);
    const theme = useTheme();
    const { themeConfig } = useThemeConfig();
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const orderDetails = useSelector((state) => state.buyNow.orderData);
    const shopSlug = useCurrentShopSlug();

    const [selectedAttributes, setSelectedAttributes] = useState({});
    const [quantity, setQuantity] = useState(1);
    const [currentCombinationStock, setCurrentCombinationStock] = useState(
        Math.max(0, currentStock)
    );
    const [mainImage, setMainImage] = useState(image || productImg);
    const [currentSourcePricing, setCurrentSourcePricing] = useState(sourcePricing);
    const [currentCombinationPrice, setCurrentCombinationPrice] = useState(unitPrice);
    const [isFavorite, setIsFavorite] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const isLargeScreen = useMediaQuery(theme.breakpoints.up("md"));
    const [isPopupVisible, setIsPopupVisible] = useState(false);
    const isMobile = useMediaQuery(theme.breakpoints.down("md"));
    const scrollContainerRef = useRef(null);
    const [showScrollIndicator, setShowScrollIndicator] = useState(false);
    const [hasOverflow, setHasOverflow] = useState(false);
    const [isAtTop, setIsAtTop] = useState(true);
    const [isAtBottom, setIsAtBottom] = useState(false);
    const [isMainProductImage, setIsMainProductImage] = useState(true);
    const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
    const [currentVideoUrl, setCurrentVideoUrl] = useState("");



    const findCombinationByImage = (imagePath) => {
        const imageFilename = imagePath.split("/").pop().split("?")[0];
        return combinations.find((comb) => comb.image === imageFilename);
    };

    const checkOverflow = () => {
        const container = scrollContainerRef.current;
        if (container) {
            setHasOverflow(container.scrollHeight > container.clientHeight);
        }
    };

    useEffect(() => {
        if (errorMessagePI) {
            setErrorMessage(errorMessagePI);
        }
    }, [errorMessagePI]);

    const checkScroll = () => {
        const container = scrollContainerRef.current;
        if (container) {
            const hasOverflow = container.scrollHeight > container.clientHeight;
            setShowScrollIndicator(hasOverflow);
            setIsAtTop(container.scrollTop === 0);
            setIsAtBottom(
                Math.ceil(container.scrollTop + container.clientHeight) >= container.scrollHeight
            );
        }
    };

    const handleImageError = applyMediaFallback(productImg);

    useEffect(() => {
        if (isWishlist) {
            setIsFavorite(isWishlist);
        }
    }, [isWishlist]);

    const attributeNames =
        [...new Set(attributes?.map((attr) => attr?.attribute?.name))] || [];
    const user = useSelector((state) => state.user.user);
    const accessToken = user?.access_token;

    // Utility functions for YouTube video handling
    const isYouTubeUrl = (url) => {
        return url && (url.includes('youtube.com') || url.includes('youtu.be'));
    };

    const getYouTubeEmbedUrl = (url) => {
        if (!url) return '';

        // Handle different YouTube URL formats
        let videoId = '';

        if (url.includes('youtube.com/watch?v=')) {
            videoId = url.split('v=')[1]?.split('&')[0];
        } else if (url.includes('youtu.be/')) {
            videoId = url.split('youtu.be/')[1]?.split('?')[0];
        } else if (url.includes('youtube.com/embed/')) {
            videoId = url.split('embed/')[1]?.split('?')[0];
        }

        return videoId ? `https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1` : url;
    };

    const getYouTubeThumbnail = (url) => {
        if (!url) return '';

        let videoId = '';

        if (url.includes('youtube.com/watch?v=')) {
            videoId = url.split('v=')[1]?.split('&')[0];
        } else if (url.includes('youtu.be/')) {
            videoId = url.split('youtu.be/')[1]?.split('?')[0];
        } else if (url.includes('youtube.com/embed/')) {
            videoId = url.split('embed/')[1]?.split('?')[0];
        }

        return videoId ? `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg` : '';
    };

    const thumbnailImages = [
        image || productImg,
        ...(video_url ? [{
            type: 'video',
            src: video_url,
            thumbnail: isYouTubeUrl(video_url)
                ? getYouTubeThumbnail(video_url)
                : video_url, // For regular videos, we'll show the video itself as thumbnail
            title: 'Product Video'
        }] : []),
        ...combinations.map(
            (comb) => `${process.env.NEXT_PUBLIC_BASE_URL}/media/${comb.image}?type=brand`
        ),
        ...additionalImages.map(
            (img) => `${process.env.NEXT_PUBLIC_BASE_URL}/media/${img}?type=brand`
        ),
    ].filter(Boolean);



    const handleAttributeSelect = (attrName, value) => {
        setQuantity(1);

        const newAttributes = {
            ...selectedAttributes,
            [attrName]: selectedAttributes[attrName] === value ? null : value,
        };
        setSelectedAttributes(newAttributes);

        const allAttributesSelected = attributeNames.every(
            (name) => newAttributes[name] !== null && newAttributes[name] !== undefined
        );

        onAttributeSelect(allAttributesSelected);
    };

    const handleQuantityChange = (e) => {
        const value = e.target.value;

        if (value === "") {
            setQuantity("");
            return;
        }

        const newQuantity = parseInt(value);
        if (!isNaN(newQuantity)) {
            const availableStock = Math.max(0, currentCombinationStock);
            if (newQuantity > availableStock) {
                setErrorMessage("The entered quantity exceeds the available stock.");
            } else if (availableStock === 0) {
                setErrorMessage("Product is out of stock");
            } else if (newQuantity < 1) {
                setQuantity(1);
            } else {
                setQuantity(newQuantity);
            }
        }
    };

    const handleQuantityBlur = () => {
        if (!/^[0-9]+$/.test(quantity)) {
            setErrorMessage("Please enter a valid number");
            return;
        }
        if (quantity < moq) {
            setErrorMessage(`minimum order quantity is ${moq}`);
            return;
        }
        if (quantity === "" || isNaN(quantity) || quantity < 1) {
            setQuantity(1);
        } else if (quantity > currentCombinationStock) {
            setQuantity(currentCombinationStock);
        }
    };

    const incrementQuantity = () => {
        const availableStock = Math.max(0, currentCombinationStock);
        if (quantity < availableStock) {
            setQuantity((prev) => (typeof prev === "number" ? prev + 1 : 1));
            setErrorMessage("");
        } else if (availableStock === 0) {
            setErrorMessage("Product is out of stock");
        } else {
            onAttributeSelect(false);
            setErrorMessage("The entered quantity exceeds the available stock.");
        }
    };

    const decrementQuantity = () => {
        setQuantity((prev) => Math.max(1, typeof prev === "number" ? prev - 1 : 1));
        setErrorMessage("");
    };

    const handleThumbnailClick = (selectedImage) => {
        setMainImage(selectedImage);

        const isAdditionalImage = additionalImages.some((img) =>
            selectedImage.includes(img)
        );
        const isMainProductImage = selectedImage === (image || productImg);
        setIsMainProductImage(isMainProductImage);

        if (isMainProductImage) {
            setSelectedAttributes({});
            setCurrentSourcePricing(sourcePricing);
            setCurrentCombinationStock(Math.max(0, currentStock));
            const baseDiscountedPrice = calculateDiscountedPrice(
                unitPrice,
                discountType,
                discount
            );
            setCurrentCombinationPrice(baseDiscountedPrice);

            dispatch(
                setOrderData({
                    combinationId: 0,
                    quantity: quantity,
                    price: baseDiscountedPrice,
                    stock: currentStock,
                })
            );
            onAttributeSelect(false);
            return;
        }

        const combination = findCombinationByImage(selectedImage);

        if (combination) {
            const variationValues = combination.variation.split("-");
            const newSelectedAttributes = {};
            attributeNames.forEach((attrName, index) => {
                if (index < variationValues.length) {
                    newSelectedAttributes[attrName] = variationValues[index];
                }
            });

            setSelectedAttributes(newSelectedAttributes);
            setCurrentSourcePricing(combination.source_pricing || sourcePricing);
            setCurrentCombinationStock(Math.max(0, combination.stock));
            const discountedPrice = calculateDiscountedPrice(
                combination.price,
                discountType,
                discount
            );
            setCurrentCombinationPrice(discountedPrice);

            dispatch(
                setOrderData({
                    ...newSelectedAttributes,
                    productId: id,
                    combinationId: combination.id,
                    combinationImage: combination.image,
                    variation: combination.variation,
                    quantity: quantity,
                    price: discountedPrice,
                    stock: combination.stock,
                })
            );
            onAttributeSelect(true);
        } else if (
            !additionalImages.some(
                (img) =>
                    selectedImage.includes(img) || selectedImage === (image || productImg)
            )
        ) {
            setSelectedAttributes({});
            const baseDiscountedPrice = calculateDiscountedPrice(
                unitPrice,
                discountType,
                discount
            );
            setCurrentCombinationPrice(baseDiscountedPrice);

            dispatch(
                setOrderData({
                    combinationId: 0,
                    quantity: quantity,
                    price: baseDiscountedPrice,
                    stock: currentStock,
                })
            );
            onAttributeSelect(false);
        }
    };

    const getSellerInfo = (id) => SELLER_CARD.find((seller) => seller.id === id);
    const seller = getSellerInfo(1);

    const combinationValidate = () => {
        const selectedValues = Object.values(selectedAttributes).filter(Boolean);
        const selectedVariation = selectedValues.join("-");
        const combination = combinations.find(
            (comb) => comb.variation === selectedVariation
        );

        setErrorMessage("");

        if (combination) {
            const combinationImagePath = `${process.env.NEXT_PUBLIC_BASE_URL}/media/${combination.image}?type=brand`;
            setMainImage(combinationImagePath);
            setCurrentSourcePricing(combination.source_pricing || sourcePricing);
            setCurrentCombinationStock(Math.max(0, combination.stock));

            const discountedPrice = calculateDiscountedPrice(
                combination.price,
                discountType,
                discount
            );
            setCurrentCombinationPrice(discountedPrice);
            dispatch(
                setOrderData({
                    ...selectedAttributes,
                    productId: id,
                    combinationId: combination.id,
                    combinationImage: combination.image,
                    variation: combination.variation,
                    quantity: quantity,
                    price: discountedPrice,
                    stock: combination.stock,
                })
            );
        } else {
            setMainImage(image || productImg);
            setCurrentSourcePricing(sourcePricing);
            setCurrentCombinationStock(Math.max(0, currentStock));
            const baseDiscountedPrice = calculateDiscountedPrice(
                unitPrice,
                discountType,
                discount
            );
            setCurrentCombinationPrice(baseDiscountedPrice);

            dispatch(
                setOrderData({
                    ...selectedAttributes,
                    combinationId: 0,
                    quantity: quantity,
                    price: baseDiscountedPrice,
                    stock: currentStock,
                })
            );
        }
    };

    const handleVideoThumbnailClick = (videoUrl) => {
        // Ensure the video URL is properly formatted
        let formattedUrl = videoUrl;

        // Check if it's a YouTube URL - keep it as is
        if (isYouTubeUrl(videoUrl)) {
            formattedUrl = videoUrl;
        }
        // If it's a relative URL, prepend the base URL
        else if (videoUrl && !videoUrl.startsWith('http') && !videoUrl.startsWith('blob:')) {
            formattedUrl = `${process.env.NEXT_PUBLIC_BASE_URL}/media/${videoUrl}`
        }

        setCurrentVideoUrl(formattedUrl);
        setIsVideoModalOpen(true);
    };

    const handleCloseVideoModal = () => {
        setIsVideoModalOpen(false);
        // Small delay to allow modal to close before clearing URL
        setTimeout(() => {
            setCurrentVideoUrl("");
        }, 300);
    };

    const removeHtmlTags = (html) => {
        if (!html) return "";
        return html.replace(/<[^>]*>/g, "");
    };

    const handleFavoriteClick = async () => {
        if (!accessToken) {
            navigate(`/login`);
            return;
        }
        const Toast = Swal.mixin({
            toast: true,
            position: "top-end",
            showConfirmButton: false,
            timer: 3000,
            timerProgressBar: true,
            didOpen: (toast) => {
                toast.onmouseenter = Swal.stopTimer;
                toast.onmouseleave = Swal.resumeTimer;
            },
        });
        try {
            setIsLoading(true);
            if (isFavorite) {
                await ProductsService.removeProductFromWishList({
                    user_id: user.id,
                    product_id: id,
                    variation_id: orderDetails.combinationId,
                });
                setIsFavorite(false);
                Toast.fire({
                    icon: "success",
                    title: `${productName} removed from wishlist successfully!`,
                });
            } else {
                const payload = orderDetails.combinationId
                    ? {
                        user_id: user.id,
                        product_id: id,
                        variation_id: orderDetails.combinationId,
                    }
                    : {
                        user_id: user.id,
                        product_id: id,
                    };

                await ProductsService.addProductToWishlist(payload);
                setIsFavorite(true);
                Toast.fire({
                    icon: "success",
                    title: `${productName} added to wishlist successfully!`,
                });
            }
        } catch (error) {
            console.error("Failed to add product to wishlist:", error.message);
            Toast.fire({
                icon: "error",
                title: "Product already in wishlist",
            });
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (currentCombinationStock > 0) {
            setErrorMessage("");
        }
    }, [currentCombinationStock]);

    useEffect(() => {
        setMainImage(image || productImg);
    }, [image]);

    useEffect(() => {
        setCurrentCombinationStock(Math.max(0, currentStock));
        combinationValidate();
    }, [currentStock]);

    useEffect(() => {
        combinationValidate();
    }, [selectedAttributes, quantity, unitPrice, discount, discountType]);

    useEffect(() => {
        const container = scrollContainerRef.current;
        if (container) {
            checkScroll();
            container.addEventListener("scroll", checkScroll);
            window.addEventListener("resize", checkScroll);
            return () => {
                container.removeEventListener("scroll", checkScroll);
                window.removeEventListener("resize", checkScroll);
            };
        }
    }, []);

    useEffect(() => {
        checkOverflow();
        window.addEventListener("resize", checkOverflow);
        return () => window.removeEventListener("resize", checkOverflow);
    }, [thumbnailImages]);

    const numericRating =
        average_rating === undefined || average_rating === null ? 0 : Number(average_rating);
    const formattedRating = Number.isNaN(numericRating) ? "0.0" : numericRating.toFixed(1);
    const intRating = Math.floor(numericRating);
    const stars = Array(5)
        .fill(0)
        .map((_, index) => {
            if (numericRating === 0) {
                return (
                    <StarBorder
                        key={index}
                        sx={{
                            width: 15,
                            height: 15,
                            color: themeConfig.colors.text.secondary,
                        }}
                    />
                );
            } else {
                return index < intRating ? (
                    <Star
                        key={index}
                        sx={{
                            width: 15,
                            height: 15,
                            color: themeConfig.colors.text.secondary,
                        }}
                    />
                ) : (
                    <StarBorder
                        key={index}
                        sx={{
                            width: 15,
                            height: 15,
                            color: themeConfig.colors.text.secondary,
                        }}
                    />
                );
            }
        });

    return (
        <Box>
            <Grid container spacing={3}>
                {showAllImages && (
                    <Grid item sx={{ display: { xs: "block", md: "block" } }} xs={4} md={2}>
                        <Box sx={{ position: "relative" }}>
                            {hasOverflow && (
                                <Box
                                    sx={{
                                        position: "absolute",
                                        top: 0,
                                        left: 0,
                                        right: 0,
                                        height: 24,
                                        background: "linear-gradient(to top, transparent, rgba(255,255,255,0.9))",
                                        display: "flex",
                                        justifyContent: "center",
                                        alignItems: "center",
                                        zIndex: 1,
                                        pointerEvents: "none",
                                    }}
                                >
                                    <ChevronUp size={20} color={theme.palette.primary.main} />
                                </Box>
                            )}
                            <Box
                                ref={scrollContainerRef}
                                sx={{
                                    display: "flex",
                                    flexDirection: "column",
                                    gap: 2,
                                    height: { xs: 260, sm: 280, md: 300, lg: 360, xl: 410 },
                                    overflowY: "auto",
                                    overflowX: "hidden",
                                    scrollbarWidth: "none",
                                    "&::-webkit-scrollbar": { display: "none" },
                                    scrollBehavior: "smooth",
                                    pt: hasOverflow ? 3 : 0,
                                    pb: hasOverflow ? 3 : 0,
                                }}
                            >
                                {thumbnailImages.map((item, index) => (
                                    <Box
                                        key={index}
                                        onClick={() => item.type === 'video' ? handleVideoThumbnailClick(item.src) : handleThumbnailClick(item)}
                                        sx={{
                                            position: "relative",
                                            width: { xs: "80px", sm: "90px", md: "100%" },
                                            aspectRatio: "1 / 1", // Modern CSS aspect ratio for perfect square
                                            minWidth: 0, // Prevent flex item from overflowing
                                            flexShrink: 0, // Prevent shrinking
                                            boxSizing: "border-box", // include border in sizing
                                            borderRadius: { xs: 0.5, sm: 0.75, md: 1 },
                                            border: (() => {
                                                // For video thumbnails, check if video modal is open and current video matches
                                                if (item.type === 'video') {
                                                    return (isVideoModalOpen && currentVideoUrl === item.src)
                                                        ? `${isMobile ? '1.5px' : '2px'} solid ${theme.palette.primary.main}`
                                                        : `${isMobile ? '1.5px' : '2px'} solid transparent`;
                                                }
                                                // For image thumbnails, check if it matches main image
                                                else {
                                                    return mainImage === item
                                                        ? `${isMobile ? '1.5px' : '2px'} solid ${theme.palette.primary.main}`
                                                        : `${isMobile ? '1.5px' : '2px'} solid transparent`;
                                                }
                                            })(),
                                            backgroundColor: item.type === "video" ? "#172033" : "transparent",
                                            overflow: "hidden", // clip the img when scaled
                                            cursor: "pointer",
                                            transition: "border-color 0.2s ease",
                                        }}
                                    >
                                        <Box
                                            sx={{
                                                position: "absolute",
                                                top: 0,
                                                left: 0,
                                                width: "100%",
                                                height: "100%",
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "center",
                                                overflow: "hidden", // Ensure the image stays within the border
                                                borderRadius: { xs: 0.5, sm: 0.75, md: 1 }, // Match the border radius of the parent
                                            }}
                                        >
                                            {item.type === 'video' && !isYouTubeUrl(item.src) ? (
                                                // For regular videos, show video element as thumbnail
                                                <Box
                                                    component="video"
                                                    src={item.src}
                                                    muted
                                                    preload="metadata"
                                                    onError={() => {
                                                        // If video fails to load, show fallback image
                                                        console.error("Video thumbnail failed to load:", item.src);
                                                    }}
                                                    sx={{
                                                        position: "absolute",
                                                        top: 0,
                                                        left: 0,
                                                        width: "100%",
                                                        height: "100%",
                                                        objectFit: "cover",
                                                        transition: "transform 0.2s ease",
                                                        "&:hover": {
                                                            transform: { xs: "scale(1.05)", md: "scale(1.1)" },
                                                        },
                                                    }}
                                                />
                                            ) : (
                                                // For images and YouTube videos, show image thumbnail
                                                <Box
                                                    component="img"
                                                    src={item.type === 'video' ? item.thumbnail : item}
                                                    alt={item.type === 'video' ? `Product video ${index + 1}` : `Product view ${index + 1}`}
                                                    onError={handleImageError}
                                                    sx={{
                                                        position: "absolute",
                                                        top: 0,
                                                        left: 0,
                                                        width: "100%",
                                                        height: "100%",
                                                        objectFit: "cover",
                                                        transition: "transform 0.2s ease",
                                                        "&:hover": {
                                                            transform: { xs: "scale(1.05)", md: "scale(1.1)" }, // Scale the image on hover
                                                        },
                                                    }}
                                                />
                                            )}
                                            {item.type === 'video' && (
                                                <>
                                                    {/* Dark overlay for better play button visibility */}
                                                    <Box
                                                        sx={{
                                                            position: "absolute",
                                                            top: 0,
                                                            left: 0,
                                                            width: "100%",
                                                            height: "100%",
                                                            background: "linear-gradient(145deg, rgba(15, 23, 42, 0.25), rgba(15, 23, 42, 0.72))",
                                                            zIndex: 1,
                                                            pointerEvents: "none",
                                                        }}
                                                    />
                                                    {/* Play button */}
                                                    <Box
                                                        sx={{
                                                            position: "absolute",
                                                            top: "50%",
                                                            left: "50%",
                                                            transform: "translate(-50%, -50%)",
                                                            zIndex: 2,
                                                            pointerEvents: "none",
                                                        }}
                                                    >
                                                        <PlayCircle
                                                            sx={{
                                                                fontSize: { xs: 28, sm: 32, md: 35 },
                                                                color: "rgba(255, 255, 255, 0.95)",
                                                                filter: "drop-shadow(0 2px 8px rgba(0,0,0,0.5))",
                                                            }}
                                                        />
                                                    </Box>
                                                </>
                                            )}
                                        </Box>
                                    </Box>
                                ))}
                            </Box>
                            {hasOverflow && (
                                <Box
                                    sx={{
                                        position: "absolute",
                                        bottom: 0,
                                        left: 0,
                                        right: 0,
                                        height: 24,
                                        background: "linear-gradient(to bottom, transparent, rgba(255,255,255,0.9))",
                                        display: "flex",
                                        justifyContent: "center",
                                        alignItems: "center",
                                        zIndex: 1,
                                        pointerEvents: "none",
                                    }}
                                >
                                    <ChevronDown size={20} color={theme.palette.primary.main} />
                                </Box>
                            )}
                        </Box>
                    </Grid>
                )}
                <Grid item xs={8} md={5}>
                    <Box
                        sx={{
                            height: { xs: 260, sm: 260, lg: 400, xl: 480 },
                            borderRadius: "8px",
                            overflow: "hidden",
                        }}
                        width="100%"
                    >
                        {isLargeScreen ? (
                            <Grid item xs={12} md={12} id="imageMagnifyer">
                                <ImageZoom image={mainImage} />
                            </Grid>
                        ) : (
                            <CardMedia
                                component="img"
                                alt={productName}
                                height="100%"
                                width="100%"
                                image={mainImage}
                                onError={handleImageError}
                                sx={{
                                    objectFit: "cover",
                                    borderRadius: "8px",
                                    border: `0.5px solid ${themeConfig.colors.border}`,
                                }}
                            />
                        )}
                    </Box>
                </Grid>
                <Grid item xs={12} md={5}>
                    <Box sx={{ display: "flex", flexDirection: "column" }}>
                        <Typography
                            variant="h4"
                            sx={{
                                ...(titleTypographySx || {}),
                                lineHeight: "28px",
                                mb: 2,
                            }}
                        >
                            {productName}
                        </Typography>
                        <Typography
                            sx={{
                                width: "100%",
                                ...(h3titleTypographySx || {}),
                                textAlign: "justify",
                                color: themeConfig.colors.text.secondary,
                                mb: 2,
                                lineHeight: "16px",
                            }}
                        >
                            {removeHtmlTags(description)}
                        </Typography>
                        <ProductSharing
                            productName={productName}
                            priceCurrency={priceCurrency}
                            productPrice={currentCombinationPrice ?? currentPrice}
                            productImage={mainImage}
                            shopName={shopName}
                            shop={shop}
                            vendor={shopVendor}
                        />
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 3 }}>
                            <Typography sx={{ color: themeConfig.colors.text.secondary }}>{formattedRating}</Typography>
                            <Box sx={{ display: "flex", alignItems: "center" }}>{stars}</Box>
                            <Typography sx={{ color: themeConfig.colors.text.secondary }}>Ratings</Typography>
                        </Box>
                        <Box>
                            {attributeNames.map((attrName) => (
                                <Box key={attrName}>
                                    <Typography variant="h6" fontWeight={500}>
                                        {attrName}
                                    </Typography>
                                    <Box
                                        sx={{ display: "flex", gap: 1, mb: 2, flexWrap: "wrap" }}
                                    >
                                        {attributes
                                            .filter((attr) => attr?.attribute?.name === attrName)
                                            .map((attr) => (
                                                <Box
                                                    key={attr.id}
                                                    onClick={() =>
                                                        handleAttributeSelect(attrName, attr.value)
                                                    }
                                                    sx={{
                                                        borderRadius: "5px",
                                                        cursor: "pointer",
                                                        "&:hover": {
                                                            transform: "scale(1.05)",
                                                            transition: "all 0.2s ease-in-out",
                                                        },
                                                    }}
                                                >
                                                    <Chip
                                                        sx={{
                                                            width: "auto",
                                                            height: "35px",
                                                            padding: "0 8px",
                                                            border:
                                                                selectedAttributes[attrName] === attr.value
                                                                    ? `2px solid ${theme.palette.primary.main}`
                                                                    : "1px solid rgba(0, 0, 0, 0.23)",
                                                            backgroundColor: themeConfig.colors.background.neutral,
                                                            color:
                                                                selectedAttributes[attrName] === attr.value
                                                                    ? themeConfig.colors.text.primary
                                                                    : themeConfig.colors.text.secondary,
                                                            "& .MuiChip-label": {
                                                                whiteSpace: "nowrap",
                                                                overflow: "hidden",
                                                                textOverflow: "ellipsis",
                                                            },
                                                        }}
                                                        label={attr.value}
                                                        variant="outlined"
                                                    />
                                                </Box>
                                            ))}
                                    </Box>
                                </Box>
                            ))}
                        </Box>
                        {productType != "Service" && (
                            <>
                                <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
                                    {is_show_stock && attributeNames.length === 0 && (
                                        <>
                                            <Typography variant="h6" sx={{ fontWeight: 600 }}>
                                                Quantity
                                            </Typography>
                                            <Typography
                                                variant="body1"
                                                sx={{
                                                    backgroundColor: themeConfig.colors.background.neutral,
                                                    padding: "4px 12px",
                                                    borderRadius: "16px",
                                                    fontWeight: 500,
                                                    display: "inline-flex",
                                                    alignItems: "center",
                                                }}
                                            >
                                                {Math.max(0, currentCombinationStock || 0)} items
                                            </Typography>
                                        </>
                                    )}
                                    {is_show_stock &&
                                        attributeNames.length !== 0 &&
                                        mainImage !== (image || productImg) && (
                                            <Typography
                                                variant="body1"
                                                sx={{
                                                    backgroundColor: themeConfig.colors.background.neutral,
                                                    padding: "4px 12px",
                                                    borderRadius: "16px",
                                                    fontWeight: 500,
                                                    display: "inline-flex",
                                                    alignItems: "center",
                                                }}
                                            >
                                                {Math.max(0, currentCombinationStock || 0)} items
                                            </Typography>
                                        )}
                                </Box>
                                <Typography sx={{ mb: 2 }}>
                                    Minimum order quantity ({moq})
                                </Typography>
                                <Box
                                    sx={{
                                        display: "flex",
                                        justifyContent: "space-between",
                                        gap: 2,
                                        mb: 3,
                                    }}
                                >
                                    <Box
                                        sx={{
                                            display: "inline-flex",
                                            alignItems: "center",
                                            justifyContent: "space-between",
                                            backgroundColor: themeConfig?.colors?.background?.paper || "#ffffff",
                                            border: "1.5px solid",
                                            borderColor: "divider",
                                            borderRadius: "8px",
                                            width: { xs: "55%", sm: "45%", md: "42%" },
                                            minWidth: "135px",
                                            maxWidth: "165px",
                                            height: "44px",
                                            overflow: "hidden",
                                            boxShadow: "0 1px 4px rgba(0, 0, 0, 0.05)",
                                        }}
                                    >
                                        <IconButton
                                            onClick={decrementQuantity}
                                            disabled={quantity <= (Number(moq) || 1)}
                                            size="small"
                                            sx={{
                                                color: themeConfig?.colors?.text?.primary || "text.primary",
                                                backgroundColor: themeConfig?.colors?.background?.neutral || "rgba(0, 0, 0, 0.03)",
                                                width: "40px",
                                                height: "100%",
                                                borderRadius: 0,
                                                "&:hover": {
                                                    backgroundColor: "rgba(0, 0, 0, 0.08)",
                                                },
                                                "&:disabled": {
                                                    color: "text.disabled",
                                                    opacity: 0.4,
                                                },
                                            }}
                                        >
                                            <Remove sx={{ fontSize: 16 }} />
                                        </IconButton>

                                        <Box
                                            component="input"
                                            type="number"
                                            value={quantity}
                                            onChange={handleQuantityChange}
                                            onBlur={handleQuantityBlur}
                                            min={Number(moq) || 1}
                                            max={Math.min(999, currentCombinationStock || 999)}
                                            maxLength={3}
                                            aria-label="Quantity"
                                            sx={{
                                                flex: 1,
                                                width: "100%",
                                                height: "100%",
                                                textAlign: "center",
                                                border: "none",
                                                borderLeft: "1px solid",
                                                borderRight: "1px solid",
                                                borderColor: "divider",
                                                outline: "none",
                                                backgroundColor: themeConfig?.colors?.background?.paper || "#ffffff",
                                                color: themeConfig?.colors?.text?.primary || "text.primary",
                                                fontSize: "1.05rem",
                                                fontWeight: 700,
                                                MozAppearance: "textfield",
                                                "&::-webkit-outer-spin-button, &::-webkit-inner-spin-button": {
                                                    WebkitAppearance: "none",
                                                    margin: 0,
                                                },
                                                "&:focus": {
                                                    backgroundColor: "rgba(0, 0, 0, 0.02)",
                                                },
                                            }}
                                        />

                                        <IconButton
                                            onClick={incrementQuantity}
                                            disabled={quantity >= Math.min(999, currentCombinationStock || 999)}
                                            size="small"
                                            sx={{
                                                color: themeConfig?.colors?.text?.primary || "text.primary",
                                                backgroundColor: themeConfig?.colors?.background?.neutral || "rgba(0, 0, 0, 0.03)",
                                                width: "40px",
                                                height: "100%",
                                                borderRadius: 0,
                                                "&:hover": {
                                                    backgroundColor: "rgba(0, 0, 0, 0.08)",
                                                },
                                                "&:disabled": {
                                                    color: "text.disabled",
                                                    opacity: 0.4,
                                                },
                                            }}
                                        >
                                            <Add sx={{ fontSize: 18 }} />
                                        </IconButton>
                                    </Box>
                                    <Box sx={{ display: "flex", gap: 1 }}>
                                        <Box
                                            onClick={handleFavoriteClick}
                                            sx={{
                                                width: 40,
                                                height: 40,
                                                borderRadius: "50%",
                                                backgroundColor: themeConfig.colors.background.neutral,
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "center",
                                                cursor: "pointer",
                                                transition: "all 0.2s ease",
                                                "&:hover": {
                                                    transform: "scale(1.1)",
                                                },
                                            }}
                                        >
                                            <Heart
                                                size={20}
                                                style={{
                                                    color: isFavorite ? theme.palette.primary.main : "gray",
                                                    fill: isFavorite
                                                        ? theme.palette.primary.main
                                                        : "transparent",
                                                    backgroundColor: "transparent",
                                                    border: "none",
                                                }}
                                            />
                                        </Box>
                                    </Box>
                                </Box>
                            </>
                        )}
                        <Typography
                            color="error"
                            sx={{
                                fontSize: "12px",
                                mt: -3,
                                textAlign: "left",
                                width: "100%",
                                fontWeight: 500,
                                padding: "4px 0px",
                                borderRadius: "4px",
                            }}
                        >
                            {errorMessage}
                        </Typography>
                        <Box
                            sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 2,
                                mb: 2,
                            }}
                        >
                            <Typography
                                sx={{ ...(titleTypographySx || {}), }}
                            >
                                {formatPrice(currentCombinationPrice ?? currentPrice)}
                            </Typography>
                            <SourcePrice pricing={currentSourcePricing} />
                            {discount !== 0 &&
                                (currentCombinationPrice ?? currentPrice) < unitPrice && (
                                    <Typography
                                        sx={{
                                            fontSize: "18px",
                                            color: themeConfig.colors.text.secondary,
                                            textDecoration: "line-through",
                                        }}
                                    >
                                        {formatPrice(
                                            (() => {
                                                const selectedValues =
                                                    Object.values(selectedAttributes).filter(Boolean);
                                                const selectedVariation = selectedValues.join("-");
                                                const selectedCombination = combinations.find(
                                                    (comb) => comb.variation === selectedVariation
                                                );
                                                return selectedCombination
                                                    ? selectedCombination.price
                                                    : unitPrice;
                                            })()
                                        )}
                                    </Typography>
                                )}
                        </Box>
                        <Box sx={{ display: { md: "none", xs: "block" } }}>
                            {/* <Box>
                                <ProductShopCard
                                    storeEnability={storeEnability}
                                    shopName={shopName || "Shop Name Not Available"}
                                    vendorId={vendorId}
                                    shopImage={shopImage}
                                    vendorDetails={vendorDetails}
                                    average_rating={average_rating || 0}
                                    shopPhoneNumber={shopPhoneNumber}
                                    shopAddress_line1={shopAddress_line1}
                                    shopAddress_line2={shopAddress_line2}
                                    city={city}
                                    zip_code={zip_code}
                                    district={district}
                                    orderCount={orderCount}
                                    verified={verified}
                                />
                            </Box> */}
                            <Box sx={{ my: 1 }}>
                                <DelivaryCard
                                    freeShiping={freeShiping}
                                    is_pickup_available={is_pickup_available}
                                    is_shipping_available={is_shipping_available}
                                    shippingCost={shippingCost}
                                    shippingDays={shippingDays}
                                />
                            </Box>
                        </Box>
                    </Box>
                    {isMobile && (
                        <Box
                            sx={{
                                display: "flex",
                                flexDirection: "column",
                                gap: 1,
                            }}
                        >
                            {buttons}
                        </Box>
                    )}
                </Grid>
            </Grid>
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
                        bgcolor: "background.paper",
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
                            bgcolor: "rgba(0, 0, 0, 0.5)",
                            color: themeConfig.colors.background.paper,
                            "&:hover": {
                                bgcolor: "rgba(0, 0, 0, 0.7)",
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
                                        height: { xs: "50.6vw", sm: "45vw", md: "394px" }, // 16:9 aspect ratio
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
                                        style={{
                                            borderRadius: "8px",
                                        }}
                                        onError={(e) => {
                                            console.error("YouTube video failed to load:", e);
                                        }}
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
                                    onError={(e) => {
                                        console.error("Video failed to load:", e);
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
        </Box>
    );
};

export default ProductImages;

