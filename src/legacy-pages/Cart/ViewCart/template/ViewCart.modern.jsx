import { cartTableSx } from "@/components/pricing/cartLayout.js";
import CartTableColumns from "@/components/pricing/CartTableColumns.jsx";
import useCartPrices from "@/hooks/useCartPrices.js";
import CartConvertedHeading from "@/components/pricing/CartConvertedHeading.jsx";
import React, { useContext, useEffect, useState } from "react";
import {
    alpha,
    Box,
    Button,
    Card,
    CardContent,
    Checkbox,
    Chip,
    CircularProgress,
    Container,
    Divider,
    FormControlLabel,
    Grid,
    IconButton,
    Paper,
    Radio,
    RadioGroup,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    Typography,
    useMediaQuery,
} from "@mui/material";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import SecurityOutlinedIcon from "@mui/icons-material/SecurityOutlined";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import VerifiedOutlinedIcon from "@mui/icons-material/VerifiedOutlined";
import { useNavigate } from "@/lib/router";
import { useDispatch, useSelector } from "react-redux";
import Swal from "sweetalert2";

import ProductsService from "../../../../service/product/ProductsService.js";
import ProductImage from "../../../../assets/img/productImg/product1.jpeg";
import emptyCart from "../../../../assets/empty-cart.png";
import useFormatPrice from "@/hooks/useShopCurrency.js";
import { DEFAULT_PRODUCT_IMAGE, handleImageError, resolveMediaUrl, toImageSrc } from "@/utils/mediaUtils.js";
import { isItemEligibleForDeliveryType } from "../../../../utils/guestCart.js";
import { setCheckoutData } from "../../../../features/checkoutSlice.js";
import { clearBuyNowData } from "../../../../features/buyNowSlice.js";
import { ProductContext } from "../../../../utils/ProductProvider.jsx";
import { useCart } from "../../../../utils/CartProvider.jsx";
import { useThemeConfig } from "../../../../context/themeHooks.js";
import { useCurrentShopSlug } from "../../../../utils/shopUtils.js";
import pageService from "../../../../service/mainServices/PageService.js";
import LoadingSpinner from "../../../../components/loading-animation/LoadingSpinner.jsx";
import ProductContainer from "../../../../components/container/ProductContainer/index.jsx";
import store from "@/store/store.js";
import PromotionService from "../../../../service/promotion/promotionService.js";

const defaultPageContent = {
    pageTitle: "Shopping Cart",
    orderSummaryTitle: "Order Summary",
    subTotalText: "Subtotal",
    discountText: "Discount",
    totalText: "Total",
    payButtonText: "Proceed to Checkout",
    isShowProductImage: true,
    isShowDiscount: false,
    isShowDeleteButtonEachRow: true,
};

