import { useShopCurrency } from "@/hooks/useShopCurrency.js";
import React, { useState, useEffect } from "react";
import PropTypes from "prop-types";
import { Box, Button, Divider, Grid, Typography, useMediaQuery } from "@mui/material";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import PrintIcon from "@mui/icons-material/Print";
import { useTheme } from "@emotion/react";
import { LocalMallOutlined } from "@mui/icons-material";
import { PRODUCT_DATA } from "../../../utils/constants";
import { useDispatch, useSelector } from "react-redux";
import ProductContainer from "../../../components/container/ProductContainer/index.jsx";
import useFormatPrice from "@/hooks/useShopCurrency.js";
import { useLocation, useNavigate } from "@/lib/router";
import { useCurrentShopSlug } from "../../../utils/shopUtils.js";
import Pick_Up2 from "../../../components/Pickup/Pick_Up2.jsx";
import { useCart } from "../../../utils/CartProvider.jsx";
import { useThemeConfig } from "../../../context/themeHooks.js";
import { printReceipt, normalizeOrderItems } from "../../../utils/printReceipt.js";

/**
 * Reusable Payment Information & Print Receipt Section
 * Eliminates duplication across Pick-Up and Delivery confirmation views.
 */
const PaymentSummarySection = ({
  itemsQuantity,
  itemsPrice,
  totalTax,
  shippingCost,
  discount,
  orderTotal,
  onPrintReceipt,
  theme,
}) => {
  const formatPrice = useFormatPrice();
  return (
    <Box
      sx={{
        backgroundColor: "#ffffff",
        border: "1px solid #e2e8f0",
        borderRadius: "12px",
        p: { xs: 2.5, md: 3 },
        boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
      }}
    >
      {/* Print Receipt Button */}
      <Button
        variant="contained"
        startIcon={<PrintIcon />}
        onClick={onPrintReceipt}
        fullWidth
        sx={{
          mb: 3,
          py: 1.25,
          fontWeight: 700,
          fontSize: "0.95rem",
          textTransform: "none",
          borderRadius: "8px",
          backgroundColor: theme?.palette?.primary?.main || "#2563EB",
          color: "#ffffff",
          boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
          transition: "all 0.2s ease",
          "&:hover": {
            backgroundColor: theme?.palette?.primary?.dark || "#1d4ed8",
            boxShadow: "0 4px 12px rgba(0,0,0,0.18)",
            transform: "translateY(-1px)",
          },
        }}
      >
        Print Receipt
      </Button>

      {/* Payment Info Title */}
      <Typography variant="h6" fontWeight="bold" mb={2} color="textPrimary">
        Payment Information
      </Typography>

      <Grid container spacing={1.5}>
        <Grid item xs={6}>
          <Typography variant="body2" color="textSecondary">
            {itemsQuantity} {itemsQuantity === 1 ? "item" : "items"}
          </Typography>
        </Grid>
        <Grid item xs={6} textAlign="right">
          <Typography variant="body2" color="textPrimary" fontWeight={500}>
            {formatPrice(itemsPrice)}
          </Typography>
        </Grid>

        <Grid item xs={6}>
          <Typography variant="body2" color="textSecondary">
            Tax
          </Typography>
        </Grid>
        <Grid item xs={6} textAlign="right">
          <Typography variant="body2" color="textPrimary" fontWeight={500}>
            {formatPrice(totalTax)}
          </Typography>
        </Grid>

        <Grid item xs={6}>
          <Typography variant="body2" color="textSecondary">
            Shipping Fee
          </Typography>
        </Grid>
        <Grid item xs={6} textAlign="right">
          <Typography variant="body2" color="textPrimary" fontWeight={500}>
            {formatPrice(shippingCost)}
          </Typography>
        </Grid>

        {Number(discount || 0) > 0 && (
          <>
            <Grid item xs={6}>
              <Typography variant="body2" color="success.main" fontWeight={500}>
                Saved
              </Typography>
            </Grid>
            <Grid item xs={6} textAlign="right">
              <Typography variant="body2" color="success.main" fontWeight={600}>
                ({formatPrice(discount)})
              </Typography>
            </Grid>
          </>
        )}
      </Grid>

      <Divider sx={{ my: 2 }} />

      <Grid container alignItems="center">
        <Grid item xs={6}>
          <Typography variant="body2" fontWeight="bold" color="textSecondary">
            Order Total
          </Typography>
        </Grid>
        <Grid item xs={6} textAlign="right">
          <Typography variant="body2" fontWeight="bold" color="textPrimary">
            {formatPrice(orderTotal)}
          </Typography>
        </Grid>
      </Grid>
    </Box>
  );
};

