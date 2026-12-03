import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "@/lib/router";
import Swal from "sweetalert2";
import ProductsService from "../../service/product/ProductsService.js";
import { setOrderData } from "../../features/buyNowSlice.js";
import { DEFAULT_PRODUCT_IMAGE, handleImageError as applyMediaFallback } from "../../utils/mediaUtils.js";
import calculateDiscountedPrice from "../../utils/discount.js";
import { useCurrentShopSlug } from "../../utils/shopUtils.js";

export const isYouTubeUrl = (url) => {
    return Boolean(url && (url.includes("youtube.com") || url.includes("youtu.be")));
};

export const getYouTubeEmbedUrl = (url) => {
    if (!url) return "";
    let videoId = "";
    if (url.includes("youtube.com/watch?v=")) {
        videoId = url.split("v=")[1]?.split("&")[0];
    } else if (url.includes("youtu.be/")) {
        videoId = url.split("youtu.be/")[1]?.split("?")[0];
    } else if (url.includes("youtube.com/embed/")) {
        videoId = url.split("embed/")[1]?.split("?")[0];
    }
    return videoId ? `https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1` : url;
};

export const getYouTubeThumbnail = (url) => {
    if (!url) return "";
    let videoId = "";
    if (url.includes("youtube.com/watch?v=")) {
        videoId = url.split("v=")[1]?.split("&")[0];
    } else if (url.includes("youtu.be/")) {
        videoId = url.split("youtu.be/")[1]?.split("?")[0];
    } else if (url.includes("youtube.com/embed/")) {
        videoId = url.split("embed/")[1]?.split("?")[0];
    }
    return videoId ? `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg` : "";
};

