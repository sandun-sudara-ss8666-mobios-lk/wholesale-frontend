import { cartTableSx } from "@/components/pricing/cartLayout.js";
import CartTableColumns from "@/components/pricing/CartTableColumns.jsx";
import useCartPrices from "@/hooks/useCartPrices.js";
import CartConvertedHeading from "@/components/pricing/CartConvertedHeading.jsx";
import React, { useContext, useEffect, useMemo, useState } from "react";
import {
  Box,
  Button,
  Checkbox,
  Chip,
  CircularProgress,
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
import { useTranslation } from "react-i18next";
import { useNavigate } from "@/lib/router";
import { useDispatch, useSelector } from "react-redux";
import Swal from "sweetalert2";

import ProductsService from "../../../../service/product/ProductsService.js";
import ProductImage from "../../../../assets/img/productImg/product1.jpeg";
import emptyCart from "../../../../assets/empty-cart.png";
import useFormatPrice from "@/hooks/useShopCurrency.js";
import { setCheckoutData } from "../../../../features/checkoutSlice.js";
import { clearBuyNowData } from "../../../../features/buyNowSlice.js";
import { ProductContext } from "../../../../utils/ProductProvider.jsx";
import { useCart } from "../../../../utils/CartProvider.jsx";
import { useThemeConfig } from "../../../../context/themeHooks.js";
import { useCurrentShopSlug } from "../../../../utils/shopUtils.js";
import pageService from "../../../../service/mainServices/PageService.js";
import LoadingSpinner from "../../../../components/loading-animation/LoadingSpinner.jsx";
import ConfirmAddress from "../../ConfirmAddress/index.jsx";
import ProductContainer from "../../../../components/container/ProductContainer/index.jsx";
import store from "@/store/store.js";
import PromotionService from "../../../../service/promotion/promotionService.js";
import { resolveMediaUrl } from "@/utils/mediaUtils.js";
import { isItemEligibleForDeliveryType } from "../../../../utils/guestCart.js";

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

const ViewCartClassic = () => {
  const formatPrice = useFormatPrice();
  const shopSlug = useCurrentShopSlug();
  const { themeConfig } = useThemeConfig();
  const { t } = useTranslation();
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
  const primaryColor =
    palette?.primary ||
    themeConfig?.colors?.primary?.main ||
    "#FF7A00";
  const secondaryColor =
    palette?.secondary ||
    themeConfig?.colors?.secondary?.main ||
    "#FFF7ED";

  const fontSettings = themeConfig?.fontSettings;
  const h1Font = fontSettings?.header1?.font || "inherit";
  const h1Size = fontSettings?.header1?.size ? `${fontSettings.header1.size}px` : "1.75rem";
  const h1Color = fontSettings?.header1?.color || "#0F172A";

  const h2Font = fontSettings?.header2?.font || "inherit";
  const h2Size = fontSettings?.header2?.size ? `${fontSettings.header2.size}px` : "1.1rem";
  const h2Color = fontSettings?.header2?.color || "#1E293B";

  const h3Font = fontSettings?.header3?.font || "inherit";
  const h3Color = fontSettings?.header3?.color || "#64748B";

  const tableHeaderColor = themeConfig?.tableHeaderColor || "#F8FAFC";

  // Local state
  const [selectedItems, setSelectedItems] = useState({});
  const [cartProducts, setCartProducts] = useState([]);
  const getRowPricing = useCartPrices(cartProducts);
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);
  const [pageContent, setPageContent] = useState(defaultPageContent);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Discount / Coupon Code state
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

    let discountedPrice = parsedPrice;
    if (product?.discount_type === "PERCENT") {
      if (parsedDiscount > 100) return parsedPrice;
      discountedPrice = parsedPrice - (parsedPrice * parsedDiscount) / 100;
    } else if (product?.discount_type === "FLAT") {
      discountedPrice = parsedPrice - parsedDiscount;
    }

    return Math.max(0, discountedPrice);
  };

  const fetchCartDetails = async () => {
    const cartIdentity = getCartIdentity();

    try {
      setLoading(true);
      const response = await ProductsService.getCartList(cartIdentity);
      const products = response?.data?.[0]?.cart_product || [];

      const transformedProducts = products.map((product) => ({
        ...product,
        product: {
          ...product.product,
          productAttributeCombination: {
            ...product.productAttributeCombination,
          },
          cart_product_id: product?.cart_product_id,
          quantity: product?.quantity || 1,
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
    const selectedMode = e.target.value; // "Delivery" or "PickUp"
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
        title: "Please select a delivery method (Home Delivery or Store Pick Up) before proceeding.",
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

    if (!selectedProducts || selectedProducts.length === 0) {
      Toast.fire({
        icon: "error",
        title: "Please select at least one product to checkout.",
      });
      return;
    }

    const couponDiscountAmount = Number(appliedOffer?.discount || 0);
    const effectiveDiscount = Number(discount || 0) + couponDiscountAmount;
    const finalTotal = Math.max(0, Number(total || subtotal || 0) - couponDiscountAmount);

    const checkoutData = {
      selectedItems: selectedProducts,
      subtotal: Number(subtotal || 0),
      savings: effectiveDiscount,
      tax: Number(tax || 0),
      shippingCost: Number(shippingCost || 0),
      processingFee: Number(processingFee || 0),
      isProcessingFee: Boolean(isProcessingFee),
      total: finalTotal,
      quantity: selectedProducts.length,
      deliveryType,
      checkoutSource: "cart",
      checkout_source: "CART",
      appliedOffer: appliedOffer || null,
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

  if (pageLoading) {
    return <LoadingSpinner />;
  }

  const couponDiscountAmount = Number(appliedOffer?.discount || 0);
  const totalDiscount = Number(discount || 0) + couponDiscountAmount;
  const effectiveTotal = Math.max(0, Number(total || subtotal || 0) - couponDiscountAmount);

  return (
    <Box sx={{ width: "100%", py: 3 }}>
      <Box
        sx={{
          width: "100%",
          bgcolor: "#FFFFFF",
          p: { xs: 2, md: 4 },
          borderRadius: "12px",
          border: "1px solid #E2E8F0",
        }}
      >
        {/* Classic Page Header */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 3,
            pb: 2,
            borderBottom: "2px solid #F1F5F9",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: "10px",
                bgcolor: `${primaryColor}15`,
                color: primaryColor,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <ShoppingBagOutlinedIcon sx={{ fontSize: 24 }} />
            </Box>
            <Box>
              <Typography
                variant="h4"
                sx={{
                  fontWeight: 900,
                  fontFamily: h1Font,
                  fontSize: h1Size,
                  color: h1Color,
                }}
              >
                {pageContent?.pageTitle || "Shopping Cart"}
              </Typography>
              <Typography
                variant="caption"
                sx={{ color: h3Color, fontWeight: 600, fontFamily: h3Font }}
              >
                Review your items and proceed to secure checkout
              </Typography>
            </Box>
          </Box>
        </Box>

        <Grid container spacing={3.5}>
          {/* Left Column: Cart Items Table */}
          <Grid item xs={12} xl={9}>
            {/* Table Header Bar */}
            <Box
              sx={{
                display: "flex",
                flexDirection: { xs: "column", sm: "row" },
                justifyContent: "space-between",
                alignItems: { xs: "flex-start", sm: "center" },
                gap: 1.5,
                p: 1.5,
                bgcolor: "#F8FAFC",
                borderRadius: "8px",
                border: "1px solid #E2E8F0",
                mb: 2,
              }}
            >
              <FormControlLabel
                control={
                  <Checkbox
                    checked={Boolean(isAllSelected)}
                    onChange={handleSelectAll}
                    sx={{
                      color: primaryColor,
                      "&.Mui-checked": { color: primaryColor },
                    }}
                  />
                }
                label={
                  <Typography
                    sx={{
                      fontWeight: 700,
                      fontSize: "0.88rem",
                      fontFamily: h2Font,
                      color: h2Color,
                    }}
                  >
                    Select All Items ({selectedProducts.length})
                  </Typography>
                }
              />

              <RadioGroup
                row
                name="deliveryMethod"
                value={deliveryType === "pickup" ? "PickUp" : "Delivery"}
                onChange={handleDeliveryMethodChange}
              >
                <FormControlLabel
                  value="Delivery"
                  control={
                    <Radio
                      size="small"
                      sx={{ color: primaryColor, "&.Mui-checked": { color: primaryColor } }}
                    />
                  }
                  label={
                    <Typography sx={{ fontSize: "0.82rem", fontWeight: 600 }}>
                      Home Delivery
                    </Typography>
                  }
                />
                <FormControlLabel
                  value="PickUp"
                  control={
                    <Radio
                      size="small"
                      sx={{ color: primaryColor, "&.Mui-checked": { color: primaryColor } }}
                    />
                  }
                  label={
                    <Typography sx={{ fontSize: "0.82rem", fontWeight: 600 }}>
                      Store Pick Up
                    </Typography>
                  }
                />
              </RadioGroup>
            </Box>

            {/* Cart Items Table */}
            <TableContainer
              component={Paper}
              elevation={0}
              sx={{ border: "1px solid #E2E8F0", borderRadius: "8px", overflowX: "auto" }}
            >
              <Table sx={cartTableSx}>
                <CartTableColumns showAction={pageContent?.isShowDeleteButtonEachRow !== false} />
                <TableHead sx={{ bgcolor: tableHeaderColor }}>
                  <TableRow>
                    <TableCell padding="checkbox" sx={{ pl: 2 }} />
                    <TableCell sx={{ fontWeight: 800, fontSize: "0.82rem", color: "#475569" }}>
                      PRODUCT DETAILS
                    </TableCell>
                    <TableCell
                      align="center"
                      sx={{ fontWeight: 800, fontSize: "0.82rem", color: "#475569" }}
                    >
                      ORIGINAL UNIT PRICE
                    </TableCell>
                    <TableCell
                      align="center"
                      sx={{ fontWeight: 800, fontSize: "0.82rem", color: "#475569" }}
                    >
                      QUANTITY
                    </TableCell>
                    <TableCell
                      align="center"
                      sx={{ fontWeight: 800, fontSize: "0.82rem", color: "#475569" }}
                    >
                      ORIGINAL SUBTOTAL
                    </TableCell>
                    <TableCell align="center" sx={{ fontWeight: 800, fontSize: "0.82rem", color: "#475569" }}>
                      <CartConvertedHeading />
                    </TableCell>
                    {pageContent?.isShowDeleteButtonEachRow !== false && (
                      <TableCell
                        align="center"
                        sx={{ fontWeight: 800, fontSize: "0.82rem", color: "#475569" }}
                      >
                        REMOVE
                      </TableCell>
                    )}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {cartProducts.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={pageContent?.isShowDeleteButtonEachRow !== false ? 7 : 6}
                        align="center"
                        sx={{ py: 6 }}
                      >
                        <Box
                          sx={{
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: 1.5,
                          }}
                        >
                          <img
                            src={emptyCart.src || emptyCart}
                            alt="Empty Cart"
                            style={{ width: 72, height: "auto" }}
                          />
                          <Typography sx={{ color: "#94A3B8", fontWeight: 600 }}>
                            Your cart is currently empty.
                          </Typography>
                        </Box>
                      </TableCell>
                    </TableRow>
                  ) : (
                    cartProducts.map((item) => {
                      const product = item?.product;
                      const variation = item?.productAttributeCombination;
                      const isItemSelected = selectedProducts.some(
                        (p) => p.cart_product_id === item.cart_product_id
                      );
                      const itemQty = item.quantity || 1;
                      const rowPricing = getRowPricing(item, itemQty);

                      const productImgUrl = resolveMediaUrl(
                        variation?.image || product?.thumbnail || product?.imageSrc || product?.image,
                        "brand"
                      ) || ProductImage;

                      const skuValue =
                        product?.sku ||
                        variation?.sku ||
                        (variation?.variation ? variation.variation : `MP-${product?.id || item.cart_product_id}`);

                      const isItemDisabled =
                        deliveryType === "pickup"
                          ? !isItemEligibleForDeliveryType(item, "pickup")
                          : deliveryType === "delivery"
                            ? !isItemEligibleForDeliveryType(item, "delivery")
                            : false;

                      return (
                        <TableRow
                          key={item.cart_product_id || item.id}
                          hover
                          sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
                        >
                          <TableCell data-cart-select data-label="Select product" padding="checkbox" sx={{ pl: 2 }}>
                            <Checkbox
                              checked={Boolean(isItemSelected)}
                              disabled={isItemDisabled}
                              onChange={() => handleSelectItem(item)}
                              sx={{
                                color: primaryColor,
                                "&.Mui-checked": { color: primaryColor },
                              }}
                            />
                          </TableCell>
                          <TableCell data-cart-product>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                              {pageContent?.isShowProductImage !== false && (
                                <Box
                                  component="img"
                                  src={productImgUrl}
                                  alt={product?.name || "Product"}
                                  onError={(e) => {
                                    e.currentTarget.onerror = null;
                                    e.currentTarget.src = ProductImage;
                                  }}
                                  sx={{
                                    width: 56,
                                    height: 56,
                                    objectFit: "contain",
                                    borderRadius: "6px",
                                    border: "1px solid #E2E8F0",
                                    p: 0.5,
                                    flexShrink: 0,
                                  }}
                                />
                              )}
                              <Box>
                                <Typography
                                  sx={{
                                    fontWeight: 700,
                                    fontSize: "0.88rem",
                                    color: "#0F172A",
                                    lineHeight: 1.3,
                                  }}
                                >
                                  {product?.name || "Marketplace Product Item"}
                                </Typography>
                                {variation?.variation && (
                                  <Typography
                                    variant="caption"
                                    sx={{ color: primaryColor, display: "block", fontWeight: 600 }}
                                  >
                                    {variation.variation}
                                  </Typography>
                                )}
                                <Typography variant="caption" sx={{ color: "#64748B", display: "block" }}>
                                  SKU: {skuValue}
                                </Typography>
                              </Box>
                            </Box>
                          </TableCell>
                          <TableCell data-label="Original unit price" align="center">
                            <Typography sx={{ fontWeight: 700, fontSize: "0.9rem", color: "#1E293B" }}>
                              {rowPricing.unitPriceText}
                            </Typography>
                          </TableCell>
                          <TableCell data-cart-quantity data-label="Quantity" align="center">
                            <Box
                              sx={{
                                display: "inline-flex",
                                alignItems: "center",
                                border: "1px solid #CBD5E1",
                                borderRadius: "6px",
                              }}
                            >
                              <IconButton
                                size="small"
                                onClick={() => handleQuantityChange(item, Math.max(1, itemQty - 1))}
                                sx={{ p: 0.6 }}
                              >
                                <RemoveIcon sx={{ fontSize: 14 }} />
                              </IconButton>
                              <Typography sx={{ px: 1.5, fontWeight: 700, fontSize: "0.85rem" }}>
                                {itemQty}
                              </Typography>
                              <IconButton
                                size="small"
                                onClick={() => handleQuantityChange(item, itemQty + 1)}
                                sx={{ p: 0.6 }}
                              >
                                <AddIcon sx={{ fontSize: 14 }} />
                              </IconButton>
                            </Box>
                          </TableCell>
                          <TableCell data-label="Original subtotal" align="center">
                            <Typography sx={{ fontWeight: 800, fontSize: "0.92rem", color: primaryColor }}>
                              {rowPricing.subtotalText}
                            </Typography>
                          </TableCell>
                          <TableCell data-label="Converted subtotal" align="center" sx={{ fontWeight: 800, color: primaryColor, whiteSpace: "nowrap" }}>
                            {rowPricing.convertedText}
                          </TableCell>
                          {pageContent?.isShowDeleteButtonEachRow !== false && (
                            <TableCell data-label="Action" align="center">
                              <IconButton
                                size="small"
                                onClick={() => handleRemoveProduct(item)}
                                sx={{
                                  color: "#EF4444",
                                  "&:hover": { bgcolor: "#FEE2E2" },
                                }}
                              >
                                <DeleteOutlinedIcon sx={{ fontSize: 18 }} />
                              </IconButton>
                            </TableCell>
                          )}
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Grid>

          {/* Right Column: Order Summary Card */}
          <Grid item xs={12} xl={3}>
            <Paper
              elevation={0}
              sx={{
                p: 3,
                border: "1px solid #E2E8F0",
                borderRadius: "10px",
                bgcolor: "#FAFAFA",
              }}
            >
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 800,
                  fontFamily: h2Font,
                  fontSize: h2Size,
                  color: h2Color,
                  mb: 2,
                }}
              >
                {pageContent?.orderSummaryTitle || "Order Summary"}
              </Typography>

              <Stack spacing={1.5} sx={{ mb: 2.5 }}>
                <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                  <Typography variant="body2" sx={{ color: "#64748B" }}>
                    {pageContent?.subTotalText || "Subtotal"} ({selectedProducts.length} items)
                  </Typography>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                    {formatPrice(Number(subtotal || 0))}
                  </Typography>
                </Box>
                <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                  <Typography variant="body2" sx={{ color: "#64748B" }}>
                    Estimated Shipping
                  </Typography>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: "#10B981" }}>
                    {Number(shippingCost || 0) > 0 ? formatPrice(shippingCost) : "Free"}
                  </Typography>
                </Box>
                {Number(tax || 0) > 0 && (
                  <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                    <Typography variant="body2" sx={{ color: "#64748B" }}>
                      {t("tax") || "Tax"}
                    </Typography>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                      {formatPrice(tax)}
                    </Typography>
                  </Box>
                )}
                {totalDiscount > 0 && (
                  <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                    <Typography variant="body2" sx={{ color: primaryColor }}>
                      {pageContent?.discountText || "Discount Applied"}
                    </Typography>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: primaryColor }}>
                      -{formatPrice(totalDiscount)}
                    </Typography>
                  </Box>
                )}
                <Divider sx={{ my: 1 }} />
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 800, color: "#0F172A" }}>
                    {pageContent?.totalText || "Total Amount"}
                  </Typography>
                  <Typography
                    variant="h5"
                    sx={{
                      fontWeight: 900,
                      color: primaryColor,
                      fontFamily: h1Font,
                      fontSize: "1.45rem",
                    }}
                  >
                    {formatPrice(effectiveTotal)}
                  </Typography>
                </Box>
              </Stack>

              {/* Classic Coupon Field */}
              <Box sx={{ mb: 3 }}>
                <Box sx={{ display: "flex", gap: 1 }}>
                  <TextField
                    size="small"
                    fullWidth
                    placeholder="Discount code"
                    value={couponCode}
                    disabled={promoLoading || Boolean(appliedOffer)}
                    onChange={(e) => setCouponCode(e.target.value)}
                    InputProps={{
                      sx: { bgcolor: "#FFFFFF", borderRadius: "6px", fontSize: "0.85rem" },
                    }}
                  />
                  {appliedOffer ? (
                    <Button
                      variant="outlined"
                      color="error"
                      onClick={handleRemoveCoupon}
                      sx={{
                        textTransform: "none",
                        fontWeight: 700,
                        borderRadius: "6px",
                        whiteSpace: "nowrap",
                      }}
                    >
                      Remove
                    </Button>
                  ) : (
                    <Button
                      variant="outlined"
                      onClick={handleApplyCoupon}
                      disabled={promoLoading || !couponCode.trim()}
                      sx={{
                        textTransform: "none",
                        fontWeight: 700,
                        borderColor: primaryColor,
                        color: primaryColor,
                        borderRadius: "6px",
                        "&:hover": { borderColor: primaryColor, bgcolor: `${primaryColor}10` },
                      }}
                    >
                      {promoLoading ? <CircularProgress size={16} sx={{ color: primaryColor }} /> : "Apply"}
                    </Button>
                  )}
                </Box>
                {promoFeedback.text && (
                  <Typography
                    variant="caption"
                    sx={{
                      display: "block",
                      mt: 0.8,
                      fontWeight: 600,
                      color: promoFeedback.isError ? "#EF4444" : "#10B981",
                    }}
                  >
                    {promoFeedback.text}
                  </Typography>
                )}
              </Box>

              {/* Checkout Button */}
              <Button
                fullWidth
                variant="contained"
                onClick={handleCheckout}
                startIcon={<LockOutlinedIcon />}
                sx={{
                  bgcolor: primaryColor,
                  color: "#FFFFFF",
                  py: 1.4,
                  borderRadius: "8px",
                  fontWeight: 800,
                  fontSize: "0.95rem",
                  textTransform: "none",
                  boxShadow: `0 4px 14px ${primaryColor}40`,
                  "&:hover": { bgcolor: primaryColor, opacity: 0.95 },
                }}
              >
                {pageContent?.payButtonText || "Proceed to Checkout"}
              </Button>
            </Paper>
          </Grid>
        </Grid>
      </Box>

      {/* Address Confirmation Modal */}
      <ConfirmAddress open={isModalOpen} onClose={() => setIsModalOpen(false)} />

      {/* Recommended Products Carousel/Grid */}
      {token && token !== "undefined" && (
        <Box sx={{ mt: 4 }}>
          <ProductContainer
            title="RECOMMENDED PRODUCTS"
            type="NEW_ARRIVALS"
            limit={getPageLimit()}
            smallMedium={6}
            medium={3}
            large={2}
            extraLarge={2}
            viewAllLink="/view-all/NEW_ARRIVALS"
          />
        </Box>
      )}
    </Box>
  );
};

export default ViewCartClassic;
