import useCartPrices from "@/hooks/useCartPrices.js";
import { lazy, useContext, useEffect, useMemo, useState } from "react";
import { Alert, Typography, useMediaQuery } from "@mui/material";
import { useTranslation } from "react-i18next";
import { useNavigate } from "@/lib/router";
import { useDispatch, useSelector } from "react-redux";
import Swal from "sweetalert2";
import getTemplateName from "../../../utils/getTemplateName.js";
import { useCurrentShopSlug, useCurrentShopThemeId } from "../../../utils/shopUtils.js";
import ProductsService from "../../../service/product/ProductsService.js";
import { ProductContext } from "../../../utils/ProductProvider.jsx";
import { useCart } from "../../../utils/CartProvider.jsx";
import { setCheckoutData } from "../../../features/checkoutSlice.js";
import { clearBuyNowData } from "../../../features/buyNowSlice.js";
import store from "@/store/store.js";
import { useThemeConfig } from "../../../context/themeHooks.js";
import pageService from "../../../service/mainServices/PageService.js";
import ReviewsItem from "../../../components/item_cards/review-item-card.jsx";
import ProductImage from "../../../assets/img/productImg/product1.jpeg";
import ProductContainer from "../../../components/container/ProductContainer/index.jsx";
import { isItemEligibleForDeliveryType } from "../../../utils/guestCart.js";

const components = {
    default: lazy(() => import("./template/ViewCart.default.jsx")),
    black: lazy(() => import("./template/ViewCart.black.jsx")),
    classic: lazy(() => import("./template/ViewCart.classic.jsx")),
    minimalist: lazy(() => import("./template/ViewCart.minimalist.jsx")),
    modern: lazy(() => import("./template/ViewCart.modern.jsx")),
};

const defaultPageContent = {
    pageTitle: "Cart",
    orderSummaryTitle: "Order Summary",
    subTotalText: "Subtotal",
    discountText: "Discount",
    totalText: "Total",
    payButtonText: "Pay",
    isShowProductImage: true,
    isShowDiscount: false,
    isShowDeleteButtonEachRow: false,
};

