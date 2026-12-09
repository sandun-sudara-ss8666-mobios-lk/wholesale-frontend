import {lazy, useEffect, useRef, useState} from "react";
import PropTypes from "prop-types";
import getTemplateName from "../../../../utils/getTemplateName.js";
import {ProductCardTemplateProps, productShape} from "./ProductCard.type.js";
import {useNavigate} from "@/lib/router";
import {useSelector} from "react-redux";
import ProductsService from "../../../../service/product/ProductsService.js";
import QuotationService from "../../../../service/quotation/QuotationService.js";
import Swal from "sweetalert2";
import {useThemeConfig} from "../../../../context/themeHooks.js";
import {useCurrentShopSlug, useCurrentShopThemeId} from "../../../../utils/shopUtils.js";
import {useCart} from "../../../../utils/CartProvider.jsx";
import QuickViewModal from "../../../quick-view-modal/QuickViewModal.jsx";
import useFormatPrice from "@/hooks/useShopCurrency.js";
import { productCardPricing } from "@/utils/cardPricing.js";
import { DEFAULT_PRODUCT_IMAGE, handleImageError as applyMediaFallback, toImageSrc } from "../../../../utils/mediaUtils.js";

const productImageZoomSx = {
    overflow: "hidden",
    "@media (hover: hover) and (prefers-reduced-motion: no-preference)": {
        "& > img": {
            transformOrigin: "var(--product-zoom-origin, center)",
            transition: "transform 250ms ease",
        },
        "&:hover > img": { transform: "scale(1.12)" },
    },
};

function trackProductImagePointer(event) {
    const frame = event.currentTarget;
    const bounds = frame.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const x = (event.clientX - bounds.left) / bounds.width * 100;
    const y = (event.clientY - bounds.top) / bounds.height * 100;
    frame.style.setProperty("--product-zoom-origin", `${x}% ${y}%`);
}

const components = {
    default: lazy(() => import("./template/ProductCard.default.jsx")),
    black: lazy(() => import("./template/ProductCard.black.jsx")),
    classic: lazy(() => import("./template/ProductCard.classic.jsx")),
    minimalist: lazy(() => import("./template/ProductCard.minimalist.jsx")),
    modern: lazy(() => import("./template/ProductCard.modern.jsx")),
};

const normalizeCard = (props) => {
    const product = props.product || {};

    return {
        source_pricing: props.source_pricing || product.source_pricing,
        title: props.productTitle ?? product.name ?? product.title ?? "No Title",
        description: props.productDescription ?? product.short_description ?? "",
        imageSrc: toImageSrc(props.productImg ?? product.thumbnail ?? product.image ?? "", ""),
        price: props.price ?? props.currentPrice ?? product.unit_price ?? "",
        currentPrice: props.currentPrice ?? props.price ?? product.unit_price ?? "",
        strikePrice: props.strikePrice ?? props.oldPrice ?? null,
        oldPrice: props.oldPrice ?? props.strikePrice ?? null,
        discount: props.discount ?? product.discount ?? "",
        discountType: props.discount_type ?? product.discount_type ?? "",
        brandName: props.brandName ?? product.brand?.name ?? "",
        shopName: props.shopName ?? product.shop?.name ?? "",
        productType: props.productType ?? product.product_type?.name ?? "Physical",
        stockCount: props.stockCount ?? product.current_stock,
        soldCount: props.soldCount ?? product.order_count,
        moq: props.moq ?? product.minimum_order_qty,
        verified: typeof props.verified === "boolean" ? props.verified : product.shop?.vendor?.is_verified === "Y",
        isNewProduct: props.isNewProduct ?? product.is_new_product,
        isQuotationEnable: props.isQuotationEnable ?? product.is_quotation_enabled,
        badgeLabel: props.BadgeLable ?? product.badge_label ?? "",
        isWishlist: props.isWishlist ?? product.isWishList ?? false,
        productId: props.id ?? product.id,
        productSlug: props.slug ?? product.slug,
        combinationId: props.combinationId,
        vendorId: props.vendorId,
        is_shipping_available: props.is_shipping_available ?? product.is_shipping_available,
        is_pickup_available: props.is_pickup_available ?? product.is_pickup_available,
        free_shipping: props.free_shipping ?? product.free_shipping,
        is_free_delivery: props.is_free_delivery ?? product.is_free_delivery,
        is_contact_delivery_available: props.is_contact_delivery_available ?? product.is_contact_delivery_available,
        onClick: props.onClick,
    };
};