const ViewCartModern = () => {
  const formatPrice = useFormatPrice();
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

    const { subtotal, tax, shippingCost, processingFee, isProcessingFee, discount, total } = summary;

    // Theme palettes and typography from config
    const palette = themeConfig?.palette || themeConfig?.selectedPalette;
    const primaryColor = palette?.primary || themeConfig?.colors?.primary?.main || "#0EA5E9";
    const secondaryColor = palette?.secondary || themeConfig?.colors?.secondary?.main || "#E0F2FE";
    const accentColor = palette?.accent || themeConfig?.colors?.accent?.main || "#0369A1";

    // Local state
    const [selectedItems, setSelectedItems] = useState({});
    const [cartProducts, setCartProducts] = useState([]);
  const getRowPricing = useCartPrices(cartProducts);
    const [loading, setLoading] = useState(false);
    const [pageLoading, setPageLoading] = useState(true);
    const [pageContent, setPageContent] = useState(defaultPageContent);

    // Coupon Code state
    const [couponCode, setCouponCode] = useState("");
    const [appliedOffer, setAppliedOffer] = useState(null);
    const [promoLoading, setPromoLoading] = useState(false);
    const [promoFeedback, setPromoFeedback] = useState({ text: "", isError: false });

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

        if (product?.discount_type === "PERCENT") {
            if (parsedDiscount > 100) return parsedPrice;
            return Math.max(0, parsedPrice - (parsedPrice * parsedDiscount) / 100);
        }
        if (product?.discount_type === "FLAT") {
            return Math.max(0, parsedPrice - parsedDiscount);
        }
        return parsedPrice;
    };

    const fetchCartDetails = async () => {
        const cartIdentity = getCartIdentity();

        try {
            setLoading(true);
            const response = await ProductsService.getCartList(cartIdentity);
            const rawItems = response?.data?.[0]?.cart_product || [];

            const transformedProducts = rawItems.map((item) => ({
                ...item,
                product: {
                    ...item.product,
                    productAttributeCombination: { ...item.productAttributeCombination },
                    cart_product_id: item?.cart_product_id,
                    quantity: item?.quantity || 1,
                },
            }));

            setCartProducts(transformedProducts);
            if (deliveryType) {
                const filtered = transformedProducts.filter((product) => isItemEligibleForDeliveryType(product, deliveryType));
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

            calculateSummary();
        } catch (err) {
            console.error("Error fetching cart details:", err.message);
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
                    pageTitle: main?.props?.pageTitle || defaultPageContent.pageTitle,
                    orderSummaryTitle: summaryComp?.props?.orderSummaryTitle || defaultPageContent.orderSummaryTitle,
                    subTotalText: summaryComp?.props?.subTotalText || defaultPageContent.subTotalText,
                    discountText: summaryComp?.props?.discountText || defaultPageContent.discountText,
                    totalText: summaryComp?.props?.totalText || defaultPageContent.totalText,
                    payButtonText: summaryComp?.props?.payButtonText || defaultPageContent.payButtonText,
                    isShowProductImage: table?.settings?.isShowProductImage ?? defaultPageContent.isShowProductImage,
                    isShowDiscount: summaryComp?.settings?.isShowDiscount ?? defaultPageContent.isShowDiscount,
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
    }, []);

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

    const handleDeliveryMethodChange = (e) => {
        const selectedMode = e.target.value;
        const type = selectedMode === "PickUp" ? "pickup" : "delivery";
        setDeliveryType(type);

        const filteredProducts = cartProducts.filter((product) => {
            return isItemEligibleForDeliveryType(product, type);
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
            removeProduct(productId, variationId);
            setCartProducts((prev) =>
                prev.filter((p) =>
                    variationId
                        ? !(p.product?.id === productId && p?.productAttributeCombination?.id === variationId)
                        : p.product?.id !== productId
                )
            );
            refreshCartBadge(cartIdentity.user_id);
        } catch (error) {
            console.error("Error removing product from cart:", error);
        }
    };

    const handleApplyCoupon = async () => {
        const trimmed = couponCode.trim();
        if (!trimmed) {
            setPromoFeedback({ text: "Please enter a promo code", isError: true });
            return;
        }

        if (selectedProducts.length === 0) {
            setPromoFeedback({ text: "Select items to apply code", isError: true });
            return;
        }

        setPromoLoading(true);
        setPromoFeedback({ text: "", isError: false });

        try {
            const items = selectedProducts.map((item) => ({
                product_id: item?.product?.id,
                quantity: item?.quantity || 1,
                price: getDiscountedUnitPrice(item?.product, item?.productAttributeCombination),
            }));

            const response = await PromotionService.validateOfferCode({
                code: trimmed,
                items,
            });

            const offerResult =
                response?.data && typeof response.data === "object" && "valid" in response.data
                    ? response.data
                    : response?.data?.data || response?.data || response;

            if (offerResult?.valid) {
                setAppliedOffer(offerResult);
                setPromoFeedback({
                    text: offerResult.offer_title
                        ? `Offer "${offerResult.offer_title}" applied!`
                        : "Coupon applied successfully!",
                    isError: false,
                });
            } else {
                setAppliedOffer(null);
                setPromoFeedback({
                    text: offerResult?.message || "Invalid discount code",
                    isError: true,
                });
            }
        } catch (err) {
            const msg =
                err?.response?.data?.message ||
                err?.message ||
                "Invalid or expired coupon code";
            setAppliedOffer(null);
            setPromoFeedback({
                text: typeof msg === "string" ? msg : "Failed to apply discount code",
                isError: true,
            });
        } finally {
            setPromoLoading(false);
        }
    };

    const handleRemoveCoupon = () => {
        setAppliedOffer(null);
        setCouponCode("");
        setPromoFeedback({ text: "", isError: false });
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
            didOpen: (toast) => {
                toast.onmouseenter = Swal.stopTimer;
                toast.onmouseleave = Swal.resumeTimer;
            },
        });

        if (!deliveryType) {
            Toast.fire({
                icon: "error",
                title: "Please select a delivery method (Pickup or Delivery) before proceeding.",
            });
            return;
        }

        const invalidProducts = validateMinimumOrderQuantity();
        setMinOrderItems(invalidProducts);
        if (invalidProducts.length > 0) {
            Toast.fire({
                icon: "error",
                title: "Some products do not meet the minimum order quantity requirement.",
            });
            return;
        }

        const promoDiscount = appliedOffer?.discount_amount ? parseFloat(appliedOffer.discount_amount) : 0;
        const finalDiscount = (discount || 0) + promoDiscount;
        const finalTotal = Math.max(0, (total || 0) - promoDiscount);

        const checkoutData = {
            selectedItems: selectedProducts,
            subtotal: subtotal || 0,
            savings: finalDiscount,
            tax: tax || 0,
            shippingCost: shippingCost || 0,
            processingFee: processingFee || 0,
            isProcessingFee: isProcessingFee || false,
            total: finalTotal,
            quantity: selectedProducts?.length || 0,
            deliveryType,
            checkoutSource: "cart",
            checkout_source: "CART",
            appliedOffer: appliedOffer || null,
        };

        if (checkoutData.selectedItems.length === 0) {
            Toast.fire({
                icon: "error",
                title: "Please select at least one product to checkout.",
            });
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

    if (pageLoading) {
        return (
            <Box sx={{ minHeight: "60vh", display: "flex", justifyContent: "center", alignItems: "center" }}>
                <LoadingSpinner />
            </Box>
        );
    }

    const calculatedDiscount = (discount || 0) + (appliedOffer?.discount_amount ? parseFloat(appliedOffer.discount_amount) : 0);
    const calculatedTotal = Math.max(0, (total || 0) - (appliedOffer?.discount_amount ? parseFloat(appliedOffer.discount_amount) : 0));

    return (
        <Container maxWidth={false} sx={{ py: { xs: 2.5, md: 4 }, minHeight: "80vh" }}>
            <Paper
                elevation={0}
                sx={{
                    position: "relative",
                    overflow: "hidden",
                    borderRadius: "28px",
                    border: `1.5px solid ${alpha(primaryColor, 0.25)}`,
                    boxShadow: `0 30px 60px -15px ${alpha(primaryColor, 0.12)}, 0 0 0 1px rgba(255, 255, 255, 0.8) inset`,
                    background: `radial-gradient(circle at 10% 10%, ${alpha(primaryColor, 0.04)} 0%, transparent 40%), #FFFFFF`,
                    p: { xs: 2.5, md: 4 },
                }}
            >
                {/* Modern Header Bar */}
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3.5, flexWrap: "wrap", gap: 2 }}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                        <Box
                            sx={{
                                width: 46,
                                height: 46,
                                borderRadius: "14px",
                                background: `linear-gradient(135deg, ${alpha(primaryColor, 0.15)} 0%, ${alpha(secondaryColor, 0.4)} 100%)`,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                color: primaryColor,
                            }}
                        >
                            <ShoppingBagOutlinedIcon sx={{ fontSize: 24 }} />
                        </Box>
                        <Box>
                            <Typography
                                variant="h4"
                                sx={{
                                    fontWeight: 900,
                                    letterSpacing: "-0.02em",
                                    fontSize: { xs: "1.45rem", sm: "1.75rem" },
                                    color: "#0F172A",
                                }}
                            >
                                {pageContent.pageTitle}
                            </Typography>
                        </Box>
                    </Box>

                    <Chip
                        icon={<LockOutlinedIcon sx={{ fontSize: "14px !important", color: `${primaryColor} !important` }} />}
                        label="Encrypted Checkout"
                        size="small"
                        sx={{
                            background: alpha(primaryColor, 0.08),
                            color: primaryColor,
                            fontWeight: 700,
                            borderRadius: "10px",
                            border: `1px solid ${alpha(primaryColor, 0.2)}`,
                            px: 0.5,
                        }}
                    />
                </Box>

                {!loading && cartProducts.length === 0 ? (
                    <Box
                        sx={{
                            py: 8,
                            px: 3,
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            justifyContent: "center",
                            textAlign: "center",
                        }}
                    >
                        <Box
                            component="img"
                            src={toImageSrc(emptyCart)}
                            alt="Empty Cart"
                            sx={{ width: 180, maxWidth: "100%", opacity: 0.85, mb: 3 }}
                        />
                        <Typography variant="h5" sx={{ fontWeight: 800, color: "#0F172A", mb: 1 }}>
                            Your Cart is Empty
                        </Typography>
                        <Typography variant="body2" sx={{ color: "#64748B", maxWidth: 400, mb: 3 }}>
                            Explore our latest modern catalog additions and pick something amazing for yourself today!
                        </Typography>
                        <Button
                            variant="contained"
                            onClick={() => navigate(`/`)}
                            sx={{
                                py: 1.2,
                                px: 4,
                                borderRadius: "50px",
                                fontWeight: 800,
                                textTransform: "none",
                                background: `linear-gradient(135deg, ${primaryColor} 0%, ${accentColor} 100%)`,
                                boxShadow: `0 8px 20px -4px ${alpha(primaryColor, 0.4)}`,
                            }}
                        >
                            Browse Products
                        </Button>
                    </Box>
                ) : (
                    <Grid container spacing={3.5}>
                        {/* Left Column: Products Table */}
                        <Grid item xs={12} xl={9}>
                            {/* Select All Bar */}
                            <Box
                                sx={{
                                    mb: 2,
                                    p: 1.5,
                                    borderRadius: "16px",
                                    background: "#F8FAFC",
                                    border: "1px solid #E2E8F0",
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "center",
                                }}
                            >
                                <FormControlLabel
                                    control={
                                        <Checkbox
                                            checked={isAllSelected}
                                            onChange={handleSelectAll}
                                            sx={{
                                                color: "#94A3B8",
                                                "&.Mui-checked": { color: primaryColor },
                                            }}
                                        />
                                    }
                                    label={
                                        <Typography sx={{ fontWeight: 700, fontSize: "0.88rem", color: "#1E293B" }}>
                                            Select All Items ({cartProducts.length})
                                        </Typography>
                                    }
                                />
                                <Typography variant="caption" sx={{ fontWeight: 600, color: "#64748B" }}>
                                    {selectedProducts.length} selected
                                </Typography>
                            </Box>

                            {/* Table Container */}
                            <TableContainer
                                sx={{
                                    borderRadius: "18px",
                                    border: "1px solid #E2E8F0",
                                    overflowX: "auto",
                                }}
                            >
                                <Table sx={cartTableSx}>
                <CartTableColumns showAction={Boolean(pageContent.isShowDeleteButtonEachRow)} showImageColumn={Boolean(pageContent.isShowProductImage)} />
                                    <TableHead>
                                        <TableRow sx={{ background: "#F1F5F9" }}>
                                            <TableCell padding="checkbox" sx={{ pl: 2 }} />
                                            {pageContent.isShowProductImage && (
                                                <TableCell sx={{ fontWeight: 800, color: "#475569", fontSize: "0.78rem", textTransform: "uppercase" }}>
                                                    Product
                                                </TableCell>
                                            )}
                                            <TableCell sx={{ fontWeight: 800, color: "#475569", fontSize: "0.78rem", textTransform: "uppercase" }}>
                                                Details
                                            </TableCell>
                                            <TableCell sx={{ fontWeight: 800, color: "#475569", fontSize: "0.78rem", textTransform: "uppercase" }}>
                                                Original unit price
                                            </TableCell>
                                            <TableCell sx={{ fontWeight: 800, color: "#475569", fontSize: "0.78rem", textTransform: "uppercase" }}>
                                                Qty
                                            </TableCell>
                                            <TableCell sx={{ fontWeight: 800, color: "#475569", fontSize: "0.78rem", textTransform: "uppercase" }}>
                                                Original subtotal
                                            </TableCell>
                                            <TableCell sx={{ fontWeight: 800, color: "#475569", fontSize: "0.78rem", textTransform: "uppercase" }}>
                                                <CartConvertedHeading />
                                            </TableCell>
                                            {pageContent.isShowDeleteButtonEachRow && <TableCell align="center" />}
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {cartProducts.map((item) => {
                                            const product = item?.product;
                                            const variation = item?.productAttributeCombination;
                                            const isChecked = selectedProducts.some((p) => (p.cart_product_id || p.id) === (item.cart_product_id || item.id));
                                            const isItemDisabled =
                                                deliveryType === "pickup"
                                                    ? !isItemEligibleForDeliveryType(item, "pickup")
                                                    : deliveryType === "delivery"
                                                        ? !isItemEligibleForDeliveryType(item, "delivery")
                                                        : false;
                                            const rowPricing = getRowPricing(item, item.quantity || 1);
                                            const thumbnailSrc =
                                                resolveMediaUrl(
                                                    variation?.image || product?.thumbnail || product?.imageSrc || product?.image,
                                                    "brand"
                                                ) || DEFAULT_PRODUCT_IMAGE;

                                            return (
                                                <TableRow
                                                    key={item.cart_product_id}
                                                    hover
                                                    sx={{
                                                        transition: "background 0.2s ease",
                                                        "&:hover": { background: alpha(primaryColor, 0.02) },
                                                    }}
                                                >
                                                    <TableCell data-cart-select data-label="Select product" padding="checkbox" sx={{ pl: 2 }}>
                                                        <Checkbox
                                                            checked={isChecked}
                                                            disabled={isItemDisabled}
                                                            onChange={() => handleSelectItem(item)}
                                                            sx={{
                                                                color: "#CBD5E1",
                                                                "&.Mui-checked": { color: primaryColor },
                                                            }}
                                                        />
                                                    </TableCell>

                                                    {pageContent.isShowProductImage && (
                                                        <TableCell data-cart-product>
                                                            <Box
                                                                component="img"
                                                                src={thumbnailSrc}
                                                                alt={product?.name || "Product"}
                                                                onError={handleImageError(DEFAULT_PRODUCT_IMAGE)}
                                                                sx={{
                                                                    width: 60,
                                                                    height: 60,
                                                                    borderRadius: "12px",
                                                                    objectFit: "cover",
                                                                    border: "1px solid #E2E8F0",
                                                                }}
                                                            />
                                                        </TableCell>
                                                    )}

                                                    <TableCell data-cart-product>
                                                        <Typography sx={{ fontWeight: 700, color: "#0F172A", fontSize: "0.9rem" }}>
                                                            {product?.name || "No Title"}
                                                        </Typography>
                                                        {variation?.variation && (
                                                            <Chip
                                                                label={variation.variation}
                                                                size="small"
                                                                sx={{
                                                                    mt: 0.5,
                                                                    height: 20,
                                                                    fontSize: "0.68rem",
                                                                    fontWeight: 700,
                                                                    bgcolor: alpha(primaryColor, 0.08),
                                                                    color: primaryColor,
                                                                }}
                                                            />
                                                        )}
                                                        {product?.short_description && (
                                                            <Typography
                                                                variant="caption"
                                                                sx={{
                                                                    color: "#64748B",
                                                                    display: "-webkit-box",
                                                                    WebkitLineClamp: 1,
                                                                    WebkitBoxOrient: "vertical",
                                                                    overflow: "hidden",
                                                                }}
                                                            >
                                                                {product.short_description}
                                                            </Typography>
                                                        )}
                                                    </TableCell>

                                                    <TableCell data-label="Original unit price" sx={{ fontWeight: 700, color: "#334155" }}>
                                                        {rowPricing.unitPriceText}
                                                    </TableCell>

                                                    <TableCell data-cart-quantity data-label="Quantity">
                                                        <Box
                                                            sx={{
                                                                display: "inline-flex",
                                                                alignItems: "center",
                                                                border: "1px solid #E2E8F0",
                                                                borderRadius: "10px",
                                                                background: "#F8FAFC",
                                                                p: 0.3,
                                                            }}
                                                        >
                                                            <IconButton
                                                                size="small"
                                                                onClick={() => handleQuantityChange(item, (item.quantity || 1) - 1)}
                                                                sx={{ width: 26, height: 26, p: 0 }}
                                                            >
                                                                <RemoveIcon sx={{ fontSize: 14 }} />
                                                            </IconButton>
                                                            <Typography
                                                                sx={{
                                                                    mx: 1,
                                                                    fontWeight: 800,
                                                                    fontSize: "0.85rem",
                                                                    minWidth: 20,
                                                                    textAlign: "center",
                                                                }}
                                                            >
                                                                {item.quantity || 1}
                                                            </Typography>
                                                            <IconButton
                                                                size="small"
                                                                onClick={() => handleQuantityChange(item, (item.quantity || 1) + 1)}
                                                                sx={{ width: 26, height: 26, p: 0 }}
                                                            >
                                                                <AddIcon sx={{ fontSize: 14 }} />
                                                            </IconButton>
                                                        </Box>
                                                    </TableCell>

                                                    <TableCell data-label="Original subtotal" sx={{ fontWeight: 800, color: primaryColor }}>
                                                        {rowPricing.subtotalText}
                                                    </TableCell>

                                                    <TableCell data-label="Converted subtotal" sx={{ fontWeight: 800, color: primaryColor, whiteSpace: "nowrap" }}>
                                                        {rowPricing.convertedText}
                                                    </TableCell>

                                                    {pageContent.isShowDeleteButtonEachRow && (
                                                        <TableCell data-label="Action" align="center">
                                                            <IconButton
                                                                size="small"
                                                                onClick={() => handleRemoveProduct(item)}
                                                                sx={{
                                                                    color: "#EF4444",
                                                                    bgcolor: "rgba(239, 68, 68, 0.06)",
                                                                    "&:hover": { bgcolor: "rgba(239, 68, 68, 0.12)" },
                                                                }}
                                                            >
                                                                <DeleteOutlinedIcon fontSize="small" />
                                                            </IconButton>
                                                        </TableCell>
                                                    )}
                                                </TableRow>
                                            );
                                        })}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </Grid>

                        {/* Right Column: Order Summary Card */}
                        <Grid item xs={12} xl={3}>
                            <Card
                                elevation={0}
                                sx={{
                                    borderRadius: "22px",
                                    background: "#F8FAFC",
                                    border: "1.5px solid #E2E8F0",
                                    p: 2.8,
                                    position: "sticky",
                                    top: 24,
                                }}
                            >
                                <CardContent sx={{ p: 0 }}>
                                    <Box sx={{ mb: 2 }}>
                                        <Typography
                                            variant="h6"
                                            sx={{
                                                fontWeight: 800,
                                                color: "#0F172A",
                                                fontSize: "1.15rem",
                                            }}
                                        >
                                            {pageContent.orderSummaryTitle}
                                        </Typography>
                                    </Box>

                                    <Divider sx={{ mb: 2.5 }} />

                                    {/* Delivery Method Selector */}
                                    <Typography
                                        variant="caption"
                                        sx={{
                                            fontWeight: 700,
                                            color: "#64748B",
                                            textTransform: "uppercase",
                                            letterSpacing: "0.05em",
                                        }}
                                    >
                                        Delivery Method
                                    </Typography>
                                    <RadioGroup
                                        value={deliveryType === "pickup" ? "PickUp" : "Delivery"}
                                        onChange={handleDeliveryMethodChange}
                                        sx={{ my: 1.5, gap: 1 }}
                                    >
                                        <Box
                                            sx={{
                                                border: "1px solid #E2E8F0",
                                                borderRadius: "12px",
                                                p: 1.2,
                                                background: deliveryType !== "pickup" ? alpha(primaryColor, 0.04) : "#FFFFFF",
                                                borderColor: deliveryType !== "pickup" ? primaryColor : "#E2E8F0",
                                            }}
                                        >
                                            <FormControlLabel
                                                value="Delivery"
                                                control={
                                                    <Radio
                                                        sx={{
                                                            color: primaryColor,
                                                            "&.Mui-checked": { color: primaryColor },
                                                        }}
                                                    />
                                                }
                                                label={
                                                    <Box>
                                                        <Typography sx={{ fontWeight: 700, fontSize: "0.88rem", color: "#0F172A" }}>
                                                            Delivery to Doorstep
                                                        </Typography>
                                                        <Typography variant="caption" sx={{ color: "#64748B" }}>
                                                            Calculated shipping cost apply
                                                        </Typography>
                                                    </Box>
                                                }
                                                sx={{ m: 0, width: "100%" }}
                                            />
                                        </Box>

                                        <Box
                                            sx={{
                                                border: "1px solid #E2E8F0",
                                                borderRadius: "12px",
                                                p: 1.2,
                                                background: deliveryType === "pickup" ? alpha(primaryColor, 0.04) : "#FFFFFF",
                                                borderColor: deliveryType === "pickup" ? primaryColor : "#E2E8F0",
                                            }}
                                        >
                                            <FormControlLabel
                                                value="PickUp"
                                                control={
                                                    <Radio
                                                        sx={{
                                                            color: primaryColor,
                                                            "&.Mui-checked": { color: primaryColor },
                                                        }}
                                                    />
                                                }
                                                label={
                                                    <Box>
                                                        <Typography sx={{ fontWeight: 700, fontSize: "0.88rem", color: "#0F172A" }}>
                                                            Store Pickup (Free)
                                                        </Typography>
                                                        <Typography variant="caption" sx={{ color: "#64748B" }}>
                                                            Collect directly from the shop
                                                        </Typography>
                                                    </Box>
                                                }
                                                sx={{ m: 0, width: "100%" }}
                                            />
                                        </Box>
                                    </RadioGroup>

                                    <Divider sx={{ my: 2 }} />

                                    {/* Coupon / Promo Box */}
                                    <Box sx={{ mb: 2 }}>
                                        <Typography
                                            variant="caption"
                                            sx={{
                                                fontWeight: 700,
                                                color: "#64748B",
                                                textTransform: "uppercase",
                                                letterSpacing: "0.05em",
                                                display: "block",
                                                mb: 1,
                                            }}
                                        >
                                            Promo Code
                                        </Typography>
                                        {appliedOffer ? (
                                            <Box
                                                sx={{
                                                    display: "flex",
                                                    alignItems: "center",
                                                    justifyContent: "space-between",
                                                    p: 1.2,
                                                    borderRadius: "12px",
                                                    bgcolor: alpha(primaryColor, 0.08),
                                                    border: `1px solid ${alpha(primaryColor, 0.25)}`,
                                                }}
                                            >
                                                <Box>
                                                    <Typography sx={{ fontWeight: 700, fontSize: "0.85rem", color: primaryColor }}>
                                                        {appliedOffer.code || couponCode}
                                                    </Typography>
                                                    <Typography variant="caption" sx={{ color: "#10B981", fontWeight: 600 }}>
                                                        Saved {formatPrice(appliedOffer.discount_amount || 0)}
                                                    </Typography>
                                                </Box>
                                                <Button size="small" onClick={handleRemoveCoupon} sx={{ color: "#EF4444", fontWeight: 700, textTransform: "none" }}>
                                                    Remove
                                                </Button>
                                            </Box>
                                        ) : (
                                            <Stack direction="row" spacing={1}>
                                                <TextField
                                                    size="small"
                                                    placeholder="Enter coupon code"
                                                    value={couponCode}
                                                    onChange={(e) => setCouponCode(e.target.value)}
                                                    sx={{
                                                        flex: 1,
                                                        "& .MuiOutlinedInput-root": {
                                                            borderRadius: "12px",
                                                            bgcolor: "#FFFFFF",
                                                        },
                                                    }}
                                                />
                                                <Button
                                                    variant="outlined"
                                                    onClick={handleApplyCoupon}
                                                    disabled={promoLoading}
                                                    sx={{
                                                        borderRadius: "12px",
                                                        borderColor: primaryColor,
                                                        color: primaryColor,
                                                        fontWeight: 700,
                                                        textTransform: "none",
                                                        px: 2,
                                                        "&:hover": {
                                                            borderColor: primaryColor,
                                                            bgcolor: alpha(primaryColor, 0.08),
                                                        },
                                                    }}
                                                >
                                                    {promoLoading ? <CircularProgress size={18} /> : "Apply"}
                                                </Button>
                                            </Stack>
                                        )}
                                        {promoFeedback.text && (
                                            <Typography
                                                variant="caption"
                                                sx={{
                                                    color: promoFeedback.isError ? "#EF4444" : "#10B981",
                                                    fontWeight: 600,
                                                    mt: 0.5,
                                                    display: "block",
                                                }}
                                            >
                                                {promoFeedback.text}
                                            </Typography>
                                        )}
                                    </Box>

                                    <Divider sx={{ my: 2 }} />

                                    {/* Price Details */}
                                    <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1.2 }}>
                                        <Typography variant="body2" sx={{ color: "#64748B" }}>
                                            {pageContent.subTotalText}
                                        </Typography>
                                        <Typography variant="body2" sx={{ fontWeight: 700, color: "#0F172A" }}>
                                            {formatPrice(subtotal || 0)}
                                        </Typography>
                                    </Box>

                                    {calculatedDiscount > 0 && (
                                        <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1.2 }}>
                                            <Typography variant="body2" sx={{ color: "#64748B" }}>
                                                {pageContent.discountText}
                                            </Typography>
                                            <Typography variant="body2" sx={{ fontWeight: 700, color: "#10B981" }}>
                                                -{formatPrice(calculatedDiscount)}
                                            </Typography>
                                        </Box>
                                    )}

                                    {shippingCost > 0 && (
                                        <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1.2 }}>
                                            <Typography variant="body2" sx={{ color: "#64748B" }}>
                                                Shipping
                                            </Typography>
                                            <Typography variant="body2" sx={{ fontWeight: 700, color: "#0F172A" }}>
                                                {formatPrice(shippingCost)}
                                            </Typography>
                                        </Box>
                                    )}

                                    {tax > 0 && (
                                        <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1.2 }}>
                                            <Typography variant="body2" sx={{ color: "#64748B" }}>
                                                Tax
                                            </Typography>
                                            <Typography variant="body2" sx={{ fontWeight: 700, color: "#0F172A" }}>
                                                {formatPrice(tax)}
                                            </Typography>
                                        </Box>
                                    )}

                                    <Divider sx={{ my: 2 }} />

                                    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
                                        <Typography variant="subtitle1" sx={{ fontWeight: 800, color: "#0F172A" }}>
                                            {pageContent.totalText}
                                        </Typography>
                                        <Typography variant="h5" sx={{ fontWeight: 900, color: primaryColor, letterSpacing: "-0.02em" }}>
                                            {formatPrice(calculatedTotal)}
                                        </Typography>
                                    </Box>

                                    {/* Checkout Action Button */}
                                    <Button
                                        fullWidth
                                        variant="contained"
                                        onClick={handleCheckout}
                                        sx={{
                                            py: 1.5,
                                            borderRadius: "14px",
                                            fontWeight: 800,
                                            fontSize: "1rem",
                                            textTransform: "none",
                                            background: `linear-gradient(135deg, ${primaryColor} 0%, ${accentColor} 100%)`,
                                            boxShadow: `0 10px 25px -5px ${alpha(primaryColor, 0.45)}`,
                                            transition: "all 0.25s ease",
                                            "&:hover": {
                                                transform: "translateY(-1px)",
                                                boxShadow: `0 14px 28px -4px ${alpha(primaryColor, 0.55)}`,
                                            },
                                        }}
                                    >
                                        {pageContent.payButtonText}
                                    </Button>

                                    {/* Trust Assurance Chips */}
                                    <Box sx={{ mt: 3, display: "flex", justifyContent: "center", gap: 2, color: "#94A3B8" }}>
                                        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                                            <SecurityOutlinedIcon sx={{ fontSize: 16 }} />
                                            <Typography variant="caption" sx={{ fontWeight: 600 }}>SSL Encrypted</Typography>
                                        </Box>
                                        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                                            <LocalShippingOutlinedIcon sx={{ fontSize: 16 }} />
                                            <Typography variant="caption" sx={{ fontWeight: 600 }}>Fast Delivery</Typography>
                                        </Box>
                                        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                                            <VerifiedOutlinedIcon sx={{ fontSize: 16 }} />
                                            <Typography variant="caption" sx={{ fontWeight: 600 }}>Guaranteed</Typography>
                                        </Box>
                                    </Box>
                                </CardContent>
                            </Card>
                        </Grid>
                    </Grid>
                )}

                {/* Recommended Products */}
                {token && token !== "undefined" && (
                    <Box sx={{ mt: 6, pt: 4, borderTop: "1.5px solid rgba(226, 232, 240, 0.7)" }}>
                        <ProductContainer
                            title="RECOMMENDED FOR YOU"
                            type="NEW_ARRIVALS"
                            limit={getPageLimit()}
                            smallMedium={6}
                            medium={4}
                            large={3}
                            extraLarge={3}
                            viewAllLink={`/view-all/${"NEW_ARRIVALS"}`}
                        />
                    </Box>
                )}
            </Paper>
        </Container>
    );
};

export default ViewCartModern;
