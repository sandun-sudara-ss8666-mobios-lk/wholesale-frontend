import { cartCardGridSx } from "@/components/pricing/cartLayout.js";
import useCartPrices from "@/hooks/useCartPrices.js";
import CartConvertedHeading from "@/components/pricing/CartConvertedHeading.jsx";
import { useContext, useEffect, useState } from "react";
import { Link, useNavigate } from "@/lib/router";
import { useDispatch, useSelector } from "react-redux";
import {
    alpha,
    Box,
    Button,
    Checkbox,
    Container,
    Divider,
    Grid,
    IconButton,
    Typography,
    useMediaQuery,
    useTheme,
} from "@mui/material";
import {
    Add,
    Check,
    DeleteOutline,
    LocalShippingOutlined,
    Remove,
    ShoppingBagOutlined,
    SpaOutlined,
    StorefrontOutlined,
} from "@mui/icons-material";
import Swal from "sweetalert2";

import ProductsService from "../../../../service/product/ProductsService.js";
import ProductImage from "../../../../assets/img/productImg/product1.jpeg";
import productFallbackImg from "../../../../assets/img/ShopBuddyProduct.png";
import useFormatPrice from "@/hooks/useShopCurrency.js";
import { setCheckoutData } from "../../../../features/checkoutSlice.js";
import { clearBuyNowData } from "../../../../features/buyNowSlice.js";
import { ProductContext } from "../../../../utils/ProductProvider.jsx";
import { useCart } from "../../../../utils/CartProvider.jsx";
import { useThemeConfig } from "../../../../context/themeHooks.js";
import { useCurrentShopSlug } from "../../../../utils/shopUtils.js";
import pageService from "../../../../service/mainServices/PageService.js";
import LoadingSpinner from "../../../../components/loading-animation/LoadingSpinner.jsx";
import { resolveMediaUrl } from "@/utils/mediaUtils.js";
import { isItemEligibleForDeliveryType } from "../../../../utils/guestCart.js";

const defaultPageContent = {
    pageTitle: "",
    subtitle: "",
    orderSummaryTitle: "Summary",
    subTotalText: "Subtotal",
    discountText: "Discount",
    totalText: "Total",
    payButtonText: "Proceed to Checkout",
    isShowProductImage: true,
    isShowDeleteButtonEachRow: true,
};