PaymentSummarySection.propTypes = {
  itemsQuantity: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  itemsPrice: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  totalTax: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  shippingCost: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  discount: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  orderTotal: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  onPrintReceipt: PropTypes.func.isRequired,
  theme: PropTypes.object,
};

const OrderConfirmation = () => {
  const displayCurrency = useShopCurrency();
  const formatPrice = useFormatPrice();
  const location = useLocation();
  const navigate = useNavigate();
  const shopSlug = useCurrentShopSlug();
  const {
    itemsQuantity,
    itemsPrice,
    shippingCost,
    totalTax,
    discount,
    orderTotal,
    productDetails,
    isFromViewCart,
  } = location.state || {};
  const dispatch = useDispatch();
  const { user: userAllDetails } = useSelector((state) => state.user);
  const { fetchCartDetails } = useCart();
  const { themeConfig } = useThemeConfig();

  const reduxSelectedItems = useSelector((state) => state.checkout?.selectedItems);
  const reduxOrderData = useSelector((state) => state.buyNow?.orderData);

  useEffect(() => {
    if (isFromViewCart) {
      fetchCartDetails(userAllDetails?.id || null, { immediate: true });
    }
  }, [isFromViewCart, userAllDetails?.id]);

  const orderfulldataR = useSelector((state) => state.confirmAddress?.confimationShippingData);
  const bill_id = orderfulldataR?.bill_ID || "";
  console.log("orderfulldataR", orderfulldataR);
  console.log("bill_id", bill_id);

  const shippingFinalData = useSelector(
    (state) => state.confirmAddress?.confimationShippingData
  );
  const confirmationProductDetails = productDetails || shippingFinalData?.productDetails;

  // Handle browser back button: navigate to previous page (view-cart if from cart, product view if from buy now)
  useEffect(() => {
    const statePreviousPage = location.state?.previousPage;
    const isCart = Boolean(
      isFromViewCart ||
      location.state?.checkout_source === "CART" ||
      location.state?.checkoutSource === "cart" ||
      orderfulldataR?.checkout_source === "CART" ||
      shippingFinalData?.checkout_source === "CART" ||
      (typeof window !== "undefined" && window.sessionStorage.getItem("confirmation_is_cart") === "true") ||
      (typeof window !== "undefined" && window.sessionStorage.getItem("last_checkout_source") === "cart")
    );

    const storedPreviousPage =
      typeof window !== "undefined"
        ? window.sessionStorage.getItem("confirmation_previous_page")
        : null;

    const storedProductUrl =
      typeof window !== "undefined"
        ? window.sessionStorage.getItem("confirmation_product_url") || window.sessionStorage.getItem("last_product_url")
        : null;

    const fallbackProductUrl =
      confirmationProductDetails?.product_url ||
      (confirmationProductDetails?.product_slug && confirmationProductDetails?.product_id
        ? `/products/${confirmationProductDetails.product_slug}/${confirmationProductDetails.product_id}`
        : confirmationProductDetails?.slug && confirmationProductDetails?.id
          ? `/products/${confirmationProductDetails.slug}/${confirmationProductDetails.id}`
          : confirmationProductDetails?.product_id
            ? `/products/item/${confirmationProductDetails.product_id}`
            : null);

    const resolvedPreviousPage = isCart
      ? `/view-cart`
      : (statePreviousPage || storedPreviousPage || storedProductUrl || fallbackProductUrl || `/`);

    if (typeof window !== "undefined") {
      window.history.pushState({ page: "order-confirmation" }, "", window.location.href);

      const handlePopState = () => {
        navigate(resolvedPreviousPage, { replace: true });
      };

      window.addEventListener("popstate", handlePopState);
      return () => {
        window.removeEventListener("popstate", handlePopState);
      };
    }
  }, [
    isFromViewCart,
    location.state,
    shopSlug,
    confirmationProductDetails,
    orderfulldataR,
    shippingFinalData,
    navigate,
  ]);

  const currentDate = new Date();
  const formattedDate = currentDate.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "2-digit",
  });

  const ShippingDetails = [
    {
      timePlaced: formattedDate,
      orderNum: bill_id,
    },
  ];

  const theme = useTheme();
  const successColor = theme.palette.success?.main || "#22C55E";
  const justForYouProducts = useState(false);
  console.log("shippingFinalData", shippingFinalData);

  const shippingData = useSelector(
    (state) => state.confirmAddress?.confimationShippingData?.shipping
  ) || location.state?.shipping;
  console.log("shippingData", shippingData);

  const shipping_method = useSelector(
    (state) => state.confirmAddress?.confimationShippingData?.shipping_method
  );
  console.log("shipping_method", shipping_method);

  const displayedjustForYou = justForYouProducts
    ? PRODUCT_DATA
    : PRODUCT_DATA.slice(0, 10);

  const isSmall = useMediaQuery("(max-width: 375px)");
  const isMedium = useMediaQuery("(min-width: 376px) and (max-width: 1199px)");
  const isLarge = useMediaQuery("(min-width: 1200px) and (max-width: 1999px)");
  const isExtraLarge = useMediaQuery("(min-width: 2000px)");
  console.log("TTTTTT", shopSlug);

  const handlePrintReceipt = () => {
    const storeName =
      themeConfig?.brandName ||
      shopSlug ||
      "Marketplace Store";

    const storeLogo =
      themeConfig?.shopLogo ||
      themeConfig?.logo ||
      (themeConfig?.logoUrl ? themeConfig.logoUrl : "");

    const orderNumber =
      bill_id ||
      orderfulldataR?.bill_ID ||
      orderfulldataR?.order_id ||
      location.state?.orderResponse?.order_id ||
      location.state?.orderResponse?.orderNumber ||
      location.state?.orderResponse?.order_number ||
      "ORD-" + (userAllDetails?.id ? `${userAllDetails.id}-` : "") + Math.floor(100000 + Math.random() * 900000);

    const fulfillment =
      shipping_method === "PICK_UP" ? "Store Pickup" : "Standard Delivery";

    const normalizedItems = normalizeOrderItems({
      productDetails: confirmationProductDetails,
      reduxSelectedItems,
      reduxOrderData,
      orderfulldataR,
      fallbackQuantity: itemsQuantity,
      fallbackPrice: itemsPrice,
    });

    const customerAddress =
      [
        shippingData?.address,
        shippingData?.city,
        shippingData?.zip_code,
        shippingData?.country,
      ]
        .filter(Boolean)
        .join(", ") || "-";

    const customerPhone = shippingData?.contact_phone
      ? (String(shippingData.contact_phone).startsWith("+")
        ? shippingData.contact_phone
        : `+94 ${shippingData.contact_phone}`)
      : (userAllDetails?.phone || "-");

    printReceipt({
      displayCurrency,
      storeName,
      storeLogo,
      storeLogoRadius: themeConfig?.logoRadius || undefined,
      orderNumber,
      orderDate: formattedDate,
      orderTime: currentDate.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
      }),
      fulfillmentMethod: fulfillment,
      paymentMethod: orderfulldataR?.payment_method || "Paid & Confirmed",
      customer: {
        name: shippingData?.contact_name || userAllDetails?.name || "Customer",
        phone: customerPhone,
        email: shippingData?.email || userAllDetails?.email || location.state?.email || "",
        address: customerAddress,
      },
      items: normalizedItems,
      pricing: {
        itemsQuantity,
        itemsPrice,
        tax: totalTax,
        shippingCost: shipping_method === "PICK_UP" ? 0 : shippingCost,
        discount,
        orderTotal,
      },
    });
  };

  if (!location.state || !shippingData) {
    return <Typography>Loading order data...</Typography>;
  }

  const getPageLimit = () => {
    if (isSmall) return 4; // 320px to 375px
    if (isMedium) return 4; // 376px to 1199px
    if (isLarge) return 6; // 1200px to 1499px
    if (isExtraLarge) return 6; // 1500px and forward
    return 1; // Default limit
  };

  return (
    <Box>
      <Box sx={{ p: { md: 3 }, mx: "auto" }}>
        {/* Header */}
        <Box
          sx={{
            display: "flex",
            flexDirection: "row",
            color: theme.palette.primary.main,
            alignItems: "center",
            gap: 2,
          }}
        >
          <CheckCircleOutlineIcon sx={{ fontSize: { xs: 30, md: 45 }, color: successColor, flexShrink: 0 }} />
          <Typography
            variant="h4"
            mt={0.5}
            sx={{ fontSize: { xs: 15, md: 20 }, flexWrap: "noWrap" }}
          >
            YOUR ORDER WAS PLACED SUCCESSFULLY
          </Typography>
        </Box>
        <Typography variant="body1" color="textSecondary" ml={1}>
          Check your email for your order confirmation.
        </Typography>

        {shipping_method === "PICK_UP" ? (
          <Grid container spacing={4} mt={0}>
            {/* Left Section */}
            <Grid item xs={12}>
              <Typography variant="h3" fontWeight="bold" mb={2}>
                Confirmation
              </Typography>
              <Typography variant="h6" fontWeight="bold" mb={2}>
                <Box display="flex" alignItems="center">
                  Order Information <LocalMallOutlined sx={{ ml: 1 }} />
                </Box>
              </Typography>
              <Grid container spacing={4}>
                <Grid item xs={12} md={7}>
                  <Pick_Up2
                    productDetails={confirmationProductDetails}
                    isFromViewCart={isFromViewCart}
                  />
                </Grid>

                <Grid item xs={12} md={5}>
                  <Grid container direction="column" spacing={3}>
                    <Grid item xs={12}>
                      <PaymentSummarySection
                        itemsQuantity={itemsQuantity}
                        itemsPrice={itemsPrice}
                        totalTax={totalTax}
                        shippingCost={shippingCost}
                        discount={discount}
                        orderTotal={orderTotal}
                        onPrintReceipt={handlePrintReceipt}
                        theme={theme}
                      />
                    </Grid>

                    {/* Order Details */}
                    <Grid item xs={12}>
                      <Box
                        sx={{
                          backgroundColor: "#ffffff",
                          border: "1px solid #e2e8f0",
                          borderRadius: "12px",
                          p: { xs: 2.5, md: 3 },
                          boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
                        }}
                      >
                        <Typography variant="subtitle1" fontWeight="bold" mb={2} color="textSecondary">
                          Order Details
                        </Typography>
                        {ShippingDetails.map((details) => (
                          <Grid container key={details.timePlaced} spacing={1.5}>
                            <Grid item xs={6}>
                              <Typography variant="body2" color="textSecondary" fontWeight={600} mb={1}>
                                Date Placed
                              </Typography>
                              <Typography variant="body2" color="textSecondary" fontWeight={600} mb={1}>
                                Order Number
                              </Typography>
                              <Typography variant="body2" color="textSecondary" fontWeight={600}>
                                Total
                              </Typography>
                            </Grid>
                            <Grid item xs={6} textAlign="right">
                              <Typography variant="body2" color="textPrimary" mb={1}>
                                {details.timePlaced}
                              </Typography>
                              <Typography variant="body2" color="textPrimary" mb={1}>
                                {details.orderNum || "-"}
                              </Typography>
                              <Typography variant="body2" fontWeight="bold" color="textPrimary">
                                {formatPrice(orderTotal)}
                              </Typography>
                            </Grid>
                          </Grid>
                        ))}
                      </Box>
                    </Grid>
                  </Grid>
                </Grid>
              </Grid>
            </Grid>
          </Grid>
        ) : (
          <Grid container spacing={4} mt={-2}>
            {/* Left Section */}
            <Grid item xs={12} md={8}>
              <Typography variant="h6" fontWeight="bold" mb={1}>
                <Box display="flex" alignItems="center">
                  Order Information <LocalMallOutlined sx={{ ml: 1 }} />
                </Box>
              </Typography>
              <Typography variant="subtitle1" fontWeight="bold" mb={1} color="textSecondary">
                Shipping Details
              </Typography>
              <Grid container spacing={1}>
                <Grid item xs={12} md={6}>
                  <Typography variant="body1" color="textPrimary" fontWeight={600}>
                    {shippingData.contact_name}
                  </Typography>
                  <Typography variant="body1" color="textPrimary">
                    {shippingData.address && `${shippingData.address}, `} {shippingData.city && `${shippingData.city},`}
                  </Typography>
                  <Typography variant="body1" color="textPrimary">
                    {shippingData.zip_code && `${shippingData.zip_code},`}
                  </Typography>
                  <Typography variant="body1" color="textPrimary">
                    {shippingData.country}.
                  </Typography>
                  <Typography variant="body1" color="textPrimary">
                    {shippingData.contact_phone?.startsWith("+")
                      ? shippingData.contact_phone
                      : `+94 ${shippingData.contact_phone}`}
                  </Typography>
                </Grid>

                {ShippingDetails.map((details) => (
                  <React.Fragment key={details.timePlaced}>
                    <Grid item xs={5} md={2}>
                      <Typography
                        variant="body2"
                        color="textSecondary"
                        sx={{ fontWeight: 600, mb: 1 }}
                      >
                        Order Date
                      </Typography>
                      <Typography
                        variant="body2"
                        color="textSecondary"
                        sx={{ fontWeight: 600, mb: 1 }}
                      >
                        Order Number
                      </Typography>
                      <Typography
                        variant="body2"
                        color="textSecondary"
                        sx={{ fontWeight: 600 }}
                      >
                        Total
                      </Typography>
                    </Grid>
                    <Grid item xs={7} md={4} textAlign="left">
                      <Typography
                        variant="body2"
                        color="textPrimary"
                        sx={{ mb: 1 }}
                      >
                        {details.timePlaced}
                      </Typography>
                      <Typography
                        variant="body2"
                        color="textPrimary"
                        sx={{ mb: 1 }}
                      >
                        {details.orderNum || "-"}
                      </Typography>
                      <Typography variant="subtitle2" color="textPrimary" fontWeight="bold">
                        {formatPrice(orderTotal)}
                      </Typography>
                    </Grid>
                  </React.Fragment>
                ))}
              </Grid>
            </Grid>

            {/* Right Section */}
            <Grid item xs={12} md={4}>
              <PaymentSummarySection
                itemsQuantity={itemsQuantity}
                itemsPrice={itemsPrice}
                totalTax={totalTax}
                shippingCost={shippingCost}
                discount={discount}
                orderTotal={orderTotal}
                onPrintReceipt={handlePrintReceipt}
                theme={theme}
              />
            </Grid>
          </Grid>
        )}

        <Box
          sx={{
            marginTop: 10,
            marginBottom: 2,
          }}
        >
          <ProductContainer
            title="RECOMMENDED PRODUCTS"
            type="RECOMMENDED_PRODUCTS"
            limit={getPageLimit()}
            smallMedium={6}
            medium={3}
            large={2}
            extraLarge={2}
            viewAllLink={`/view-all/${"RECOMMENDED_PRODUCTS"}`}
          />
        </Box>
      </Box>
    </Box>
  );
};

export default OrderConfirmation;
