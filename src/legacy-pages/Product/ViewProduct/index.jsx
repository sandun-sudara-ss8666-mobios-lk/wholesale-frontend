import { lazy, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "@/lib/router";
import { useMediaQuery, useTheme } from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import Swal from "sweetalert2";
import getTemplateName from "../../../utils/getTemplateName.js";
import { useCurrentShopSlug, useCurrentShopThemeId } from "../../../utils/shopUtils.js";
import ProductsService from "../../../service/product/ProductsService.js";
import CategoryService from "../../../service/category/CategoryService.js";
import OrderService from "../../../service/createOrder/OrderService.js";
import QuotationService from "../../../service/quotation/QuotationService.js";
import PageService from "../../../service/mainServices/PageService.js";
import { clearBuyNowData, setOrderData, setShippingFormData } from "../../../features/buyNowSlice.js";
import { clearCheckoutData } from "../../../features/checkoutSlice.js";
import { useCart } from "../../../utils/CartProvider.jsx";
import store from "@/store/store.js";
import { useThemeConfig } from "../../../context/themeHooks.js";
import productImg from "../../../assets/img/ShopBuddyProduct.png";
import { ProductDetailProvider } from "../../../context/ProductDetailContext.jsx";

import { productDetailPricing } from "../../../utils/productDetailPricing.js";

const components = {
    default: lazy(() => import("./template/ViewProduct.default.jsx")),
    black: lazy(() => import("./template/ViewProduct.black.jsx")),
    classic: lazy(() => import("./template/ViewProduct.classic.jsx")),
    minimalist: lazy(() => import("./template/ViewProduct.minimalist.jsx")),
    modern: lazy(() => import("./template/ViewProduct.modern.jsx")),
};

const defaultPageContent = {
    buyNowBtnText: "Buy Now",
    addToCartBtnText: "Add to Cart",
    showAllImages: true,
    showAvailableStock: true,
};

const calculatePrice = (price, discountType = "", discountValue = 0) => {
    const normalizedType = discountType.trim().toUpperCase();
    if (normalizedType === "PERCENT") return price - price * (discountValue / 100);
    if (normalizedType === "FLAT") return price - discountValue;
    return price;
};

const createToast = () => Swal.mixin({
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

const useViewProductController = () => {
    const { productSlug, productId } = useParams();
    const { pathname, state } = useLocation();
    const navigate = useNavigate();
    const theme = useTheme();
    const { themeConfig } = useThemeConfig();
    const dispatch = useDispatch();
    const { fetchCartDetails, fetchQuotationCartDetails } = useCart();
    const shopSlug = useCurrentShopSlug();
    const user = useSelector((reduxState) => reduxState.user.user);
    const { user: userAllDetails } = useSelector((reduxState) => reduxState.user);
    const orderDetails = useSelector((reduxState) => reduxState.buyNow.orderData);
    const accessToken = user?.access_token;
    const token = store.getState()?.user?.user?.access_token;
    const renderCount = useRef(0);
    const [detailError, setDetailError] = useState("");
    const [product, setProduct] = useState([]);
    const [productCategory, setProductCategory] = useState([]);
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(false);
    const [tabValue, setTabValue] = useState(0);
    const [isInCart, setIsInCart] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [isAttributeSelected, setIsAttributeSelected] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const [errorMessagePI, setErrorMessagePI] = useState("");
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [activeTab, setActiveTab] = useState("Description");
    const [pageContent, setPageContent] = useState(defaultPageContent);
    const [pageLoading, setPageLoading] = useState(true);
    const [response, setResponse] = useState(null);
    const isSmall = useMediaQuery("(max-width: 375px)");
    const isMedium = useMediaQuery("(min-width: 376px) and (max-width: 1199px)");
    const isLarge = useMediaQuery("(min-width: 1200px) and (max-width: 1999px)");
    const isExtraLarge = useMediaQuery("(min-width: 2000px)");
    const isMdUp = useMediaQuery(theme.breakpoints.up("md"));
    const maxItems = isMdUp ? 12 : 6;
    const hasCombination = Boolean(
        orderDetails?.combinationId &&
        product?.combination &&
        product.combination.length > 0
    );
    const selectedCombination = hasCombination
        ? product.combination.find((c) => c.id === orderDetails.combinationId)
        : null;
    const availableStock = hasCombination
        ? Math.max(0, Number(selectedCombination?.stock ?? orderDetails?.stock ?? 0))
        : Math.max(0, Number(product?.current_stock) || 0);
    const combinaionStock = availableStock;
    const displayProduct = useMemo(() => productDetailPricing(product), [product]);
    const calculatedPrice = calculatePrice(displayProduct.unit_price, displayProduct.discount_type || "", displayProduct.discount);
    const categoryId = product?.category?.id || null;
    const slug = product?.category?.slug || null;

    const getPageLimit = () => {
        if (isSmall) return 4;
        if (isMedium) return 6;
        if (isLarge) return 6;
        if (isExtraLarge) return 6;
        return 6;
    };

    const getVendorIdFromNavigation = () => {
        if (state?.vendorId) return state.vendorId;
        try {
            if (typeof window !== "undefined" && window.name) {
                const tabData = JSON.parse(window.name);
                if (tabData.vendorId) return tabData.vendorId;
            }
        } catch (e) {
            console.error("Could not parse window.name", e);
        }
        return null;
    };

    const navigationVendorId =
        getVendorIdFromNavigation() ||
        product?.shop?.vendor?.id ||
        null;

    const fetchDefaultAddress = async (userId) => {
        if (!userId) return;

        try {
            const result = await OrderService.getDefaultAddress({ user_id: userId });
            setResponse(result);
            dispatch(setShippingFormData(result));
        } catch (err) {
            console.error("default address fetching failed : ", err);
        }
    };

    const fetchProductData = useCallback(async () => {
        try {
            setDetailError("");
            setProduct([]);
            setLoading(true);
            const productResponse = await ProductsService.getProduct({
                product_id: productId,
                user_id: userAllDetails?.id,
                page: "1",
                limit: "4",
            });
            if (productResponse?.data) {
                setProduct(productResponse.data);
                return productResponse.data;
            }
        } catch (err) {
            setDetailError(err.message);
        } finally {
            setLoading(false);
        }
        return null;
    }, [productId, shopSlug, userAllDetails?.id]);

    const fetchProductCategoryData = useCallback(async (vendorId) => {
        try {
            const categoryResponse = await CategoryService.getCategories({ vendor_id: vendorId });
            setProductCategory(categoryResponse.data || []);
        } catch (err) {
            console.error("Failed to fetch product category:", err);
        } finally {
            setLoading(false);
        }
    }, []);

    const fetchProductReviews = useCallback(async () => {
        try {
            setLoading(true);
            const reviewResponse = await ProductsService.getReviews({ product_id: productId });
            if (reviewResponse?.data) setReviews(reviewResponse.data);
            else console.log("No reviews found in the response.");
        } catch (err) {
            console.error("Failed to fetch product reviews:", err);
        } finally {
            setLoading(false);
        }
    }, [productId]);

    const fetchPageContent = async () => {
        try {
            const contentResponse = await PageService.getPageContent({ slug: "product" });
            if (contentResponse.components) {
                const main = contentResponse.components.find((c) => c.type === "Main");
                setPageContent({
                    buyNowBtnText: main?.props.buyNowBtnText,
                    addToCartBtnText: main?.props.addToCartBtnText,
                    showAllImages: main?.settings?.showAllImages,
                    showAvailableStock: main?.settings?.showAvailableStock,
                });
            } else {
                setPageContent(defaultPageContent);
            }
        } catch {
            setPageContent(defaultPageContent);
        } finally {
            setPageLoading(false);
        }
    };

    const handleModalClose = () => setIsModalOpen(false);
    const handleAttributeSelection = (allSelected) => setIsAttributeSelected(allSelected);

    const handleTabChange = (event, newValue) => {
        event.preventDefault();
        setTabValue(newValue);
        if (newValue === 0) navigate(`/products/${productSlug}/${productId}`);
        else if (newValue === 1) navigate(`/products/${productSlug}/${productId}/customer-reviews`);
        else if (newValue === 2) navigate(`/products/${productSlug}/${productId}/specifications`);
    };

    const handleActiveTabChange = (nextTab) => {
        setActiveTab(nextTab);
        if (nextTab === "Description") navigate(`/products/${productSlug}/${productId}`);
        else if (nextTab === "Customer Reviews") navigate(`/products/${productSlug}/${productId}/customer-reviews`);
        else if (nextTab === "Specifications") navigate(`/products/${productSlug}/${productId}/specifications`);
    };

    const handleProductClick = (nextSlug, id) => {
        navigate(`/categories/${nextSlug || "default-slug"}/${id || "default-id"}`);
    };


    const validateQuantity = () => {
        const qty = Number(orderDetails?.quantity) || 1;
        if (availableStock <= 0) {
            setErrorMessage("Product is out of stock");
            return false;
        }
        if (qty > availableStock) {
            setErrorMessage("The entered quantity exceeds the available stock.");
            return false;
        }
        if (product?.minimum_order_qty && qty < product?.minimum_order_qty) {
            setErrorMessagePI(`Minimum order quantity is ${product?.minimum_order_qty}`);
            return false;
        }
        return true;
    };

    const buyNowProduct = () => {
        if (!validateQuantity()) return;
        dispatch(clearBuyNowData());
        dispatch(clearCheckoutData());
        try {
            const combinationId = orderDetails?.combinationId;
            const quantityVal = orderDetails?.quantity || 1;
            let price = product.unit_price;
            if (combinationId && product.combination) {
                const selectedCombination = product.combination.find((combo) => combo.id === combinationId);
                if (selectedCombination) price = selectedCombination.price;
            }
            const finalPrice = price;
            const data = {
                product_id: product.id,
                // TODO(BE): Add backend-generated guest_id here after the guest-session API exists.
                // guest_id: dummyGuestId,
                thumbnailImage: product.thumbnail,
                name: product.name,
                unitPrice: finalPrice,
                price: orderDetails?.price || finalPrice,
                tax_model: product?.tax_model,
                tax_type: product.tax_type,
                tax: product.tax,
                discount_type: product.discount_type,
                discount: product.discount,
                quantity: quantityVal,
                variation_id: combinationId || 0,
                variation: orderDetails?.variation,
                shopAddress_line1: product?.shop?.address_line1,
                shopAddress_line2: product?.shop?.address_line2,
                city: product?.shop?.city,
                zip_code: product?.shop?.zip_code,
                district: product?.shop?.district,
                shopName: product?.shop?.name,
                shopImage: product?.shop?.image,
                shopPhoneNumber: product?.shop?.contact,
                combinationImage: orderDetails?.combinationImage,
                shipping_cost: product?.shipping_cost,
                isMultiplyQty: product?.is_multiply_qty,
                isShippingAvailable: product?.is_shipping_available,
                isPickupAvailable: product?.is_pickup_available,
                isFreeShipping: product?.free_shipping,
                isProcessingFee: Boolean(product?.is_processing_fee),
                processingFee: Boolean(product?.is_processing_fee) ? (Number(product?.processing_fee) || 0) : 0,
                checkoutSource: "buy-now",
                product_slug: product?.slug || productSlug || "default-slug",
                product_url: pathname || `/products/${product?.slug || productSlug || "default-slug"}/${product?.id || productId}`,
            };
            if (typeof window !== "undefined") {
                const currentUrl = pathname || `/products/${product?.slug || productSlug || "default-slug"}/${product?.id || productId}`;
                window.sessionStorage.setItem("last_checkout_source", "buy-now");
                window.sessionStorage.setItem("last_product_url", currentUrl);
            }
            console.log(data);
            dispatch(setOrderData(data));
            navigate(`/checkout`, {
                state: {
                    checkoutSource: "buy-now",
                    productUrl: pathname || `/products/${product?.slug || productSlug || "default-slug"}/${product?.id || productId}`,
                    from: pathname,
                },
            });

        } catch (err) {
            console.error("Failed to buy product:", err);
        }
        fetchDefaultAddress(userAllDetails?.id);
    };

    const handleCartClick = async () => {
        if (!validateQuantity()) return;
        const Toast = createToast();
        try {
            setIsLoading(true);
            const payload = {
                user_id: user?.id ?? null,
                product_id: product.id,
                qty: orderDetails?.quantity || 1,
                product: product,
                productAttributeCombination: selectedCombination || null,
            };
            if (orderDetails?.combinationId) payload.variation_id = orderDetails.combinationId;
            const res = await ProductsService.addProductToCart(payload);
            if (res?.status === 400) {
                Toast.fire({ icon: "warning", title: res.message });
                return;
            }
            setIsInCart(true);
            fetchCartDetails(user?.id ?? null);
            Toast.fire({ icon: "success", title: `${product.name} added to cart successfully!` });
        } catch (error) {
            console.error("Failed to add product to cart:", error.message);
            const msg = error?.response?.data?.message || error?.message || "Total quantity exceeds available stock.";
            Toast.fire({ icon: "error", title: msg });
        } finally {
            setIsLoading(false);
        }
        fetchDefaultAddress(userAllDetails?.id);
    };

    const handleRequestQuotation = async () => {
        if (!accessToken) {
            navigate(`/login`);
            return;
        }

        const qty = Number(orderDetails?.quantity) || 1;
        if (availableStock > 0 && qty > availableStock) return;
        const Toast = createToast();
        try {
            setIsLoading(true);
            const payload = {
                user_id: user.id,
                product_id: product.id,
                qty: orderDetails?.quantity || 1,
            };
            if (orderDetails?.combinationId) payload.variation_id = orderDetails.combinationId;
            console.log("payload : ", payload);
            await QuotationService.addProductToCart(payload);
            fetchQuotationCartDetails(user.id);
            Toast.fire({ icon: "success", title: `${product.name} added to quotation successfully!` });
        } catch (error) {
            console.error("Failed to add product to cart:", error);
            Toast.fire({ icon: "error", title: "Failed to add product to cart!" });
        } finally {
            setIsLoading(false);
        }
        fetchDefaultAddress(userAllDetails?.id);
    };

    const handleAddToCartButtonClick = () => {
        if (!isAttributeSelected && product?.attributeValue?.length > 0) {
            setErrorMessage("Please select all variants before adding to cart");
        } else if (availableStock <= 0) {
            setErrorMessage("Product is out of stock");
        } else {
            setErrorMessage("");
            handleCartClick();
        }
    };

    const handleBuyNowButtonClick = () => {
        if (!isAttributeSelected && product?.attributeValue?.length > 0) {
            setErrorMessage("Please select all variants before proceeding");
        } else if (availableStock <= 0) {
            setErrorMessage("Product is out of stock");
        } else {
            setErrorMessage("");
            buyNowProduct();
        }
    };

    const productImageProps = {
        sourcePricing: product?.source_pricing,
        priceCurrency: displayProduct?.currency,
        id: product?.id,
        is_show_stock: pageContent?.showAvailableStock,
        showAllImages: pageContent?.showAllImages,
        isWishlist: product?.isWishList,
        productName: product?.name,
        description: product?.short_description,
        discount: displayProduct?.discount,
        discountType: displayProduct?.discount_type,
        currentPrice: calculatedPrice,
        unitPrice: displayProduct?.unit_price,
        productType: product?.product_type?.name,
        product_average_rating: product?.average_rating,
        image: product?.thumbnail ? `${process.env.NEXT_PUBLIC_BASE_URL}/media/${product.thumbnail}?type=brand` : productImg,
        additionalImages: Array.isArray(product.image) ? product.image.map((img) => img.name) : [],
        video_url: product?.video_url,
        attributes: product?.attributeValue || [],
        combinations: displayProduct?.combination || [],
        currentStock: product?.current_stock,
        order_count: product?.order_count || 0,
        moq: product?.minimum_order_qty,
        onAttributeSelect: handleAttributeSelection,
        setErrorMessage,
        errorMessagePI,
        average_rating: product?.shop?.vendor?.average_rating || 0,
        vendorId: product?.shop?.vendor?.id,
        shopImage: product?.shop?.image,
        vendorDetails: product?.shop?.vendor,
        shopPhoneNumber: product?.shop?.contact,
        shopAddress_line1: product?.shop?.address_line1,
        shopAddress_line2: product?.shop?.address_line2,
        city: product?.shop?.city,
        zip_code: product?.shop?.zip_code,
        district: product?.shop?.district,
        orderCount: product?.shop?.vendor?.order_count,
        freeShiping: product?.free_shipping,
        is_pickup_available: product?.is_pickup_available,
        is_shipping_available: product?.is_shipping_available,
        shippingCost: product?.shipping_cost,
        shippingDays: product?.shipping_days,
        storeEnability: product?.shop?.vendor?.subscriptionPlan?.is_store_enabled,
        shopName: product?.shop?.name || "Shop Name Not Available",
        shop: product?.shop,
        shopVendor: product?.shop?.vendor,
        verified: product?.shop?.vendor?.is_verified === "Y",
    };

    const deliveryProps = {
        freeShiping: product?.free_shipping,
        is_pickup_available: product?.is_pickup_available,
        is_shipping_available: product?.is_shipping_available,
        shippingCost: product?.shipping_cost,
        shippingDays: product?.shipping_days,
    };

    useEffect(() => {
        if (availableStock > 0) setErrorMessage("");
    }, [availableStock]);

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [pathname]);

    useEffect(() => {
        const fetchAll = async () => {
            const fetchedProduct = await fetchProductData();
            if (fetchedProduct?.shop?.vendor?.id) fetchProductCategoryData(fetchedProduct.shop.vendor.id);
        };
        fetchAll();
    }, [fetchProductData, fetchProductCategoryData]);

    useEffect(() => {
        if (productId) fetchProductReviews();
    }, [productId, fetchProductReviews]);

    useEffect(() => {
        if (pathname.endsWith("customer-reviews")) {
            setTabValue(1);
            setActiveTab("Customer Reviews");
        } else if (pathname.endsWith("specifications")) {
            setTabValue(2);
            setActiveTab("Specifications");
        } else {
            setTabValue(0);
            setActiveTab("Description");
        }
    }, [pathname]);

    useEffect(() => {
        if (product?.attributeValue?.length > 0) setIsAttributeSelected(false);
        else setIsAttributeSelected(true);
    }, [product]);

    useEffect(() => {
        renderCount.current += 1;
        fetchPageContent();
    }, []);

    return {
        detailError,
        product: displayProduct,
        productSlug,
        productId,
        productCategory,
        reviews,
        loading,
        tabValue,
        isInCart,
        isLoading,
        isAttributeSelected,
        errorMessage,
        availableStock,
        combinaionStock,
        maxItems,
        activeTab,
        pageContent,
        pageLoading,
        response,
        token,
        theme,
        themeConfig,
        shopSlug,
        categoryId,
        slug,
        navigationVendorId,
        vendorId: navigationVendorId,
        productImageProps,
        deliveryProps,
        isModalOpen,
        getPageLimit,
        onModalClose: handleModalClose,
        onTabChange: handleTabChange,
        onActiveTabChange: handleActiveTabChange,
        onAddToCart: handleAddToCartButtonClick,
        onBuyNow: handleBuyNowButtonClick,
        onRequestQuotation: handleRequestQuotation,
        onProductClick: handleProductClick,
    };
};

const ViewProduct = (props) => {
    const templateId = useCurrentShopThemeId();
    const templateName = getTemplateName(templateId);
    const SelectedComponent = components[templateName] || components.default;
    const controllerProps = useViewProductController();

    if (controllerProps.detailError) return <p role="alert">{controllerProps.detailError} <a href="/">Return to shop</a></p>;
    if (String(controllerProps.product?.id) !== String(controllerProps.productId)) return <p role="status">Loading product…</p>;
    return SelectedComponent ? (
        <ProductDetailProvider value={controllerProps}>
            <SelectedComponent {...props} {...controllerProps} />
        </ProductDetailProvider>
    ) : null;
};

export default ViewProduct;