const ProductCard = ({...props}) => {
    const templateId = useCurrentShopThemeId()
    const SelectedComponent = components[getTemplateName(templateId)] || components.default;
    const card = productCardPricing(normalizeCard(props), props.product);
    const formatPrice = useFormatPrice(card.currency);

    const navigate = useNavigate();
    const {themeConfig} = useThemeConfig();
    const {cartProducts, fetchCartDetails, fetchQuotationCartDetails} = useCart();
    const {user: userAllDetails} = useSelector((state) => state.user);
    const user = useSelector((state) => state.user.user);
    const accessToken = user?.access_token;
    const shopSlug = useCurrentShopSlug();

    const [isHovered, setIsHovered] = useState(false);
    const [isInCart, setIsInCart] = useState(false);
    const [isInWishList, setIsInWishList] = useState(card.isWishlist || false);
    const [isLoading, setIsLoading] = useState(false);
    const [isImageLoaded, setIsImageLoaded] = useState(false);
    const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);
    const [quickViewProductDetails, setQuickViewProductDetails] = useState(null);
    const [alertState, setAlertState] = useState({open: false, message: "", severity: "success"});

    const titleRef = useRef(null);
    const shopNameRef = useRef(null);
    const [isTitleTruncated, setIsTitleTruncated] = useState(false);
    const [isShopNameTruncated, setIsShopNameTruncated] = useState(false);

    const handleCloseAlert = () => setAlertState((prev) => ({...prev, open: false}));

    const getFormattedDiscount = () => {
        if (!card.discount || card.discount <= 0) return null;
        if (card.discountType === "FLAT") return ` ${formatPrice(card.discount)}`;
        if (card.discountType === "PERCENT") return `${card.discount}%`;
        return null;
    };

    const stockInfo = (() => {
        if (card.stockCount > 10) return {text: "In Stock", color: themeConfig.colors.success.main, displayCount: false};
        if (card.stockCount > 0) return {text: `${card.stockCount} left`, color: themeConfig.colors.warning.main, displayCount: true};
        return {text: "Out of Stock", color: themeConfig.colors.error.main, displayCount: false};
    })();

    useEffect(() => {
        const checkTruncation = () => {
            if (titleRef.current) setIsTitleTruncated(titleRef.current.scrollWidth > titleRef.current.clientWidth);
            if (shopNameRef.current) setIsShopNameTruncated(shopNameRef.current.scrollWidth > shopNameRef.current.clientWidth);
        };

        checkTruncation();
        window.addEventListener("resize", checkTruncation);
        return () => window.removeEventListener("resize", checkTruncation);
    }, [card.title, card.shopName]);

    useEffect(() => {
        const existingCartItem = cartProducts.some((item) => {
            const itemProductId = item?.product_id ?? item?.product?.id;
            const itemVariationId = item?.variation_id ?? item?.productAttributeCombination?.id;

            return (
                String(itemProductId) === String(card.productId) &&
                (card.combinationId == null
                    ? itemVariationId == null
                    : String(itemVariationId) === String(card.combinationId))
            );
        });

        setIsInCart(existingCartItem);
    }, [card.productId, card.combinationId, cartProducts]);

    useEffect(() => {
        const bridgedVendor = localStorage.getItem("vendorDetailsBridge");
        const alreadyHasSession = sessionStorage.getItem("vendorDetails");
        if (bridgedVendor && !alreadyHasSession) {
            sessionStorage.setItem("vendorDetails", bridgedVendor);
            localStorage.removeItem("vendorDetailsBridge");
        }
    }, []);

    const fetchProductData = async (productId) => {
        try {
            setIsLoading(true);
            const response = await ProductsService.getProduct({product_id: productId, page: "1", limit: "4"});
            if (response?.data) {
                setQuickViewProductDetails(response.data);
                return response.data;
            }
            return null;
        } catch (err) {
            console.error("Failed to fetch product:", err);
            return null;
        } finally {
            setIsLoading(false);
        }
    };

    const handleProductClick = (openInNewWindow = false) => {
        if (typeof card.onClick === "function" && !openInNewWindow) {
            card.onClick(card);
            return;
        }

        const productUrl = `/products/${card.productSlug || "default-slug"}/${card.productId || "default-id"}`;
        const vendorDetails = JSON.parse(sessionStorage.getItem("vendorDetails"));
        if (openInNewWindow) {
            const newWindow = window.open(productUrl, "_blank");
            if (newWindow) {
                newWindow.name = JSON.stringify({vendorDetails, vendorId: card.vendorId});
            }
        } else {
            navigate(productUrl, {state: {vendorDetails, vendorId: card.vendorId}});
        }
    };

    const handleProtectedProductAction = () => {
        if (!accessToken) {
            navigate(`/login`);
            return true;
        }

        if (card.combinationId) {
            const productUrl = `/products/${card.productSlug || "default-slug"}/${card.productId || "default-id"}`;
            window.open(productUrl, "_blank", "noopener,noreferrer");
            return true;
        }

        return false;
    };

    const handleCartClick = async () => {
        if (card.combinationId) {
            const productUrl = `/products/${card.productSlug || "default-slug"}/${card.productId || "default-id"}`;
            window.open(productUrl, "_blank", "noopener,noreferrer");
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
            const response = await ProductsService.addProductToCart({
                user_id: user?.id ?? null,
                product_id: card.productId,
                qty: 1,
                product: {
                    ...(props.product || {}),
                    ...card,
                    current_stock: card.stockCount ?? props.product?.current_stock,
                    is_shipping_available: card.is_shipping_available ?? props.product?.is_shipping_available,
                    is_pickup_available: card.is_pickup_available ?? props.product?.is_pickup_available,
                    free_shipping: card.free_shipping ?? props.product?.free_shipping,
                    is_free_delivery: card.is_free_delivery ?? props.product?.is_free_delivery,
                    is_contact_delivery_available: card.is_contact_delivery_available ?? props.product?.is_contact_delivery_available,
                },
            });
            if (response.status === 400) {
                Toast.fire({icon: "warning", title: response.message});
                return;
            }
            fetchCartDetails(user?.id ?? null);
            setIsInCart(true);
            Toast.fire({icon: "success", title: `${card.title} added to cart successfully!`});
        } catch (error) {
            const errorMessage = error.response?.data?.message || error.message || "Product is currently out of stock";
            Toast.fire({icon: "error", title: errorMessage});
            console.error("Add to cart error:", error);
        } finally {
            setIsLoading(false);
            window.dispatchEvent(new Event("cart-updated"));
        }
    };

    const handleRequestQuotation = async () => {
        if (handleProtectedProductAction()) return;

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
            const payload = {user_id: user.id, product_id: card.productId, qty: 1};
            await QuotationService.addProductToCart(payload);
            fetchQuotationCartDetails(user.id);
            Toast.fire({icon: "success", title: `${card.title} added to quotation successfully!`});
        } catch (error) {
            console.error("Failed to add product to quotation", error);
            Toast.fire({icon: "error", title: "Failed to add product to quotation"});
        } finally {
            setIsLoading(false);
            window.dispatchEvent(new Event("quotation-updated"));
        }
    };

    const toggleCart = async () => {
        if (isLoading) return;
        try {
            await handleCartClick();
        } catch (error) {
            console.error("Error toggling cart:", error);
        }
    };

    const handleWishListToggle = async () => {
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
            if (isInWishList) {
                const response = await ProductsService.removeProductFromWishList({
                    user_id: user.id,
                    product_id: card.productId
                });
                if (response.status === 200) {
                    Toast.fire({icon: "success", title: `${card.title} removed from Wish List`});
                    setIsInWishList(false);
                } else {
                    Toast.fire({icon: "error", title: "Failed to remove from Wish List"});
                }
            } else {
                const response = await ProductsService.addProductToWishlist({
                    user_id: user.id,
                    product_id: card.productId
                });
                if (response.status === 201) {
                    Toast.fire({icon: "success", title: `${card.title} added to Wish List`});
                    setIsInWishList(true);
                } else {
                    Toast.fire({icon: "error", title: "Failed to add to Wish List"});
                }
            }
        } catch (error) {
            Toast.fire({icon: "error", text: `${card.title} Failed to update Wish List`});
            console.error("Wish List error:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleQuickViewOpen = async (action) => {
        if (isLoading) return;
        const fetchedProduct = await fetchProductData(card.productId);
        const hasCombinations = !!(fetchedProduct?.combination && fetchedProduct.combination.length > 0);
        if (hasCombinations) {
            setIsQuickViewOpen(true);
        } else if (action === "cart") {
            toggleCart();
        } else if (action === "quotation") {
            handleRequestQuotation();
        }
    };

    const ui = {
        productImageZoomSx,
        trackProductImagePointer,
        themeConfig,
        isHovered,
        isInCart,
        isInWishList,
        isLoading,
        isImageLoaded,
        isQuickViewOpen,
        isTitleTruncated,
        isShopNameTruncated,
        alertState,
        stockInfo,
        formattedDiscount: getFormattedDiscount(),
        primaryColor: themeConfig.colors.primary.main,
        primaryLighter: themeConfig?.colors?.primary?.lighter || "#ffffff",
        displayImageSrc: card.imageSrc || DEFAULT_PRODUCT_IMAGE,
        handleCloseAlert,
        handleCardClick: () => handleProductClick(),
        handleProductClick,
        handleMouseEnter: () => setIsHovered(true),
        handleMouseLeave: () => setIsHovered(false),
        handleCartClick,
        handleRequestQuotation,
        toggleCart,
        handleWishListToggle,
        handleQuickViewOpen,
        handleImageLoad: () => setIsImageLoaded(true),
        handleImageError: (event) => {
            setIsImageLoaded(true);
            applyMediaFallback(DEFAULT_PRODUCT_IMAGE)(event);
        },
        titleRef,
        shopNameRef,
        onProductClick: handleProductClick,
    };

    return SelectedComponent ? (
        <>
            <SelectedComponent card={card} ui={ui}/>
            <QuickViewModal
                open={isQuickViewOpen}
                handleClose={() => setIsQuickViewOpen(false)}
                productDetails={
                    quickViewProductDetails || {
                        id: card.productId,
                        productTitle: card.title,
                        isWishlist: card.isWishlist,
                        price: card.price,
                        is_buy_enabled: true,
                        productImg: card.imageSrc,
                        combinations: [],
                        attributeValues: [],
                        image: card.imageSrc,
                        additionalImages: [],
                        currentStock: card.stockCount,
                        strikePrice: card.strikePrice,
                        discount: card.discount,
                        discount_type: card.discountType,
                        productDescription: card.description,
                    }
                }
                quotation={card.isQuotationEnable}
            />
        </>
    ) : null;
};

ProductCard.propTypes = {
    ...ProductCardTemplateProps,
    product: productShape,
    templateId: PropTypes.number,
};

export default ProductCard;