export default function useProductImages(props) {
    const {
        id,
        productName,
        image,
        unitPrice = 0,
        discount = 0,
        discountType = "",
        attributes = [],
        combinations = [],
        currentStock = 0,
        video_url,
        additionalImages = [],
        isWishlist = false,
        moq = 1,
        errorMessagePI = "",
        onAttributeSelect = () => {},
    } = props || {};

    const dispatch = useDispatch();
    const navigate = useNavigate();
    const orderDetails = useSelector((state) => state.buyNow.orderData);
    const user = useSelector((state) => state.user.user);
    const accessToken = user?.access_token;
    const shopSlug = useCurrentShopSlug();

    const [selectedAttributes, setSelectedAttributes] = useState({});
    const [quantity, setQuantity] = useState(1);
    const [currentCombinationStock, setCurrentCombinationStock] = useState(
        Math.max(0, Number(currentStock) || 0)
    );
    const [mainImage, setMainImage] = useState(image || DEFAULT_PRODUCT_IMAGE);
    const [currentCombinationPrice, setCurrentCombinationPrice] = useState(unitPrice);
    const [isFavorite, setIsFavorite] = useState(Boolean(isWishlist));
    const [isLoading, setIsLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const [isMainProductImage, setIsMainProductImage] = useState(true);
    const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
    const [currentVideoUrl, setCurrentVideoUrl] = useState("");

    const scrollContainerRef = useRef(null);
    const [showScrollIndicator, setShowScrollIndicator] = useState(false);
    const [hasOverflow, setHasOverflow] = useState(false);
    const [isAtTop, setIsAtTop] = useState(true);
    const [isAtBottom, setIsAtBottom] = useState(false);

    const attributeNames = [
        ...new Set(attributes?.map((attr) => attr?.attribute?.name).filter(Boolean)),
    ];

    const thumbnailImages = [
        image || DEFAULT_PRODUCT_IMAGE,
        ...(video_url
            ? [
                  {
                      type: "video",
                      src: video_url,
                      thumbnail: isYouTubeUrl(video_url)
                          ? getYouTubeThumbnail(video_url)
                          : video_url,
                      title: "Product Video",
                  },
              ]
            : []),
        ...combinations
            .filter((comb) => comb?.image)
            .map(
                (comb) =>
                    `${process.env.NEXT_PUBLIC_BASE_URL}/media/${comb.image}?type=brand`
            ),
        ...additionalImages
            .filter(Boolean)
            .map((img) => `${process.env.NEXT_PUBLIC_BASE_URL}/media/${img}?type=brand`),
    ].filter(Boolean);

    const findCombinationByImage = (imagePath) => {
        if (!imagePath || typeof imagePath !== "string") return undefined;
        const imageFilename = imagePath.split("/").pop().split("?")[0];
        return combinations.find((comb) => comb.image === imageFilename);
    };

    const handleImageError = applyMediaFallback(DEFAULT_PRODUCT_IMAGE);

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

        const newQuantity = parseInt(value, 10);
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
        if (!/^[0-9]+$/.test(String(quantity))) {
            setErrorMessage("Please enter a valid number");
            return;
        }
        if (moq && quantity < moq) {
            setErrorMessage(`Minimum order quantity is ${moq}`);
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

    const handleThumbnailClick = (selectedItem) => {
        if (!selectedItem) return;

        if (typeof selectedItem === "object" && selectedItem?.type === "video") {
            handleVideoThumbnailClick(selectedItem.src);
            return;
        }

        const selectedImage = typeof selectedItem === "string" ? selectedItem : selectedItem?.src;
        if (!selectedImage) return;

        setMainImage(selectedImage);

        const isAdditional = additionalImages.some(
            (img) => typeof selectedImage === "string" && selectedImage.includes(img)
        );
        const isMain = selectedImage === (image || productImg);
        setIsMainProductImage(isMain);

        if (isMain) {
            setSelectedAttributes({});
            setCurrentCombinationStock(Math.max(0, Number(currentStock) || 0));
            const baseDiscountedPrice = calculateDiscountedPrice(
                unitPrice,
                discountType,
                discount
            );
            setCurrentCombinationPrice(baseDiscountedPrice);

            dispatch(
                setOrderData({
                    combinationId: 0,
                    quantity: quantity || 1,
                    price: baseDiscountedPrice,
                    stock: currentStock,
                })
            );
            onAttributeSelect(false);
            return;
        }

        const combination = findCombinationByImage(selectedImage);

        if (combination) {
            const variationValues = combination.variation?.split("-") || [];
            const newSelectedAttributes = {};
            attributeNames.forEach((attrName, index) => {
                if (index < variationValues.length) {
                    newSelectedAttributes[attrName] = variationValues[index];
                }
            });

            setSelectedAttributes(newSelectedAttributes);
            setCurrentCombinationStock(Math.max(0, Number(combination.stock) || 0));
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
                    quantity: quantity || 1,
                    price: discountedPrice,
                    stock: combination.stock,
                })
            );
            onAttributeSelect(true);
        } else if (!isAdditional) {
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
                    quantity: quantity || 1,
                    price: baseDiscountedPrice,
                    stock: currentStock,
                })
            );
            onAttributeSelect(false);
        }
    };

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
            setCurrentCombinationStock(Math.max(0, Number(combination.stock) || 0));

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
                    quantity: quantity || 1,
                    price: discountedPrice,
                    stock: combination.stock,
                })
            );
        } else {
            setMainImage(image || productImg);
            setCurrentCombinationStock(Math.max(0, Number(currentStock) || 0));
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
                    quantity: quantity || 1,
                    price: baseDiscountedPrice,
                    stock: currentStock,
                })
            );
        }
    };

    const handleVideoThumbnailClick = (videoUrl) => {
        let formattedUrl = videoUrl;
        if (isYouTubeUrl(videoUrl)) {
            formattedUrl = videoUrl;
        } else if (videoUrl && !videoUrl.startsWith("http") && !videoUrl.startsWith("blob:")) {
            formattedUrl = `${process.env.NEXT_PUBLIC_BASE_URL}/media/${videoUrl}`;
        }
        setCurrentVideoUrl(formattedUrl);
        setIsVideoModalOpen(true);
    };

    const handleCloseVideoModal = () => {
        setIsVideoModalOpen(false);
        setTimeout(() => {
            setCurrentVideoUrl("");
        }, 300);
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
                    variation_id: orderDetails?.combinationId,
                });
                setIsFavorite(false);
                Toast.fire({
                    icon: "success",
                    title: `${productName || "Product"} removed from wishlist successfully!`,
                });
            } else {
                const payload = orderDetails?.combinationId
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
                    title: `${productName || "Product"} added to wishlist successfully!`,
                });
            }
        } catch (error) {
            console.error("Failed to add product to wishlist:", error?.message);
            Toast.fire({
                icon: "error",
                title: "Product already in wishlist",
            });
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (errorMessagePI) setErrorMessage(errorMessagePI);
    }, [errorMessagePI]);

    useEffect(() => {
        if (isWishlist !== undefined) setIsFavorite(Boolean(isWishlist));
    }, [isWishlist]);

    useEffect(() => {
        setMainImage(image || productImg);
    }, [image]);

    useEffect(() => {
        setCurrentCombinationStock(Math.max(0, Number(currentStock) || 0));
        combinationValidate();
    }, [currentStock]);

    useEffect(() => {
        combinationValidate();
    }, [selectedAttributes, quantity, unitPrice, discount, discountType]);

    return {
        selectedAttributes,
        quantity,
        currentCombinationStock,
        mainImage,
        currentCombinationPrice,
        isFavorite,
        isLoading,
        errorMessage,
        setErrorMessage,
        attributeNames,
        thumbnailImages,
        isVideoModalOpen,
        currentVideoUrl,
        scrollContainerRef,
        hasOverflow,
        isAtTop,
        isAtBottom,
        handleThumbnailClick,
        handleAttributeSelect,
        handleQuantityChange,
        handleQuantityBlur,
        incrementQuantity,
        decrementQuantity,
        handleFavoriteClick,
        handleVideoThumbnailClick,
        handleCloseVideoModal,
        handleImageError,
    };
}