const ViewCartMinimalist = (props) => {
  const formatPrice = useFormatPrice();
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down("md"));
    const isSmallMobile = useMediaQuery(theme.breakpoints.down("sm"));
    const shopSlug = useCurrentShopSlug();
    const { themeConfig } = useThemeConfig();
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { user: userAllDetails } = useSelector((state) => state.user);
    const { fetchCartDetails: refreshCartBadge } = useCart();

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
        setNewQuantity,
    } = useContext(ProductContext);

    const { subtotal = 0, tax = 0, shippingCost = 0, processingFee = 0, isProcessingFee = false, discount = 0, total = 0 } = summary || {};

    // Dynamic theme & palette extracted from template-page/view (path: "main") API
    const palette = themeConfig?.palette || themeConfig?.selectedPalette || {};

    const primaryColor =
        palette?.primary ||
        themeConfig?.colors?.primary?.main ||
        theme?.palette?.primary?.main ||
        "#C48464";

    const secondaryColor =
        palette?.secondary ||
        themeConfig?.colors?.secondary?.main ||
        theme?.palette?.secondary?.main ||
        themeConfig?.colors?.primary?.lighter ||
        "#F6EFE9";

    const pageBg =
        palette?.background ||
        themeConfig?.colors?.background?.default ||
        theme?.palette?.background?.default ||
        "#FAF7F2";

    const cardBg =
        themeConfig?.custom?.card?.bg ||
        palette?.cardBg ||
        palette?.paper ||
        themeConfig?.colors?.background?.paper ||
        theme?.palette?.background?.paper ||
        "#FFFFFF";

    const textPrimary =
        palette?.accent ||
        themeConfig?.colors?.text?.primary ||
        theme?.palette?.text?.primary ||
        "#1F1B18";

    const textSecondary =
        palette?.textSecondary ||
        themeConfig?.colors?.text?.secondary ||
        theme?.palette?.text?.secondary ||
        "#8C7E72";

    const borderColor =
        themeConfig?.custom?.card?.border ||
        themeConfig?.colors?.border ||
        palette?.border ||
        theme?.palette?.divider ||
        "rgba(226, 218, 208, 0.55)";

    const tableHeaderBg =
        themeConfig?.tableHeaderColor ||
        palette?.tableHeader ||
        palette?.neutral ||
        palette?.secondary ||
        themeConfig?.colors?.background?.neutral ||
        themeConfig?.colors?.secondary?.main ||
        "#F6EFE9";

    const checkoutBtnBg =
        themeConfig?.custom?.button?.primaryBg ||
        themeConfig?.mainButtonColor?.background ||
        palette?.accent ||
        textPrimary;

    const checkoutBtnText =
        themeConfig?.custom?.button?.primaryText ||
        themeConfig?.mainButtonColor?.color ||
        "#FFFFFF";

    const checkoutBtnHoverBg =
        themeConfig?.custom?.button?.hoverBg ||
        primaryColor;

    const successColor =
        themeConfig?.colors?.success?.main ||
        theme?.palette?.success?.main ||
        "#10B981";

    const primaryFont =
        themeConfig?.fonts?.primary ||
        theme?.typography?.fontFamily ||
        "'Inter', sans-serif";

    const headingFont =
        themeConfig?.fonts?.heading ||
        theme?.typography?.h1?.fontFamily ||
        "'Playfair Display', serif";

    const shopDisplayName = themeConfig?.shopName || shopSlug || "sandun";

    const [selectedItems, setSelectedItems] = useState({});
    const [cartProducts, setCartProducts] = useState([]);
  const getRowPricing = useCartPrices(cartProducts);
    const [loading, setLoading] = useState(false);
    const [pageLoading, setPageLoading] = useState(true);
    const [pageContent, setPageContent] = useState(defaultPageContent);

    const getCartIdentity = () => {
        if (userAllDetails?.id) {
            return { user_id: userAllDetails.id };
        }
        return { user_id: null };
    };

    const getDiscountedUnitPrice = (product, variation) => {
        const rawPrice =
            variation?.price !== undefined && variation?.price !== null
                ? variation.price
                : product?.unit_price;
        const parsedPrice = parseFloat(rawPrice);
        const parsedDiscount = parseFloat(product?.discount);

        if (isNaN(parsedPrice) || parsedPrice <= 0) return 0;
        if (isNaN(parsedDiscount) || parsedDiscount <= 0) return parsedPrice;

        let discountedPrice = parsedPrice;
        if (product?.discount_type === "PERCENT") {
            if (parsedDiscount > 100) return parsedPrice;
            discountedPrice = parsedPrice - (parsedPrice * parsedDiscount) / 100;
        } else if (product?.discount_type === "FLAT") {
            discountedPrice = parsedPrice - parsedDiscount;
        }

        return Math.max(0, discountedPrice);
    };

    const resolveItemImg = (item) => {
        const variation = item?.productAttributeCombination;
        const product = item?.product;

        const candidate = variation?.image || product?.thumbnail || product?.image;
        if (!candidate) return productFallbackImg || ProductImage;

        const resolved = resolveMediaUrl(candidate, "brand");
        return resolved || productFallbackImg || ProductImage;
    };

    const fetchCartDetails = async () => {
        const cartIdentity = getCartIdentity();

        try {
            setLoading(true);
            const response = await ProductsService.getCartList(cartIdentity);
            const products = response?.data?.[0]?.cart_product || [];

            const transformedProducts = products.map((prod) => ({
                ...prod,
                product: {
                    ...prod.product,
                    productAttributeCombination: {
                        ...prod.productAttributeCombination,
                    },
                    cart_product_id: prod?.cart_product_id,
                    quantity: prod?.quantity || 1,
                },
            }));

            setCartProducts(transformedProducts);
            if (deliveryType) {
                const filtered = transformedProducts.filter((p) => isItemEligibleForDeliveryType(p, deliveryType));
                setSelectedProducts(filtered);
                const newSelectedItems = {};
                filtered.forEach((p) => {
                    newSelectedItems[p.product?.id || p.id] = true;
                });
                setSelectedItems(newSelectedItems);
            } else {
                setSelectedProducts(transformedProducts);
                const newSelectedItems = {};
                transformedProducts.forEach((p) => {
                    newSelectedItems[p.product?.id || p.id] = true;
                });
                setSelectedItems(newSelectedItems);
            }

            if (calculateSummary) calculateSummary();
        } catch (err) {
            console.error("Error fetching cart details:", err?.message || err);
        } finally {
            setLoading(false);
        }
    };

    const fetchPageContent = async () => {
        try {
            const response = await pageService.getPageContent({ slug: "view-cart" });
            if (response?.components) {
                const main = response.components.find((c) => c.type === "Main");
                const summaryComp = response.components.find((c) => c.type === "Summary");
                const table = response.components.find((c) => c.type === "Table");

                setPageContent({
                    pageTitle: main?.props?.pageTitle || `Best Cart ${shopDisplayName}`,
                    subtitle: defaultPageContent.subtitle,
                    orderSummaryTitle: summaryComp?.props?.orderSummaryTitle || defaultPageContent.orderSummaryTitle,
                    subTotalText: summaryComp?.props?.subTotalText || defaultPageContent.subTotalText,
                    discountText: summaryComp?.props?.discountText || defaultPageContent.discountText,
                    totalText: summaryComp?.props?.totalText || defaultPageContent.totalText,
                    payButtonText: summaryComp?.props?.payButtonText || defaultPageContent.payButtonText,
                    isShowProductImage: table?.settings?.isShowProductImage ?? defaultPageContent.isShowProductImage,
                    isShowDeleteButtonEachRow: table?.settings?.isShowDeleteButtonEachRow ?? defaultPageContent.isShowDeleteButtonEachRow,
                });
            } else {
                setPageContent({
                    ...defaultPageContent,
                    pageTitle: `Best Cart ${shopDisplayName}`,
                });
            }
        } catch {
            setPageContent({
                ...defaultPageContent,
                pageTitle: `Best Cart ${shopDisplayName}`,
            });
        } finally {
            setPageLoading(false);
        }
    };

    useEffect(() => {
        fetchCartDetails();
    }, [userAllDetails?.id]);

    useEffect(() => {
        const handler = () => fetchCartDetails();
        window.addEventListener("cart-updated", handler);
        return () => window.removeEventListener("cart-updated", handler);
    }, []);

    useEffect(() => {
        setIsAllSelected(
            selectedProducts.length > 0 && selectedProducts.length === cartProducts.length
        );
    }, [selectedProducts, cartProducts]);

    useEffect(() => {
        fetchPageContent();
    }, [shopDisplayName]);

    const handleSelectItem = (item) => {
        const productId = item?.product?.id;
        if (toggleProduct) {
            toggleProduct(item);
        }

        setSelectedItems((prev) => {
            const updated = { ...prev, [productId]: !prev[productId] };
            const updatedSelectedProducts = cartProducts.filter((p) => updated[p?.product?.id]);
            setSelectedProducts(updatedSelectedProducts);
            setIsAllSelected(
                updatedSelectedProducts.length > 0 &&
                updatedSelectedProducts.length === cartProducts.length
            );
            return updated;
        });
    };

    const handleSelectAll = () => {
        const newSelectAll = !isAllSelected;
        setIsAllSelected(newSelectAll);

        if (newSelectAll) {
            const selectable = deliveryType
                ? cartProducts.filter((p) => isItemEligibleForDeliveryType(p, deliveryType))
                : cartProducts;
            setSelectedProducts(selectable);
            const newSelectedItems = {};
            selectable.forEach((p) => {
                newSelectedItems[p?.product?.id || p?.id] = true;
            });
            setSelectedItems(newSelectedItems);
        } else {
            setSelectedProducts([]);
            setSelectedItems({});
        }
    };

    const handleDeliveryMethodChange = (mode) => {
        const type = mode === "pickup" ? "pickup" : "delivery";
        if (setDeliveryType) setDeliveryType(type);

        const filteredProducts = cartProducts.filter((p) => {
            return isItemEligibleForDeliveryType(p, type);
        });

        setSelectedProducts(filteredProducts);
        const updatedSelectedItems = {};
        filteredProducts.forEach((p) => {
            updatedSelectedItems[p?.product?.id || p?.id] = true;
        });
        setSelectedItems(updatedSelectedItems);
    };

    const handleQuantityChange = async (item, newQuantity) => {
        const cartProductId = item.cart_product_id;
        const product = item.product;
        const variation = item.productAttributeCombination;
        const stockCount = variation?.stock ?? product?.current_stock ?? 9999;

        if (newQuantity < 1) return;

        if (newQuantity > stockCount) {
            Swal.fire({
                icon: "warning",
                title: `Only ${stockCount} items in stock.`,
                toast: true,
                position: "top-end",
                timer: 2500,
                showConfirmButton: false,
            });
            return;
        }

        setCartProducts((prev) =>
            prev.map((cartItem) =>
                cartItem.cart_product_id === cartProductId
                    ? { ...cartItem, quantity: newQuantity }
                    : cartItem
            )
        );

        if (setNewQuantity) {
            await setNewQuantity(cartProductId, newQuantity);
        }

        const cartIdentity = getCartIdentity();
        try {
            await ProductsService.updateCart({
                user_id: cartIdentity.user_id,
                product_id: product?.id,
                variation_id: variation?.id,
                qty: newQuantity,
            });
        } catch (err) {
            console.error("Failed to update cart quantity:", err);
        }
    };

    const handleRemoveProduct = async (item) => {
        const productId = item?.product?.id;
        const variationId = item?.productAttributeCombination?.id;
        const cartIdentity = getCartIdentity();

        try {
            if (toggleProduct) {
                toggleProduct(item, false);
            }
            await ProductsService.removeProductFromCart({
                ...cartIdentity,
                product_id: productId,
                variation_id: variationId,
            });
            if (removeProduct) removeProduct(productId, variationId);
            setCartProducts((prev) =>
                prev.filter((p) =>
                    variationId
                        ? !(p.product?.id === productId && p?.productAttributeCombination?.id === variationId)
                        : p.product?.id !== productId
                )
            );
            if (refreshCartBadge) refreshCartBadge(cartIdentity.user_id);
        } catch (error) {
            console.error("Error removing product from cart:", error);
        }
    };

    const validateMinimumOrderQuantity = () =>
        selectedProducts
            .filter((p) => (p?.quantity || 1) < (p?.product?.minimum_order_qty || 1))
            .map((p) => p.cart_product_id);

    const handleCheckout = () => {
        const Toast = Swal.mixin({
            toast: true,
            position: "top-end",
            showConfirmButton: false,
            timer: 3000,
            timerProgressBar: true,
        });

        if (!deliveryType) {
            // Default to delivery if none selected
            if (setDeliveryType) setDeliveryType("delivery");
        }

        const effectiveDeliveryType = deliveryType || "delivery";

        const invalidProducts = validateMinimumOrderQuantity();
        if (setMinOrderItems) setMinOrderItems(invalidProducts);
        if (invalidProducts.length > 0) {
            Toast.fire({
                icon: "error",
                title: "Some products do not meet the minimum order quantity requirement.",
            });
            return;
        }

        if (!selectedProducts || selectedProducts.length === 0) {
            Toast.fire({
                icon: "error",
                title: "Please select at least one product to checkout.",
            });
            return;
        }

        const effectiveTotal = Math.max(0, Number(total || subtotal || 0));

        const checkoutData = {
            selectedItems: selectedProducts,
            subtotal: Number(subtotal || 0),
            savings: Number(discount || 0),
            tax: Number(tax || 0),
            shippingCost: Number(shippingCost || 0),
            processingFee: Number(processingFee || 0),
            isProcessingFee: Boolean(isProcessingFee),
            total: effectiveTotal,
            quantity: selectedProducts.length,
            deliveryType: effectiveDeliveryType,
            checkoutSource: "cart",
            checkout_source: "CART",
        };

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

    if (pageLoading && cartProducts.length === 0) {
        return <LoadingSpinner />;
    }

    const effectiveTotal = Math.max(0, Number(total || subtotal || 0));

    // Custom Minimalist Checkbox Component
    const renderCheckbox = (checked, onChange, disabled = false) => (
        <Checkbox
            checked={Boolean(checked)}
            disabled={disabled}
            onChange={onChange}
            disableRipple
            sx={{
                p: 1,
                color: primaryColor,
                "&:hover": { bgcolor: "transparent" },
                "&.Mui-disabled": { opacity: 0.3 },
            }}
            icon={
                <Box
                    sx={{
                        width: 23,
                        height: 23,
                        borderRadius: "5px",
                        border: `1.8px solid ${primaryColor}`,
                        bgcolor: "transparent",
                        transition: "all 0.15s ease",
                    }}
                />
            }
            checkedIcon={
                <Box
                    sx={{
                        width: 23,
                        height: 23,
                        borderRadius: "5px",
                        bgcolor: primaryColor,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "#FFFFFF",
                        transition: "all 0.15s ease",
                        p: 1
                    }}
                >
                    <Check size={10} sx={{ stroke: "#FFFFFF", strokeWidth: 1 }} />
                </Box>
            }
        />
    );

    return (
        <Box sx={{ bgcolor: pageBg, minHeight: "100vh", py: { xs: 3, md: 5 } }}>
            <Container maxWidth={false} sx={{ px: { xs: 2, sm: 3, md: 5 } }}>
                {/* Header: Title, Template Subtitle & Delivery Method Selector */}
                <Box
                    sx={{
                        display: "flex",
                        flexDirection: { xs: "column", sm: "row" },
                        justifyContent: "space-between",
                        alignItems: { xs: "flex-start", sm: "center" },
                        gap: 2,
                        mb: 4,
                    }}
                >
                    <Box>
                        <Typography
                            variant="h4"
                            sx={{
                                fontWeight: 800,
                                fontSize: { xs: "1.45rem", sm: "1.75rem", md: "1.95rem" },
                                color: textPrimary,
                                fontFamily: headingFont,
                                lineHeight: 1.2,
                            }}
                        >
                            {pageContent?.pageTitle || `Best Cart ${shopDisplayName}`}
                        </Typography>
                        <Typography
                            variant="body2"
                            sx={{
                                color: textSecondary,
                                fontSize: "0.85rem",
                                fontWeight: 500,
                                mt: 0.3,
                                fontFamily: primaryFont,
                                letterSpacing: "0.01em",
                            }}
                        >
                            {pageContent?.subtitle || null}
                        </Typography>
                    </Box>

                    {/* Delivery Method Selector aligned to the right */}
                    <Box
                        sx={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 0.5,
                            bgcolor: tableHeaderBg,
                            p: 0.5,
                            borderRadius: "32px",
                            border: `1px solid ${borderColor}`,
                            boxShadow: `0 2px 10px ${alpha(textPrimary, 0.04)}`,
                        }}
                    >
                        <Button
                            size="small"
                            startIcon={
                                <LocalShippingOutlined
                                    sx={{
                                        fontSize: { xs: "1.05rem !important", sm: "1.15rem !important" },
                                        color: deliveryType !== "pickup" ? "#FFFFFF" : "inherit",
                                        transition: "color 0.2s ease",
                                    }}
                                />
                            }
                            onClick={() => handleDeliveryMethodChange("delivery")}
                            sx={{
                                borderRadius: "24px",
                                px: { xs: 1.8, sm: 2.2 },
                                py: 0.75,
                                fontSize: { xs: "0.82rem", sm: "0.88rem" },
                                fontWeight: 600,
                                fontFamily: primaryFont,
                                textTransform: "none",
                                bgcolor: deliveryType !== "pickup" ? primaryColor : "transparent",
                                color: deliveryType !== "pickup" ? "#FFFFFF" : textSecondary,
                                boxShadow: deliveryType !== "pickup" ? `0 3px 12px ${alpha(primaryColor, 0.35)}` : "none",
                                transition: "all 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
                                "&:hover": {
                                    bgcolor: deliveryType !== "pickup" ? primaryColor : alpha(primaryColor, 0.08),
                                    color: deliveryType !== "pickup" ? "#FFFFFF" : primaryColor,
                                },
                            }}
                        >
                            Home Delivery
                        </Button>
                        <Button
                            size="small"
                            startIcon={
                                <StorefrontOutlined
                                    sx={{
                                        fontSize: { xs: "1.05rem !important", sm: "1.15rem !important" },
                                        color: deliveryType === "pickup" ? "#FFFFFF" : "inherit",
                                        transition: "color 0.2s ease",
                                    }}
                                />
                            }
                            onClick={() => handleDeliveryMethodChange("pickup")}
                            sx={{
                                borderRadius: "24px",
                                px: { xs: 1.8, sm: 2.2 },
                                py: 0.75,
                                fontSize: { xs: "0.82rem", sm: "0.88rem" },
                                fontWeight: 600,
                                fontFamily: primaryFont,
                                textTransform: "none",
                                bgcolor: deliveryType === "pickup" ? primaryColor : "transparent",
                                color: deliveryType === "pickup" ? "#FFFFFF" : textSecondary,
                                boxShadow: deliveryType === "pickup" ? `0 3px 12px ${alpha(primaryColor, 0.35)}` : "none",
                                transition: "all 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
                                "&:hover": {
                                    bgcolor: deliveryType === "pickup" ? primaryColor : alpha(primaryColor, 0.08),
                                    color: deliveryType === "pickup" ? "#FFFFFF" : primaryColor,
                                },
                            }}
                        >
                            Store Pick Up
                        </Button>
                    </Box>
                </Box>

                {/* Main Content Layout */}
                <Grid container spacing={{ xs: 3, lg: 4 }} alignItems="flex-start">
                    {/* Left Column: Cart Items Table Card */}
                    <Grid item xs={12} xl={9}>
                        <Box
                            sx={{
                                minWidth: 0,
                                bgcolor: cardBg,
                                borderRadius: "24px",
                                border: `1px solid ${borderColor}`,
                                boxShadow: `0 10px 40px -10px ${alpha(textPrimary, 0.04)}`,
                            }}
                        >
                            {/* Table Header Bar (Dynamic Palette Header Background) */}
                            <Box
                                sx={{
                                    ...cartCardGridSx,
                                    bgcolor: tableHeaderBg,
                                    px: { xs: 2, sm: 3 },
                                    py: 1.8,
                                    display: { xs: "none", md: "grid" },
                                    alignItems: "center",
                                    borderBottom: `1px solid ${borderColor}`,
                                }}
                            >
                                <Box sx={{ width: 44, display: "flex", alignItems: "center" }}>
                                    {renderCheckbox(Boolean(isAllSelected), handleSelectAll)}
                                </Box>
                                <Typography
                                    sx={{
                                        flex: 1,
                                        fontWeight: 700,
                                        fontSize: "0.95rem",
                                        color: textPrimary,
                                        fontFamily: primaryFont,
                                        pl: 1,
                                    }}
                                >
                                    Product
                                </Typography>
                                <Typography sx={{ width: 160, flexShrink: 0, textAlign: "right", px: 1, fontWeight: 700 }}>
                                    Original unit price
                                </Typography>
                                <Typography
                                    sx={{
                                        width: { xs: 70, sm: 100 },
                                        fontWeight: 700,
                                        fontSize: "0.95rem",
                                        color: textPrimary,
                                        fontFamily: primaryFont,
                                        textAlign: "center",
                                    }}
                                >
                                    Quantity
                                </Typography>
                                <Typography
                                    sx={{
                                        width: 170, flexShrink: 0,
                                        fontWeight: 700,
                                        fontSize: "0.95rem",
                                        color: textPrimary,
                                        fontFamily: primaryFont,
                                        textAlign: "right",
                                        pr: 1,
                                    }}
                                >
                                    Original subtotal
                                </Typography>
                                <Typography sx={{ width: 200, flexShrink: 0, textAlign: "right", px: 1, fontWeight: 700 }}>
                                    <CartConvertedHeading />
                                </Typography>
                                <Typography
                                    sx={{
                                        width: { xs: 54, sm: 70 },
                                        fontWeight: 700,
                                        fontSize: "0.95rem",
                                        color: textPrimary,
                                        fontFamily: primaryFont,
                                        textAlign: "center",
                                    }}
                                >
                                    Action
                                </Typography>
                            </Box>

                            {/* Table Body / Rows */}
                            {cartProducts.length === 0 ? (
                                <Box sx={{ py: 8, px: 3, textAlign: "center" }}>
                                    <ShoppingBagOutlined sx={{ fontSize: 56, color: alpha(textSecondary, 0.4), mb: 2 }} />
                                    <Typography
                                        variant="h6"
                                        sx={{
                                            fontWeight: 700,
                                            color: textPrimary,
                                            fontFamily: headingFont,
                                            mb: 1,
                                        }}
                                    >
                                        Your cart is currently empty
                                    </Typography>
                                    <Typography variant="body2" sx={{ color: textSecondary, mb: 3, fontFamily: primaryFont }}>
                                        Explore our botanical collection and add items to your cart.
                                    </Typography>
                                    <Button
                                        component={Link}
                                        to="/"
                                        variant="contained"
                                        sx={{
                                            bgcolor: checkoutBtnBg,
                                            color: checkoutBtnText,
                                            borderRadius: "24px",
                                            px: 3.5,
                                            py: 1.2,
                                            textTransform: "none",
                                            fontWeight: 600,
                                            fontFamily: primaryFont,
                                            "&:hover": { bgcolor: checkoutBtnHoverBg },
                                        }}
                                    >
                                        Explore Products
                                    </Button>
                                </Box>
                            ) : (
                                cartProducts.map((item, idx) => {
                                    const product = item?.product;
                                    const variation = item?.productAttributeCombination;
                                    const isItemSelected = selectedProducts.some(
                                        (p) => p.cart_product_id === item.cart_product_id
                                    );
                                    const itemQty = item.quantity || 1;
                                    const rowPricing = getRowPricing(item, itemQty);
                                    const stockCount = variation?.stock ?? product?.current_stock ?? 9999;
                                    const isItemDisabled =
                                        deliveryType === "pickup"
                                            ? !isItemEligibleForDeliveryType(item, "pickup")
                                            : deliveryType === "delivery"
                                                ? !isItemEligibleForDeliveryType(item, "delivery")
                                                : false;

                                    const productImgUrl = resolveItemImg(item);
                                    const productSubtitle =
                                        variation?.variation ||
                                        product?.short_description ||
                                        "Lorem Ipsum Dolor Sit Amet Consectetur.";

                                    return (
                                        <Box
                                            key={item.cart_product_id || idx}
                                            sx={{
                                                display: "flex",
                                                alignItems: "center",
                                                px: { xs: 2, sm: 3 },
                                                py: { xs: 2.2, sm: 2.8 },
                                                ...cartCardGridSx,
                                                borderTop: idx > 0 ? `1px solid ${borderColor}` : "none",
                                                transition: "background-color 0.2s ease",
                                                "&:hover": {
                                                    bgcolor: alpha(secondaryColor, 0.35),
                                                },
                                            }}
                                        >
                                            {/* Selection Checkbox */}
                                            <Box data-cart-select data-label="Select product" sx={{ width: 44, display: "flex", alignItems: "center" }}>
                                                {renderCheckbox(
                                                    isItemSelected,
                                                    () => handleSelectItem(item),
                                                    isItemDisabled
                                                )}
                                            </Box>

                                            {/* Product Column: Thumbnail + Name & Subtitle */}
                                            <Box data-cart-product
                                                sx={{
                                                    flex: 1,
                                                    display: "flex",
                                                    alignItems: "center",
                                                    gap: { xs: 1.5, sm: 2 },
                                                    pr: 1,
                                                    minWidth: 0,
                                                }}
                                            >
                                                {/* Soft Rounded Thumbnail */}
                                                <Box
                                                    sx={{
                                                        width: { xs: 58, sm: 68 },
                                                        height: { xs: 58, sm: 68 },
                                                        borderRadius: "18px",
                                                        bgcolor: tableHeaderBg,
                                                        border: `1px solid ${borderColor}`,
                                                        display: "flex",
                                                        alignItems: "center",
                                                        justifyContent: "center",
                                                        p: 0.75,
                                                        flexShrink: 0,
                                                    }}
                                                >
                                                    <Box
                                                        component="img"
                                                        src={productImgUrl}
                                                        alt={product?.name || "Product"}
                                                        onError={(e) => {
                                                            e.currentTarget.onerror = null;
                                                            e.currentTarget.src = productFallbackImg || ProductImage;
                                                        }}
                                                        sx={{
                                                            maxWidth: "100%",
                                                            maxHeight: "100%",
                                                            objectFit: "contain",
                                                            borderRadius: "8px",
                                                        }}
                                                    />
                                                </Box>

                                                {/* Product Info */}
                                                <Box sx={{ minWidth: 0 }}>
                                                    <Typography
                                                        sx={{
                                                            fontWeight: 700,
                                                            fontSize: { xs: "0.95rem", sm: "1.05rem" },
                                                            color: textPrimary,
                                                            fontFamily: primaryFont,
                                                            lineHeight: 1.25,
                                                            mb: 0.3,
                                                            whiteSpace: "nowrap",
                                                            overflow: "hidden",
                                                            textOverflow: "ellipsis",
                                                        }}
                                                    >
                                                        {product?.name || "Name"}
                                                    </Typography>
                                                    <Typography
                                                        variant="caption"
                                                        sx={{
                                                            color: textSecondary,
                                                            fontFamily: primaryFont,
                                                            fontSize: "0.82rem",
                                                            lineHeight: 1.35,
                                                            display: "-webkit-box",
                                                            WebkitLineClamp: 2,
                                                            WebkitBoxOrient: "vertical",
                                                            overflow: "hidden",
                                                        }}
                                                    >
                                                        {productSubtitle}
                                                    </Typography>
                                                </Box>
                                            </Box>

                                            <Typography data-label="Original unit price" sx={{ width: 160, flexShrink: 0, textAlign: "right", px: 1, fontVariantNumeric: "tabular-nums" }}>
                                                {rowPricing.unitPriceText}
                                            </Typography>

                                            {/* Quantity Column */}
                                            <Box data-label="Quantity"
                                                sx={{
                                                    width: { xs: 70, sm: 100 },
                                                    display: "flex",
                                                    alignItems: "center",
                                                    justifyContent: "center",
                                                    gap: { xs: 0.3, sm: 0.8 },
                                                }}
                                            >
                                                <IconButton
                                                    size="small"
                                                    onClick={() => handleQuantityChange(item, itemQty - 1)}
                                                    disabled={itemQty <= 1}
                                                    sx={{
                                                        width: 24,
                                                        height: 24,
                                                        color: textSecondary,
                                                        p: 0,
                                                        "&:hover": { color: primaryColor, bgcolor: alpha(primaryColor, 0.1) },
                                                        "&.Mui-disabled": { opacity: 0.25 },
                                                    }}
                                                >
                                                    <Remove sx={{ fontSize: 13 }} />
                                                </IconButton>
                                                <Typography
                                                    sx={{
                                                        fontWeight: 700,
                                                        fontSize: { xs: "0.95rem", sm: "1.05rem" },
                                                        color: textPrimary,
                                                        fontFamily: primaryFont,
                                                        minWidth: 18,
                                                        textAlign: "center",
                                                    }}
                                                >
                                                    {itemQty}
                                                </Typography>
                                                <IconButton
                                                    size="small"
                                                    onClick={() => handleQuantityChange(item, itemQty + 1)}
                                                    disabled={itemQty >= stockCount}
                                                    sx={{
                                                        width: 24,
                                                        height: 24,
                                                        color: textSecondary,
                                                        p: 0,
                                                        "&:hover": { color: primaryColor, bgcolor: alpha(primaryColor, 0.1) },
                                                        "&.Mui-disabled": { opacity: 0.25 },
                                                    }}
                                                >
                                                    <Add sx={{ fontSize: 13 }} />
                                                </IconButton>
                                            </Box>

                                            {/* Price Column */}
                                            <Typography data-label="Original subtotal"
                                                sx={{
                                                    width: 170, flexShrink: 0,
                                                    fontWeight: 800,
                                                    fontSize: { xs: "0.95rem", sm: "1.1rem" },
                                                    color: textPrimary,
                                                    fontFamily: primaryFont,
                                                    textAlign: "right",
                                                    pr: 1,
                                                }}
                                            >
                                                {rowPricing.subtotalText}
                                            </Typography>

                                            <Typography data-label="Converted subtotal" sx={{ width: 200, flexShrink: 0, textAlign: "right", px: 1, fontWeight: 800, fontVariantNumeric: "tabular-nums" }}>
                                                {rowPricing.convertedText}
                                            </Typography>

                                            {/* Action Column: Trash icon */}
                                            <Box data-label="Action"
                                                sx={{
                                                    width: { xs: 54, sm: 70 },
                                                    display: "flex",
                                                    alignItems: "center",
                                                    justifyContent: "center",
                                                }}
                                            >
                                                <IconButton
                                                    size="small"
                                                    onClick={() => handleRemoveProduct(item)}
                                                    sx={{
                                                        color: textSecondary,
                                                        transition: "all 0.2s ease",
                                                        "&:hover": {
                                                            color: "#EF4444",
                                                            bgcolor: "rgba(239, 68, 68, 0.08)",
                                                        },
                                                    }}
                                                >
                                                    <DeleteOutline sx={{ fontSize: 21 }} />
                                                </IconButton>
                                            </Box>
                                        </Box>
                                    );
                                })
                            )}
                        </Box>
                    </Grid>

                    {/* Right Column: Summary Card */}
                    <Grid item xs={12} xl={3}>
                        <Box
                            sx={{
                                bgcolor: cardBg,
                                borderRadius: "24px",
                                border: `1px solid ${borderColor}`,
                                boxShadow: `0 10px 40px -10px ${alpha(textPrimary, 0.04)}`,
                                p: { xs: 3, md: 3.5 },
                                position: { lg: "sticky" },
                                top: 100,
                            }}
                        >
                            <Typography
                                variant="h5"
                                sx={{
                                    fontWeight: 700,
                                    fontSize: "1.25rem",
                                    color: textPrimary,
                                    fontFamily: headingFont,
                                    mb: 3,
                                }}
                            >
                                {pageContent?.orderSummaryTitle || "Summary"}
                            </Typography>

                            {/* Subtotal Row */}
                            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
                                <Typography sx={{ color: textSecondary, fontSize: "0.95rem", fontWeight: 500, fontFamily: primaryFont }}>
                                    {pageContent?.subTotalText || "Subtotal"}
                                </Typography>
                                <Typography sx={{ color: textPrimary, fontSize: "1.05rem", fontWeight: 800, fontFamily: primaryFont }}>
                                    {formatPrice(subtotal || 0)}
                                </Typography>
                            </Box>

                            {/* Complimentary Shipping Row */}
                            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2.5 }}>
                                <Typography sx={{ color: textSecondary, fontSize: "0.95rem", fontWeight: 500, fontFamily: primaryFont }}>
                                    Complimentary Shipping
                                </Typography>
                                <Typography sx={{ color: primaryColor, fontSize: "1.05rem", fontWeight: 700, fontFamily: primaryFont }}>
                                    {shippingCost > 0 ? formatPrice(shippingCost) : "Free"}
                                </Typography>
                            </Box>

                            {/* Optional Discount Row */}
                            {Number(discount || 0) > 0 && (
                                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
                                    <Typography sx={{ color: successColor, fontSize: "0.95rem", fontWeight: 500, fontFamily: primaryFont }}>
                                        {pageContent?.discountText || "Discount"}
                                    </Typography>
                                    <Typography sx={{ color: successColor, fontSize: "1.05rem", fontWeight: 700, fontFamily: primaryFont }}>
                                        -{formatPrice(discount)}
                                    </Typography>
                                </Box>
                            )}

                            {/* Optional Tax Row */}
                            {Number(tax || 0) > 0 && (
                                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
                                    <Typography sx={{ color: textSecondary, fontSize: "0.95rem", fontWeight: 500, fontFamily: primaryFont }}>
                                        Estimated Tax
                                    </Typography>
                                    <Typography sx={{ color: textPrimary, fontSize: "1.05rem", fontWeight: 700, fontFamily: primaryFont }}>
                                        {formatPrice(tax)}
                                    </Typography>
                                </Box>
                            )}

                            <Divider sx={{ borderColor: borderColor, mb: 2.5 }} />

                            {/* Total Row */}
                            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", mb: 3.5 }}>
                                <Typography sx={{ color: textPrimary, fontSize: "1.3rem", fontWeight: 800, fontFamily: headingFont }}>
                                    {pageContent?.totalText || "Total"}
                                </Typography>
                                <Typography sx={{ color: textPrimary, fontSize: "1.3rem", fontWeight: 800, fontFamily: primaryFont }}>
                                    {formatPrice(effectiveTotal)}
                                </Typography>
                            </Box>

                            {/* Proceed to Checkout Button */}
                            <Button
                                variant="contained"
                                fullWidth
                                disabled={selectedProducts.length === 0}
                                onClick={handleCheckout}
                                sx={{
                                    bgcolor: checkoutBtnBg,
                                    color: checkoutBtnText,
                                    borderRadius: themeConfig?.custom?.button?.borderRadius || "30px",
                                    py: 1.6,
                                    textTransform: "none",
                                    fontWeight: 700,
                                    fontSize: "0.95rem",
                                    fontFamily: primaryFont,
                                    boxShadow: "none",
                                    transition: "all 0.25s ease",
                                    "&:hover": {
                                        bgcolor: checkoutBtnHoverBg,
                                        boxShadow: `0 8px 24px -4px ${alpha(primaryColor, 0.35)}`,
                                    },
                                    "&.Mui-disabled": {
                                        bgcolor: "rgba(0,0,0,0.12)",
                                        color: "rgba(0,0,0,0.3)",
                                    },
                                }}
                            >
                                {pageContent?.payButtonText || "Proceed to Checkout"}
                            </Button>
                        </Box>
                    </Grid>
                </Grid>
            </Container>
        </Box>
    );
};

export default ViewCartMinimalist;