const useBlackCartController = (enabled) => {
    const shopSlug = useCurrentShopSlug();
    const { themeConfig } = useThemeConfig();
    const {
        selectedProducts,
        summary,
        toggleProduct,
        isAllSelected,
        setIsAllSelected,
        removeProduct,
        setSelectedProducts,
        calculateSummary,
        deliveryType,
        setDeliveryType,
        setMinOrderItems,
    } = useContext(ProductContext);
    const { t } = useTranslation();
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { fetchCartDetails: refreshCartBadge } = useCart();
    const { user: userAllDetails } = useSelector((state) => state.user);
    const getCartIdentity = () => {
        if (userAllDetails?.id) {
            return { user_id: userAllDetails.id };
        }

        return { user_id: null };
    };
    const [selectedItems, setSelectedItems] = useState({});
    const [cartProducts, setCartProducts] = useState([]);
    const getRowPricing = useCartPrices(cartProducts);
    const [, setLoading] = useState(false);
    const [, setError] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [pageLoading, setPageLoading] = useState(true);
    const [pageContent, setPageContent] = useState(defaultPageContent);
    const isSmall = useMediaQuery("(max-width: 375px)");
    const isMedium = useMediaQuery("(min-width: 376px) and (max-width: 1199px)");
    const isLarge = useMediaQuery("(min-width: 1200px) and (max-width: 1999px)");
    const isExtraLarge = useMediaQuery("(min-width: 2000px)");
    const token = store.getState()?.user?.user?.access_token;

    const getPageLimit = () => {
        if (isSmall || isMedium) return 4;
        if (isLarge || isExtraLarge) return 6;
        return 1;
    };

    const fetchCartDetails = async () => {
        if (!enabled) return;

        const cartIdentity = getCartIdentity();

        try {
            setLoading(true);
            setError(null);
            const response = await ProductsService.getCartList(cartIdentity);
            const products = response?.data?.[0]?.cart_product || [];
            const transformedProducts = products.map((product) => ({
                ...product,
                product: {
                    ...product.product,
                    productAttributeCombination: { ...product.productAttributeCombination },
                    cart_product_id: product?.cart_product_id,
                    quantity: product?.quantity || 1,
                },
            }));
            setCartProducts(transformedProducts);
            if (deliveryType) {
                const filtered = transformedProducts.filter((product) =>
                    isItemEligibleForDeliveryType(product, deliveryType)
                );
                setSelectedProducts(filtered);
                setSelectedItems(
                    filtered.reduce((acc, product) => ({ ...acc, [product?.product?.id || product?.id]: true }), {})
                );
            } else {
                setSelectedProducts(transformedProducts);
                setSelectedItems(
                    transformedProducts.reduce((acc, product) => ({ ...acc, [product?.product?.id || product?.id]: true }), {})
                );
            }
            calculateSummary();
        } catch (err) {
            console.error("Error fetching cart details:", err.message);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };
    const handleSelectProduct = (productId) => {
        setSelectedItems((prev) => {
            const updatedSelectedItems = { ...prev, [productId]: !prev[productId] };
            const updatedSelectedProducts = cartProducts.filter(
                (product) => updatedSelectedItems[product.product.id]
            );
            setSelectedProducts(updatedSelectedProducts);
            setIsAllSelected(updatedSelectedProducts.length === cartProducts.length);
            return updatedSelectedItems;
        });
    };

    const handleRemoveProduct = async (productId, variationId) => {
        const cartIdentity = getCartIdentity();
        try {
            await ProductsService.removeProductFromCart({
                ...cartIdentity,
                product_id: productId,
                variation_id: variationId,
            });
            removeProduct(productId, variationId);
            setCartProducts((prev) =>
                prev.filter((product) =>
                    variationId
                        ? !(product.product.id === productId && product?.productAttributeCombination?.id === variationId)
                        : product.product.id !== productId
                )
            );
            refreshCartBadge(cartIdentity.user_id);
        } catch (error) {
            console.error("Error removing product from cart:", error.message);
        }
    };
    const handleSelectAll = () => {
        const newSelectAll = !isAllSelected;
        setIsAllSelected(newSelectAll);
        if (newSelectAll) {
            const selectable = deliveryType
                ? cartProducts.filter((product) => isItemEligibleForDeliveryType(product, deliveryType))
                : cartProducts;
            setSelectedProducts(selectable);
            setSelectedItems(
                selectable.reduce((acc, product) => ({ ...acc, [product?.product?.id || product?.id]: true }), {})
            );
        } else {
            setSelectedProducts([]);
            setSelectedItems({});
        }
    };

    const validateMinimumOrderQuantity = () =>
        selectedProducts
            .filter((product) => product?.quantity < product?.product?.minimum_order_qty)
            .map((product) => product.cart_product_id);

    const handleCheckout = () => {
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

        if (!deliveryType) {
            Toast.fire({ icon: "error", title: "Please select a delivery method (Pickup or Delivery) before proceeding." });
            return;
        }

        const invalidProducts = validateMinimumOrderQuantity();
        setMinOrderItems(invalidProducts);
        if (invalidProducts.length > 0) {
            Toast.fire({ icon: "error", title: "Some products do not meet the minimum order quantity requirement." });
            return;
        }

        const cartIdentity = getCartIdentity();
        const checkoutData = {
            selectedItems: selectedProducts,
            // TODO(BE): Add backend-generated guest_id to checkout data after guest cart/order APIs exist.
            subtotal: summary.subtotal || 0,
            savings: summary.discount || 0,
            tax: summary.tax || 0,
            shippingCost: summary.shippingCost || 0,
            processingFee: summary.processingFee || 0,
            isProcessingFee: summary.isProcessingFee || false,
            total: summary.total || 0,
            quantity: selectedProducts?.length || 0,
            deliveryType,
            checkoutSource: "cart",
            checkout_source: "CART",
        };

        if (checkoutData.selectedItems.length === 0) {
            Toast.fire({ icon: "error", title: "Please select at least one product to checkout." });
            return;
        }

        dispatch(setCheckoutData(checkoutData));
        dispatch(clearBuyNowData());
        if (typeof window !== "undefined") {
            window.sessionStorage.setItem("last_checkout_source", "cart");
            window.sessionStorage.setItem("last_cart_url", `/view-cart`);
        }
        navigate(`/checkout`, {
            state: {
                checkoutSource: "cart",
                checkout_source: "CART",
                from: `/view-cart`,
                checkoutData,
            },
        });
    };

    const handleQuantityChange = (productId, newQuantity) => {
        setCartProducts((prev) =>
            prev.map((cartItem) =>
                cartItem.id === productId ? { ...cartItem, quantity: newQuantity } : cartItem
            )
        );
    };

    const handleDeliveryTypeChange = (type) => {
        setDeliveryType(type);
        const filteredProducts = cartProducts.filter((product) => {
            return isItemEligibleForDeliveryType(product, type);
        });
        setSelectedProducts(filteredProducts);
        setSelectedItems(
            filteredProducts.reduce((acc, product) => ({ ...acc, [product?.product?.id || product?.id]: true }), {})
        );
    };

    const fetchPageContent = async () => {
        if (!enabled) return;
        try {
            const response = await pageService.getPageContent({ slug: "view-cart" });
            if (response.components) {
                const main = response.components.find((c) => c.type === "Main");
                const summaryComponent = response.components.find((c) => c.type === "Summary");
                const table = response.components.find((c) => c.type === "Table");
                setPageContent({
                    pageTitle: main?.props?.pageTitle || defaultPageContent.pageTitle,
                    orderSummaryTitle: summaryComponent?.props?.orderSummaryTitle || defaultPageContent.orderSummaryTitle,
                    subTotalText: summaryComponent?.props?.subTotalText || defaultPageContent.subTotalText,
                    discountText: summaryComponent?.props?.discountText || defaultPageContent.discountText,
                    totalText: summaryComponent?.props?.totalText || defaultPageContent.totalText,
                    payButtonText: summaryComponent?.props?.payButtonText || defaultPageContent.payButtonText,
                    isShowProductImage: table?.settings?.isShowProductImage ?? defaultPageContent.isShowProductImage,
                    isShowDiscount: summaryComponent?.settings?.isShowDiscount ?? defaultPageContent.isShowDiscount,
                    isShowDeleteButtonEachRow: table?.settings?.isShowDeleteButtonEachRow ?? defaultPageContent.isShowDeleteButtonEachRow,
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

    useEffect(() => {
        fetchCartDetails();
    }, [enabled, userAllDetails?.id]);

    useEffect(() => {
        if (!enabled) return undefined;
        const handler = () => fetchCartDetails();
        window.addEventListener("cart-updated", handler);
        return () => window.removeEventListener("cart-updated", handler);
    }, [enabled, userAllDetails?.id]);

    useEffect(() => {
        if (!enabled) return;
        setIsAllSelected(selectedProducts.length > 0 && selectedProducts.length === cartProducts.length);
    }, [enabled, selectedProducts, cartProducts]);

    useEffect(() => {
        fetchPageContent();
    }, [enabled]);

    const renderCartRows = () =>
        cartProducts.map((item) => {
            const product = item?.product;
            const variationId = item?.productAttributeCombination?.id;
            const variation = item?.productAttributeCombination;
            const variationName = item?.productAttributeCombination?.variation;
            if (!product) return null;
            return (
                <ReviewsItem
                    getRowPricing={getRowPricing}
                    showImage={pageContent.isShowProductImage}
                    showDeleteButtonEachRow={pageContent.isShowDeleteButtonEachRow}
                    key={item.cart_product_id}
                    product={item}
                    cart_product_id={item.cart_product_id}
                    productImg={
                        variation?.image
                            ? `${process.env.NEXT_PUBLIC_BASE_URL}/media/${variation.image}?type=brand`
                            : product.thumbnail
                                ? `${process.env.NEXT_PUBLIC_BASE_URL}/media/${product.thumbnail}?type=brand`
                                : ProductImage
                    }
                    productTitle={product.name || "No Title"}
                    price={(function getDiscountedPrice() {
                        const parsedPrice = parseFloat(
                            variation?.price !== undefined && variation?.price !== null ? variation.price : product.unit_price
                        );
                        const parsedDiscount = parseFloat(product.discount);
                        if (Number.isNaN(parsedPrice) || parsedPrice <= 0) return "";
                        if (Number.isNaN(parsedDiscount) || parsedDiscount <= 0) return parsedPrice;
                        if (product.discount_type === "PERCENT") {
                            if (parsedDiscount > 100) return parsedPrice;
                            return Math.max(0, parsedPrice - (parsedPrice * parsedDiscount) / 100);
                        }
                        if (product.discount_type === "FLAT") return Math.max(0, parsedPrice - parsedDiscount);
                        return parsedPrice;
                    })()}
                    strikePrice={variation?.price !== undefined && variation?.price !== null ? variation.price : product.unit_price}
                    stockCount={product?.productAttributeCombination?.stock ?? product?.current_stock ?? 0}
                    discount={product.discount || 0}
                    discount_type={product.discount_type}
                    tax={product.tax || 0}
                    tax_type={product.tax_type}
                    slug={product.slug}
                    id={product.id}
                    userId={userAllDetails?.id}
                    initialQuantity={item?.quantity}
                    onDelete={handleRemoveProduct}
                    onQuantityChange={(newQuantity) => handleQuantityChange(product.id, newQuantity)}
                    variationId={variationId}
                    variationName={variationName}
                    fetchCartDetail={fetchCartDetails}
                    description={product?.short_description}
                    selectedItems={selectedItems}
                    onSelectChange={() => handleSelectProduct(item.id)}
                    selected={selectedProducts.some((p) => p.cart_product_id === product.cart_product_id)}
                    toggleProduct={toggleProduct}
                    removeProduct={handleRemoveProduct}
                    isDeleted={product.is_deleted}
                />
            );
        });

    const renderRecommendedProducts = () =>
        token && token !== "undefined" ? (
            <ProductContainer
                title="RECOMMENDED PRODUCTS"
                type="NEW_ARRIVALS"
                limit={getPageLimit()}
                smallMedium={6}
                medium={3}
                large={2}
                extraLarge={2}
                viewAllLink={`/view-all/${"NEW_ARRIVALS"}`}
            />
        ) : null;

    return useMemo(
        () => ({
            pageLoading,
            pageContent,
            cartProducts,
            selectedProducts,
            selectedItems,
            isAllSelected,
            deliveryType,
            summary,
            token,
            themeConfig,
            isModalOpen,
            t,
            onSelectAll: handleSelectAll,
            onDeliveryTypeChange: handleDeliveryTypeChange,
            onCheckout: handleCheckout,
            onModalClose: () => setIsModalOpen(false),
            renderCartRows,
            renderRecommendedProducts,
        }),
        [pageLoading, pageContent, cartProducts, selectedProducts, selectedItems, isAllSelected, deliveryType, summary, token, themeConfig, isModalOpen, t, getRowPricing]
    );
};

const ViewCart = (props) => {
    const templateId = useCurrentShopThemeId();
    const templateName = getTemplateName(templateId);
    const SelectedComponent = components[templateName] || components.default;
    const { summary } = useContext(ProductContext);
    const blackControllerProps = useBlackCartController(templateName === "black");

    return SelectedComponent ? <>
        {summary.loading && <Typography role="status" sx={{ p: 2 }}>Calculating cart prices…</Typography>}
        {summary.error && <Alert severity="error">{summary.error}</Alert>}
            <SelectedComponent {...props} {...blackControllerProps} />
    </> : null;
};

export default ViewCart;
