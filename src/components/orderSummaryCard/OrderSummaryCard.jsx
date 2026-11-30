import CurrencyBreakdown from "../pricing/CurrencyBreakdown.jsx";
import { post } from '../../lib/api/apiManager.js';
import { useShopCurrency } from "@/hooks/useShopCurrency.js";
import OrderService from "../../service/createOrder/OrderService.js";

import {
  Box,
  Button,
  Card,
  Checkbox,
  Chip,
  CircularProgress,
  Divider,
  FormControlLabel,
  Grid,
  InputAdornment,
  Link,
  Paper,
  TextField,
  Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import { CreditCard } from "lucide-react";
import LocalOfferOutlinedIcon from "@mui/icons-material/LocalOfferOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
// import { useSelector } from "react-redux";
import { useLocation, useNavigate } from "@/lib/router";
import Swal from "sweetalert2"; // Import SweetAlert2
import calculateDiscountedPrice from "../../utils/discount.js";
import { useDispatch, useSelector } from "react-redux";
import { setShippingData } from "../../features/buyNowSlice.js";
import calculateTaxAmount from "../../utils/taxAmount.js";
import calculateDiscount from "../../utils/discountAmount.js";
import { useTheme } from "@emotion/react";
import { useThemeConfig } from "../../context/themeHooks.js";
import { useEffect, useMemo, useRef, useState } from "react";
import { useCart } from "../../utils/CartProvider.jsx";
import PuzzleCaptcha from "../captcha/PuzzleCaptcha.jsx";
import AuthService from "../../service/auth/AuthService.js";
import PaymentModal from "./PaymentMethod.jsx";
import PromotionService from "../../service/promotion/promotionService.js";
import { clearGuestToken, getGuestToken, saveGuestToken } from "../../utils/guestSession.js";
import { useCurrentShopSlug } from "../../utils/shopUtils.js";

const DEFAULT_LOCATION = {
  district: "Colombo",
  district_id: "5",
  city: "Colombo 03",
  city_id: "1838",
};

const getAuthCheckPayload = (response) => {
  const payload = response?.data ?? response ?? {};
  return payload?.data && typeof payload.data === "object"
    ? payload.data
    : payload;
};

const getAuthCheckUserId = (payload) =>
  payload?.user_id ||
  payload?.userId ||
  payload?.customer_id ||
  payload?.customerId ||
  payload?.id ||
  payload?.user?.id ||
  payload?.customer?.id ||
  payload?.account?.id ||
  null;

const getAuthCheckGuestToken = (payload) =>
  payload?.guest_token ||
  payload?.guestToken ||
  payload?.token ||
  payload?.guest?.guest_token ||
  payload?.guest?.guestToken ||
  payload?.guest?.token ||
  payload?.account?.guest_token ||
  payload?.account?.guestToken ||
  null;

const isTruthyFlag = (value) =>
  value === true ||
  value === 1 ||
  ["1", "true", "y", "yes"].includes(String(value).trim().toLowerCase());

const getAuthCheckAccountType = (payload) => {
  const isGuestAccount = isTruthyFlag(
    payload?.is_guest_account ??
    payload?.isGuestAccount ??
    payload?.guest_account ??
    payload?.isGuest ??
    payload?.account?.is_guest_account ??
    payload?.account?.isGuestAccount
  );

  const isUserAccount = isTruthyFlag(
    payload?.is_user_account ??
    payload?.isUserAccount ??
    payload?.user_account ??
    payload?.isUser ??
    payload?.account?.is_user_account ??
    payload?.account?.isUserAccount
  );

  return { isGuestAccount, isUserAccount };
};

function OrderSummaryCard({ formRef, deliveryOption, checkoutData, isFromViewCart, orderDetails: orderDetailsProp }) {
  const configuredCurrency = useShopCurrency();
  const [serverQuote, setServerQuote] = useState(null);
  const [quoteError, setQuoteError] = useState('');
  const currency = serverQuote?.currency || configuredCurrency;
  const formRef_captcha = useRef({});
  // const formRef_Radio = useRef({});
  const { fetchCartDetails } = useCart();
  const theme = useTheme();
  const { themeConfig } = useThemeConfig();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const shopSlug = useCurrentShopSlug();
  const { user: userAllDetails } = useSelector((state) => state.user);
  const location = useLocation(); // Use location to determine the current route


  // Dynamic Theme Colors resolved from theme API configuration
  const primaryColor =
    themeConfig?.colors?.primary?.main ||
    themeConfig?.selectedPalette?.primary ||
    theme?.palette?.primary?.main ||
    "#4577C6";
  const primaryDarkColor =
    themeConfig?.colors?.primary?.dark ||
    theme?.palette?.primary?.dark ||
    primaryColor;
  const secondaryColor =
    themeConfig?.colors?.secondary?.main ||
    themeConfig?.selectedPalette?.secondary ||
    theme?.palette?.secondary?.main ||
    "#D9E3F3";
  const themeBorderColor =
    themeConfig?.colors?.border ||
    "rgba(0, 0, 0, 0.12)";
  const [resetCaptcha, setResetCaptcha] = useState(false);
  const [isCaptchaSolved, setIsCaptchaSolved] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [isChecked, setIsChecked] = useState(false);
  const [shippingId, setShippingId] = useState(null);
  const [completeAddress, setCompleteAddress] = useState("");
  const [isAddressLoaded, setIsAddressLoaded] = useState(false);

  const handleCheckboxChange = (event) => {
    setIsChecked(event.target.checked);
  };
  const [confirmationDataState, setConfirmationDataState] = useState(null);

  const [promoCodeInput, setPromoCodeInput] = useState("");
  const [appliedOffer, setAppliedOffer] = useState(null);
  const [promoLoading, setPromoLoading] = useState(false);
  const [promoError, setPromoError] = useState("");
  const [promoSuccess, setPromoSuccess] = useState("");

  const buyNowOrderData = useSelector((state) => state.buyNow?.orderData);
  const checkoutState = useSelector((state) => state.checkout);
  const checkoutSelectedItems = useSelector((state) => state.checkout?.selectedItems);

  const isCartCheckout = Boolean(
    isFromViewCart ||
    orderDetailsProp?.checkoutSource === "cart" ||
    orderDetailsProp?.checkout_source === "CART" ||
    checkoutData?.checkoutSource === "cart" ||
    checkoutData?.checkout_source === "CART" ||
    checkoutState?.checkoutSource === "cart" ||
    checkoutState?.checkout_source === "CART"
  );

  const orderData = isCartCheckout
    ? orderDetailsProp || checkoutData || checkoutState
    : orderDetailsProp || buyNowOrderData;
  console.log(" checkout : ", orderData);

  // const shippingData = useSelector((state) => state.buyNow?.shippingData);
  const shippingData = formRef.current?.shippingData || {};
  const cartAddress = useSelector((state) => state.confirmAddress.shippingData);

  console.log("order data in product view : ", orderData);

  //const cartData = useSelector((state) => state.checkout?.cartData);
  const cartData = isCartCheckout
    ? checkoutData?.selectedItems || orderData?.selectedItems || checkoutSelectedItems || []
    : [];
  console.log("cart data  dhbhdh: ", cartData);

  // const subTotal = useSelector((state) => state.checkout?.subtotal);
  // const savings = useSelector((state) => state.checkout?.savings);
  // const shipping = useSelector((state) => state.checkout?.shippingCost);
  // const total = useSelector((state) => state.checkout?.total);
  // const quantity = useSelector((state) => state.checkout?.quantity);
  const shippingDataR = useSelector(
    (state) => state.buyNow?.shippingData?.billing
  );

  const shippingAddressForm = useSelector(
    (state) => state.buyNow.shippingFormData?.data.shipping
  );
  console.log("shippingAddressForm dhhddhdhdklsks : ", shippingAddressForm);

  //console.log("user check adsfg", shippingData);
  console.log("user check order data", orderData);
  console.log("redux in shipping data : ", shippingDataR);

  // Remove duplicate isFromViewCart and checkoutData - use the props instead
  console.log("OrderSummaryCard - isFromViewCart prop:", isFromViewCart);
  console.log("OrderSummaryCard - checkoutData prop:", checkoutData);

  const discountedPrice = calculateDiscount(
    Number(orderData?.unitPrice) * Number(orderData?.quantity),
    orderData?.discount_type,
    Number(orderData?.discount),
    Number(orderData?.quantity)
  );

  const taxAmount = calculateTaxAmount(
    Number(orderData?.unitPrice) * Number(orderData?.quantity),
    orderData?.tax_type,
    Number(orderData?.tax),
    orderData?.tax_model
  );

  const shipping = orderData?.isMultiplyQty
    ? Number(orderData?.shipping_cost) * Number(orderData?.quantity)
    : Number(orderData?.shipping_cost);

  const itemsQuantity = isCartCheckout
    ? checkoutData?.quantity || 0
    : Number(orderData?.quantity) || 1;
  const itemsPrice = serverQuote ? Number(serverQuote.subtotal) : isCartCheckout
    ? checkoutData?.subtotal || 0
    : Number(orderData?.unitPrice) * Number(orderData?.quantity);
  const shippingCost = serverQuote ? Number(serverQuote.shipping) : isCartCheckout
    ? checkoutData?.shippingCost || 0
    : shipping || 0;
  const isProcessingFee = serverQuote ? Number(serverQuote.processing_fee) > 0 : isCartCheckout
    ? Boolean(checkoutData?.is_processing_fee ?? checkoutData?.isProcessingFee ?? orderData?.is_processing_fee ?? orderData?.isProcessingFee)
    : Boolean(orderData?.is_processing_fee ?? orderData?.isProcessingFee);
  const processingFee = serverQuote ? Number(serverQuote.processing_fee) : isProcessingFee
    ? (isCartCheckout
      ? Number(checkoutData?.processing_fee ?? checkoutData?.processingFee ?? orderData?.processing_fee ?? orderData?.processingFee ?? 0)
      : Number(orderData?.processing_fee ?? orderData?.processingFee ?? 0))
    : 0;
  const processingFeeName = orderData?.processing_fee_name || checkoutData?.processing_fee_name || "Processing Fee";
  const discount = serverQuote ? Number(serverQuote.discount) : isCartCheckout
    ? checkoutData?.savings || 0
    : discountedPrice || 0;
  const totalTax = serverQuote ? Number(serverQuote.tax) : isCartCheckout ? checkoutData?.tax || 0 : taxAmount || 0;
  const baseOrderTotal = serverQuote ? Number(serverQuote.total) + Number(serverQuote.order_discount) : isCartCheckout
    ? checkoutData?.total || 0
    : deliveryOption === "delivery" || orderData?.deliveryType === "delivery"
      ? itemsPrice + shippingCost + totalTax + processingFee - discount
      : itemsPrice + totalTax + processingFee - discount;

  const promoDiscountAmount = serverQuote ? Number(serverQuote.order_discount) : appliedOffer ? Number(appliedOffer.discount_amount || 0) : 0;
  const orderTotal = Math.max(0, baseOrderTotal - promoDiscountAmount);
  const totalDiscount = discount + promoDiscountAmount;

  console.log("Redux Data", cartData);

  const product = isCartCheckout
    ? cartData?.map((item) => ({
      product_id: item.product?.id || item.product_id || item.productId || item.id,
      variation_id: item.productAttributeCombination?.id || item.variation_id || item.variationId || 0,
      qty: Number(item.quantity ?? item.qty ?? 1),
    }))
    : orderData
      ? [
        {
          product_id: orderData.product_id || orderData.id || orderData.productId,
          variation_id: orderData.variation_id || orderData.variationId || orderData.productAttributeCombination?.id || 0,
          qty: Number(orderData.quantity ?? orderData.qty ?? 1),
        },
      ]
      : [];

  const orderItemsForValidation = useMemo(() => {
    return (product || []).filter((p) => Boolean(p.product_id));
  }, [product]);

  const quoteShippingMethod = ['pick up', 'pickup'].includes(deliveryOption) || ['pick up', 'pickup'].includes(orderData?.deliveryType) ? 'PICK_UP' : 'DELIVERY';
  const quoteRequestKey = JSON.stringify({ shop_slug: shopSlug, product, shipping_method: quoteShippingMethod, offer_code: appliedOffer?.code || null });
  useEffect(() => {
    let active = true;
    setServerQuote(null);
    setQuoteError('');
    const input = JSON.parse(quoteRequestKey);
    if (!input.shop_slug || !input.product?.length) return;
    post({ path: '/orders/quote', requestBody: input, auth: false })
      .then(response => { if (active) setServerQuote(response.data); })
      .catch(error => { if (active) setQuoteError(error.message || 'Unable to calculate checkout.'); });
    return () => { active = false; };
  }, [quoteRequestKey]);

  const handleApplyPromoCode = async (overrideCode) => {
    const codeToApply = (typeof overrideCode === "string" ? overrideCode : promoCodeInput).trim();
    if (!codeToApply) {
      setPromoError("Please enter a promo code.");
      setPromoSuccess("");
      return;
    }

    if (!orderItemsForValidation || orderItemsForValidation.length === 0) {
      setPromoError("No eligible items found in the order.");
      setPromoSuccess("");
      return;
    }

    setPromoLoading(true);
    setPromoError("");
    setPromoSuccess("");

    try {
      const response = await PromotionService.validateOfferCode({
        code: codeToApply,
        items: orderItemsForValidation,
      });

      const offerResult = response?.data && typeof response.data === "object" && "valid" in response.data
        ? response.data
        : (response?.data?.data || response?.data || response);

      if (offerResult?.valid) {
        setAppliedOffer(offerResult);
        setPromoSuccess(
          offerResult.offer_title
            ? `Offer "${offerResult.offer_title}" applied successfully!`
            : "Promo code applied successfully!"
        );
        setPromoError("");
      } else {
        setAppliedOffer(null);
        setPromoError(offerResult?.message || "Invalid or inapplicable promo code.");
        setPromoSuccess("");
      }
    } catch (error) {
      let errorMsg =
        error?.response?.data?.message ||
        error?.message ||
        error?.details?.message ||
        "Failed to validate promo code.";
      if (Array.isArray(errorMsg)) {
        errorMsg = errorMsg.join(", ");
      } else if (typeof errorMsg === "object") {
        errorMsg = JSON.stringify(errorMsg);
      }
      setAppliedOffer(null);
      setPromoError(errorMsg);
      setPromoSuccess("");
    } finally {
      setPromoLoading(false);
    }
  };

  const handleRemovePromoCode = () => {
    setAppliedOffer(null);
    setPromoCodeInput("");
    setPromoError("");
    setPromoSuccess("");
  };

  const handlePromoPaste = (e) => {
    const pastedText = e.clipboardData?.getData("text")?.trim();
    if (pastedText) {
      setPromoCodeInput(pastedText);
      handleApplyPromoCode(pastedText);
    }
  };

  const handlePromoKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleApplyPromoCode();
    }
  };

  useEffect(() => {
    if (appliedOffer && orderItemsForValidation.length === 0) {
      setAppliedOffer(null);
      setPromoSuccess("");
    }
  }, [appliedOffer, orderItemsForValidation]);
  const productDetailsForConfirmation = isCartCheckout ? cartData : orderData;
  const isGuestCheckout = !userAllDetails?.id;

  const getShippingDetails = () => {
    const shippingData = formRef.current?.shippingData || {};
    console.log("shipping form data in order summery1 : ", shippingData);
    const isPickup =
      deliveryOption === "pick up" ||
      deliveryOption === "pickup" ||
      orderData?.deliveryType === "pickup" ||
      orderData?.deliveryType === "pick up";

    return {
      contact_name:
        cartAddress?.shipping?.f_name ||
        shippingData?.f_name ||
        userAllDetails?.name ||
        shippingAddressForm?.contact_name ||
        completeAddress?.shipping?.contact_name ||
        "",
      contact_phone:
        cartAddress?.shipping?.phone_number ||
        shippingData?.phone_number ||
        userAllDetails?.phone ||
        shippingAddressForm?.contact_phone ||
        completeAddress?.shipping?.contact_phone ||
        "",
      email:
        cartAddress?.shipping?.email ||
        shippingData?.email ||
        userAllDetails?.email ||
        shippingAddressForm?.email ||
        completeAddress?.shipping?.email ||
        "",
      address_type:
        shippingData?.address_type ||
        shippingAddressForm?.address_type ||
        "Home",
      country:
        shippingData?.country ||
        userAllDetails?.country ||
        shippingAddressForm?.country ||
        "Srilanka",
      district:
        cartAddress?.shipping?.district ||
        shippingData?.district ||
        shippingAddressForm?.district ||
        completeAddress?.shipping?.district ||
        DEFAULT_LOCATION.district,
      district_id:
        cartAddress?.shipping?.district_id ||
        shippingData?.district_id ||
        shippingAddressForm?.district_id ||
        completeAddress?.shipping?.district_id ||
        DEFAULT_LOCATION.district_id,
      city:
        cartAddress?.shipping?.city ||
        shippingData?.city ||
        shippingAddressForm?.city ||
        completeAddress?.shipping?.city ||
        DEFAULT_LOCATION.city,
      city_id:
        cartAddress?.shipping?.city_id ||
        shippingData?.city_id ||
        shippingAddressForm?.city_id ||
        completeAddress?.shipping?.city_id ||
        DEFAULT_LOCATION.city_id,
      zip_code:
        cartAddress?.shipping?.zip_code ||
        shippingData?.zip_code ||
        shippingAddressForm?.zip_code ||
        completeAddress?.shipping?.zip_code ||
        (isPickup ? "10000" : ""),
      address:
        cartAddress?.shipping?.address ||
        shippingData?.address ||
        shippingAddressForm?.address ||
        completeAddress?.shipping?.address ||
        (isPickup ? "Store Pick Up" : ""),
    };
  };

  const getBillingDetails = () => {
    const billingData = formRef.current?.billingData || {};
    const shippingData = formRef.current?.shippingData || {};
    console.log("billing data in order summery : ", billingData);
    const isPickup =
      deliveryOption === "pick up" ||
      deliveryOption === "pickup" ||
      orderData?.deliveryType === "pickup" ||
      orderData?.deliveryType === "pick up";

    return {
      contact_name:
        cartAddress?.billing?.f_name ||
        userAllDetails?.name ||
        billingData?.f_name ||
        shippingData?.f_name ||
        cartAddress?.shipping?.f_name ||
        completeAddress?.billing?.contact_name ||
        "",
      contact_phone:
        cartAddress?.billing?.phone_number ||
        billingData?.phone_number ||
        userAllDetails?.phone ||
        shippingData?.phone_number ||
        cartAddress?.shipping?.phone_number ||
        completeAddress?.billing?.contact_phone ||
        "",
      email:
        cartAddress?.billing?.email ||
        billingData?.email ||
        userAllDetails?.email ||
        shippingData?.email ||
        cartAddress?.shipping?.email ||
        completeAddress?.billing?.email ||
        "",
      address_type: "Home",
      country: "Sri Lanka",
      district:
        cartAddress?.billing?.district ||
        billingData?.district ||
        shippingData?.district ||
        completeAddress?.billing?.district ||
        DEFAULT_LOCATION.district,
      district_id:
        cartAddress?.billing?.district_id ||
        billingData?.district_id ||
        shippingData?.district_id ||
        completeAddress?.billing?.district_id ||
        DEFAULT_LOCATION.district_id,
      city:
        cartAddress?.billing?.city ||
        billingData?.city ||
        shippingData?.city ||
        completeAddress?.billing?.city ||
        DEFAULT_LOCATION.city,
      city_id:
        cartAddress?.billing?.city_id ||
        billingData?.city_id ||
        shippingData?.city_id ||
        completeAddress?.billing?.city_id ||
        DEFAULT_LOCATION.city_id,
      zip_code:
        cartAddress?.billing?.zip_code ||
        billingData?.zip_code ||
        shippingData?.zip_code ||
        cartAddress?.shipping?.zip_code ||
        completeAddress?.billing?.zip_code ||
        (isPickup ? "10000" : ""),
      address:
        cartAddress?.billing?.address ||
        billingData?.address ||
        shippingData?.address ||
        cartAddress?.shipping?.address ||
        completeAddress?.billing?.address ||
        (isPickup ? "Store Pick Up" : ""),
    };
  };

  console.log("user details for check : dcdcbd", userAllDetails);

  // SweetAlert2 Toast Configuration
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

  const initialUserId = shippingAddressForm;

  console.log("initial user id dgffj : ", initialUserId);

  const [isDefault, setIsDefault] = useState("N");

  const sweetAlert = () => {
    return new Promise((resolve) => {
      const swalWithBootstrapButtons = Swal.mixin({
        customClass: {
          confirmButton: theme.palette.primary.light || "btn btn-success",
          cancelButton: theme.palette.error.light,
        },
        buttonsStyling: true,
      });

      swalWithBootstrapButtons
        .fire({
          title: "Save Address",
          text: "Do you want to save this as your default shipping address?",
          icon: "question",
          showCancelButton: true,
          confirmButtonColor: theme.palette.success.main,
          cancelButtonColor: theme.palette.error.main,
          confirmButtonText: "Yes, save it!",
          cancelButtonText: "No, skip",
          reverseButtons: true,
        })
        .then((result) => {
          if (result.isConfirmed) {
            // swalWithBootstrapButtons.fire({
            //   title: "Saved!",
            //   text: "Your shipping address has been set as the default.",
            //   icon: "success",
            // });
            Toast.fire({
              icon: "success",
              title: "Your shipping address has been saved",
            });
            setIsDefault("Y");
            resolve("Y");
          } else {
            // swalWithBootstrapButtons.fire({
            //   title: "Skipped",
            //   text: "Your shipping address has not been set as default.",
            //   icon: "info",
            // });
            Toast.fire({
              icon: "error",
              title: "Your shipping address has not been saved.",
            });
            setIsDefault("N");
            resolve("N");
          }
        });
    });
  };
  const sweetAlertAddress = () => {
    return new Promise((resolve) => {
      const swalWithBootstrapButtons = Swal.mixin({
        customClass: {
          confirmButton: theme.palette.primary.light || "btn btn-success",
          cancelButton: theme.palette.error.light,
        },
        buttonsStyling: true,
      });

      swalWithBootstrapButtons
        .fire({
          title: "Save Address",
          text: "Do you want to save this address?",
          icon: "question",
          showCancelButton: true,
          confirmButtonColor: theme.palette.success.main,
          cancelButtonColor: theme.palette.error.main,
          confirmButtonText: "Yes, save it!",
          cancelButtonText: "No, skip",
          reverseButtons: true,
        })
        .then((result) => {
          if (result.isConfirmed) {
            // swalWithBootstrapButtons.fire({
            //   title: "Saved!",
            //   text: "Your shipping address has been saved.",
            //   icon: "success",
            // });
            Toast.fire({
              icon: "success",
              title: "Your shipping address has been saved",
            });
            setIsDefault("Y");
            resolve("Y");
          } else {
            // swalWithBootstrapButtons.fire({
            //   title: "Skipped",
            //   text: "Your shipping address has not been saved.",
            //   icon: "info",
            // });
            Toast.fire({
              icon: "error",
              title: "Your shipping address has not been saved.",
            });
            setIsDefault("N");
            resolve("N");
          }
        });
    });
  };
  useEffect(() => {
    console.log("radio button", deliveryOption);
  }, [deliveryOption]);
  useEffect(() => {
    const fetchDefaultAddress = async () => {
      if (userAllDetails?.id && !isAddressLoaded) {
        try {
          const result = await OrderService.getDefaultAddress({
            user_id: userAllDetails?.id,
          });

          setCompleteAddress(result?.data);
          setShippingId(result?.data.shipping.id);
          setIsAddressLoaded(true);
        } catch (err) {
          setIsAddressLoaded(true);
        }
      }
    };

    fetchDefaultAddress();
  }, [userAllDetails?.id]);

  const handlePayment = async () => {
    if (!serverQuote || quoteError) {
      Toast.fire({ icon: 'error', title: quoteError || 'Please wait for the checkout total.' });
      return;
    }
    console.log("formRef data:", formRef);
    console.log("formRef summary:", formRef_captcha);
    const shippindDetails = getShippingDetails();
    const billingDetails = getBillingDetails();
    const checkoutPreferences = formRef.current?.checkoutPreferences || {};
    const customerDetails = {
      name: (
        shippindDetails?.contact_name ||
        billingDetails?.contact_name ||
        userAllDetails?.name ||
        ""
      ).trim(),
      email: (
        shippindDetails?.email ||
        billingDetails?.email ||
        userAllDetails?.email ||
        ""
      ).trim(),
      phone: String(
        shippindDetails?.contact_phone ||
        billingDetails?.contact_phone ||
        userAllDetails?.phone ||
        ""
      ).trim(),
    };

    if (isGuestCheckout) {
      if (!customerDetails.name || !customerDetails.email || !customerDetails.phone) {
        Toast.fire({
          icon: "error",
          title: "Please fill in your contact information (Full Name, Email, and Phone Number).",
        });
        return;
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(customerDetails.email)) {
        Toast.fire({
          icon: "error",
          title: "Please enter a valid email address.",
        });
        return;
      }
    }

    try {
      const loggedInUserId = userAllDetails?.id || null;
      const userTypeResponse = loggedInUserId
        ? null
        : await AuthService.getUserType(customerDetails);
      console.log("User Type Response:", userTypeResponse);
      const authCheckPayload = getAuthCheckPayload(userTypeResponse);
      console.log("Auth Check Payload:", authCheckPayload);
      const { isGuestAccount, isUserAccount } = getAuthCheckAccountType(authCheckPayload);
      const checkedUserId = loggedInUserId || getAuthCheckUserId(authCheckPayload);
      let guestToken = getAuthCheckGuestToken(authCheckPayload) || getGuestToken();
      let shouldUseUserAccount = Boolean(loggedInUserId) || (isUserAccount || (!isGuestAccount && Boolean(checkedUserId)));
      let shouldUseGuestAccount = !shouldUseUserAccount && (isGuestAccount || Boolean(guestToken));

      if (shouldUseUserAccount) {
        if (!checkedUserId) {
          const accountChoice = await Swal.fire({
            icon: "info",
            title: "You already have a user account",
            text: "Please log in to continue with your user account, or continue as a guest.",
            showCancelButton: true,
            confirmButtonText: "Continue as guest",
            cancelButtonText: "Go to login",
            reverseButtons: true,
            allowOutsideClick: false,
          });

          if (accountChoice.isDismissed) {
            navigate(`/login`);
            return;
          }

          if (!guestToken) {
            guestToken = getGuestToken();
          }
          if (!guestToken) {
            const guestUserResponse = await AuthService.createGuestUser(customerDetails);
            const guestUserPayload = getAuthCheckPayload(guestUserResponse);
            guestToken = getAuthCheckGuestToken(guestUserPayload);
          }
          shouldUseUserAccount = false;
          shouldUseGuestAccount = Boolean(guestToken);
        }
        if (shouldUseUserAccount) {
          clearGuestToken();
        }
      }

      if (shouldUseGuestAccount) {
        if (!guestToken) {
          guestToken = getGuestToken();
        }
        if (!guestToken) {
          const guestUserResponse = await AuthService.createGuestUser(customerDetails);
          const guestUserPayload = getAuthCheckPayload(guestUserResponse);
          guestToken = getAuthCheckGuestToken(guestUserPayload);
        }

        if (!guestToken) {
          Toast.fire({
            icon: "error",
            title: "Guest account token is missing. Please try again.",
          });
          return;
        }
        saveGuestToken(guestToken);
      } else if (!shouldUseUserAccount) {
        if (!guestToken) {
          guestToken = getGuestToken();
        }
        if (!guestToken) {
          const guestUserResponse = await AuthService.createGuestUser(customerDetails);
          const guestUserPayload = getAuthCheckPayload(guestUserResponse);
          guestToken = getAuthCheckGuestToken(guestUserPayload);
        }
        if (guestToken) {
          shouldUseGuestAccount = true;
          saveGuestToken(guestToken);
        } else {
          Toast.fire({
            icon: "error",
            title: "Unable to verify account type. Please try again.",
          });
          return;
        }
      }

      const isCaptchaValid = Boolean(
        isCaptchaSolved ||
        formRef_captcha.current?.isVerified ||
        formRef_captcha.current?.captcha === "VALIDATED" ||
        formRef_captcha.current?.captchaID === "PUZZLE_CAPTCHA"
      );

      if (!isCaptchaValid) {
        Toast.fire({
          icon: "error",
          title: "Please complete the puzzle verification before placing your order.",
        });
        return;
      }

      if (formRef_captcha.current) {
        formRef_captcha.current.isVerified = true;
        formRef_captcha.current.captcha = "VALIDATED";
        formRef_captcha.current.captchaID = "PUZZLE_CAPTCHA";
      }

      const response = await AuthService.getCaptchaValidate({
        captchaId: "PUZZLE_CAPTCHA",
        captchaText: "VALIDATED",
      });
      console.log("CAPTCHA Response:", response);
      if (response?.data === "VALIDATED" || response?.status === 200 || isCaptchaValid) {
        if (isChecked) {
          try {
            let defaultAddressValue = "N";
            let isAddressSave = isGuestCheckout && checkoutPreferences.saveInformation ? "Y" : "N";

            if (
              orderData?.deliveryType == "delivery" ||
              deliveryOption == "delivery"
            ) {
              if (shippindDetails?.address == "" || shippindDetails?.address == null || shippindDetails?.zip_code == "" || shippindDetails?.zip_code == null || shippindDetails?.district == null || shippindDetails?.city == null
                || billingDetails?.zip_code == "" || billingDetails?.zip_code == null
                // || billingDetails?.district == "" || billingDetails?.district == null || billingDetails?.city == "" || billingDetails?.city == null 
                || billingDetails?.address == "" || billingDetails?.address == null) {
                Toast.fire({
                  icon: "error",
                  title: "Please fill the required fields",
                });
                return;
              }

              if (!isGuestCheckout && !initialUserId) {
                defaultAddressValue = await sweetAlert();
                isAddressSave = defaultAddressValue;
              }

              if (!isGuestCheckout && formRef.current?.address_change && initialUserId) {
                isAddressSave = await sweetAlertAddress();
              }
            }

            const shippingMethod = quoteShippingMethod;

            const orderDetails = {
              shop_slug: shopSlug,
              quote_token: serverQuote.quote_token,
              user_id: shouldUseGuestAccount ? null : checkedUserId || null,
              guest_token: shouldUseGuestAccount ? guestToken : null,
              is_guest_account: shouldUseGuestAccount,
              is_user_account: shouldUseUserAccount,
              create_account: isGuestCheckout && checkoutPreferences.createAccount ? true : null,
              shipping_method: shippingMethod,
              is_default_address: defaultAddressValue,
              is_address_save: isAddressSave,
              product: product,
              productDetails: productDetailsForConfirmation,
              shipping: shippindDetails,
              billing: billingDetails,
              checkout_source: isCartCheckout ? "CART" : null,
              is_processing_fee: isProcessingFee,
              processing_fee: processingFee,
              coupon_code: appliedOffer?.code || null,
              offer_code: appliedOffer?.code || null,
              promo_discount: promoDiscountAmount,
              discount_amount: totalDiscount,
              order_total: orderTotal,
              orderTotal: orderTotal,
            };

            dispatch(setShippingData(orderDetails));

            const buyNowProductUrl =
              orderData?.product_url ||
              (orderData?.product_slug && orderData?.product_id
                ? `/products/${orderData.product_slug}/${orderData.product_id}`
                : orderData?.product_id
                  ? `/products/${orderData?.slug || "default-slug"}/${orderData.product_id}`
                  : null) ||
              (typeof window !== "undefined" ? window.sessionStorage.getItem("last_product_url") : null);

            const previousPage = isCartCheckout
              ? `/view-cart`
              : (buyNowProductUrl || (shopSlug ? `/` : "/"));

            if (typeof window !== "undefined") {
              window.sessionStorage.setItem("confirmation_is_cart", isCartCheckout ? "true" : "false");
              window.sessionStorage.setItem("confirmation_previous_page", previousPage);
              if (buyNowProductUrl) {
                window.sessionStorage.setItem("confirmation_product_url", buyNowProductUrl);
              }
            }

            const confirmationData = {
              itemsQuantity,
              itemsPrice,
              shippingCost,
              processingFee,
              isProcessingFee,
              totalTax,
              discount: totalDiscount,
              baseDiscount: discount,
              promoDiscount: promoDiscountAmount,
              appliedOffer: appliedOffer || null,
              couponCode: appliedOffer?.code || null,
              orderTotal,
              productDetails: productDetailsForConfirmation,
              isFromViewCart: isCartCheckout,
              checkout_source: isCartCheckout ? "CART" : "BUY_NOW",
              checkoutSource: isCartCheckout ? "cart" : "buy-now",
              previousPage,
              productUrl: buyNowProductUrl,
            };
            fetchCartDetails(userAllDetails?.id || null);

            setIsModalOpen(true);
            setConfirmationDataState(confirmationData);
          } catch (error) {
            if (error.status === 409 && error.details?.quote) {
              setServerQuote(error.details.quote);
              Toast.fire({ icon: 'info', title: 'Prices changed. Review the updated total and place the order again.' });
              return;
            }
            console.error("OrderService error:", error);
            setResetCaptcha(!resetCaptcha);
            Toast.fire({
              icon: "error",
              title:
                error.response?.data?.message || error.message ||
                "Create Order failed. Please try again.",
            });
          }
        }
      } else {
        console.log("error", response.status);

        throw new Error("Invalid CAPTCHA. Please try again.", response.status);
      }
    } catch (error) {
      console.error("Error during Create Order:", error);
      setResetCaptcha(!resetCaptcha);
      Toast.fire({
        icon: "error",
        title:
          error.response?.data?.message ||
          error.message ||
          "Create Order failed. Please try again.",
      });
    }
  };
  const handleModalClose = () => {
    setIsModalOpen(false);
  };

  const totalPrice =
    Number(orderData?.price) * Number(orderData?.quantity) +
    Number(orderData?.shipping_cost) +
    Number(orderData?.tax) -
    Number(orderData?.discount);

  return (
    <Card
      sx={{
        maxWidth: "500px",
        borderRadius: "12px",
        boxShadow: themeConfig.custom.shadow.z1,
        padding: "16px",
        margin: "0 auto",
        fontFamily: "'Roboto', sans-serif",
        border: `3px solid ${themeConfig.colors.border}`,
      }}
    >
      {quoteError && <Typography color="error" role="alert" sx={{ mb: 2 }}>{quoteError}</Typography>}
      {!serverQuote && !quoteError && <Typography role="status" sx={{ mb: 2 }}>Calculating checkout…</Typography>}
      <CurrencyBreakdown quote={serverQuote} />
      {/* Order Details */}
      <Grid container spacing={2} mb={2}>
        <Grid item xs={6}>
          <Typography fontWeight={500}>Items ({itemsQuantity})</Typography>
        </Grid>
        <Grid item xs={6} textAlign="right">
          <Typography fontWeight={500}>
            {currency}{" "}
            {itemsPrice.toLocaleString("en-US", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </Typography>
        </Grid>

        <Grid item xs={6}>
          <Typography fontWeight={500}>Tax</Typography>
        </Grid>
        <Grid item xs={6} textAlign="right">
          <Typography fontWeight={500}>
            {currency}{" "}
            {totalTax.toLocaleString("en-US", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </Typography>
        </Grid>

        <Grid item xs={6}>
          <Typography fontWeight={500}>Shipping</Typography>
        </Grid>
        <Grid item xs={6} textAlign="right">
          <Typography fontWeight={500}>
            {currency}{" "}
            {(deliveryOption === "delivery" ||
              orderData?.deliveryType === "delivery"
              ? shippingCost
              : 0
            ).toLocaleString("en-US", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </Typography>
        </Grid>

        {isProcessingFee && processingFee > 0 && (
          <>
            <Grid item xs={6}>
              <Typography fontWeight={500}>{processingFeeName}</Typography>
            </Grid>
            <Grid item xs={6} textAlign="right">
              <Typography fontWeight={500}>
                {currency}{" "}
                {processingFee.toLocaleString("en-US", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </Typography>
            </Grid>
          </>
        )}

        <Grid item xs={6}>
          <Typography fontWeight={500}>Discount</Typography>
        </Grid>
        <Grid item xs={6} textAlign="right">
          <Typography fontWeight={500} color="error">
            - {currency}{" "}
            {discount.toLocaleString("en-US", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </Typography>
        </Grid>

        {appliedOffer && promoDiscountAmount > 0 && (
          <>
            <Grid item xs={7}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
                <Typography fontWeight={600} sx={{ color: primaryColor, fontSize: "14px" }}>
                  Promo Discount
                </Typography>
                <Chip
                  label={appliedOffer.code}
                  size="small"
                  sx={{
                    height: "20px",
                    fontSize: "11px",
                    fontWeight: 700,
                    borderColor: alpha(primaryColor, 0.4),
                    color: primaryDarkColor,
                    backgroundColor: alpha(primaryColor, 0.1),
                    borderWidth: "1px",
                    borderStyle: "solid",
                  }}
                />
              </Box>
            </Grid>
            <Grid item xs={5} textAlign="right">
              <Typography fontWeight={700} sx={{ color: primaryColor }}>
                - {currency}{" "}
                {promoDiscountAmount.toLocaleString("en-US", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </Typography>
            </Grid>
          </>
        )}
      </Grid>

      {/* Promo Code Input / Applied Offer Banner */}
      <Box sx={{ mb: 2 }}>
        {!appliedOffer ? (
          <Box>
            <Box sx={{ display: "flex", gap: 1 }}>
              <TextField
                fullWidth
                size="small"
                placeholder="Enter Promo Code"
                value={promoCodeInput}
                onChange={(e) => {
                  setPromoCodeInput(e.target.value);
                  if (promoError) setPromoError("");
                }}
                onPaste={handlePromoPaste}
                onKeyDown={handlePromoKeyDown}
                disabled={promoLoading}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <LocalOfferOutlinedIcon sx={{ color: primaryColor, fontSize: 20 }} />
                    </InputAdornment>
                  ),
                }}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: "8px",
                    backgroundColor: themeConfig?.colors?.background?.neutral || "#f9fafb",
                    fontSize: "14px",
                    "& fieldset": {
                      borderColor: alpha(themeBorderColor || primaryColor, 0.3),
                    },
                    "&:hover fieldset": {
                      borderColor: primaryColor,
                    },
                    "&.Mui-focused fieldset": {
                      borderColor: primaryColor,
                      borderWidth: "2px",
                    },
                  },
                }}
              />
              <Button
                variant="contained"
                onClick={() => handleApplyPromoCode()}
                disabled={promoLoading || !promoCodeInput.trim()}
                sx={{
                  px: 2.5,
                  borderRadius: "8px",
                  fontWeight: 700,
                  textTransform: "none",
                  whiteSpace: "nowrap",
                  backgroundColor: primaryColor,
                  color: themeConfig?.colors?.background?.paper || "#FFFFFF",
                  boxShadow: `0 2px 8px ${alpha(primaryColor, 0.3)}`,
                  "&:hover": {
                    backgroundColor: primaryDarkColor,
                    boxShadow: `0 4px 12px ${alpha(primaryColor, 0.4)}`,
                  },
                  "&.Mui-disabled": {
                    backgroundColor: alpha(primaryColor, 0.25),
                    color: themeConfig?.colors?.background?.paper || "#FFFFFF",
                  },
                }}
              >
                {promoLoading ? <CircularProgress size={20} color="inherit" /> : "Apply"}
              </Button>
            </Box>
            {promoError && (
              <Typography variant="caption" color="error" sx={{ display: "block", mt: 0.75, fontWeight: 500 }}>
                {promoError}
              </Typography>
            )}
            {promoSuccess && (
              <Typography variant="caption" sx={{ display: "block", mt: 0.75, fontWeight: 600, color: primaryColor }}>
                {promoSuccess}
              </Typography>
            )}
          </Box>
        ) : (
          <Paper
            elevation={0}
            sx={{
              p: 1.5,
              borderRadius: "10px",
              backgroundColor: alpha(primaryColor, 0.08),
              border: `1.5px dashed ${alpha(primaryColor, 0.55)}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <CheckCircleOutlineIcon sx={{ color: primaryColor, fontSize: 22 }} />
              <Box>
                <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
                  <Typography variant="body2" sx={{ fontWeight: 800, color: primaryDarkColor }}>
                    {appliedOffer.code}
                  </Typography>
                  {appliedOffer.discount_value && (
                    <Chip
                      size="small"
                      label={
                        appliedOffer.discount_type === "PERCENT"
                          ? `${appliedOffer.discount_value}% OFF`
                          : `${currency} ${Number(appliedOffer.discount_value).toLocaleString()} OFF`
                      }
                      sx={{
                        height: "19px",
                        fontSize: "10px",
                        fontWeight: 800,
                        backgroundColor: primaryColor,
                        color: themeConfig?.colors?.background?.paper || "#FFFFFF",
                      }}
                    />
                  )}
                </Box>
                {appliedOffer.offer_title && (
                  <Typography
                    variant="caption"
                    sx={{ color: themeConfig?.colors?.text?.secondary || "text.secondary", display: "block", fontWeight: 500 }}
                  >
                    {appliedOffer.offer_title}
                  </Typography>
                )}
              </Box>
            </Box>
            <Button
              size="small"
              onClick={handleRemovePromoCode}
              sx={{
                textTransform: "none",
                fontWeight: 700,
                minWidth: "auto",
                p: "4px 8px",
                borderRadius: "6px",
                color: themeConfig?.colors?.error?.main || "error.main",
                "&:hover": {
                  backgroundColor: alpha(themeConfig?.colors?.error?.main || "#EF4444", 0.08),
                },
              }}
            >
              Remove
            </Button>
          </Paper>
        )}
      </Box>

      {/* Divider */}
      <Divider sx={{ mb: 2 }} />

      {/* Total */}
      <Grid container mb={2}>
        <Grid item xs={6}>
          <Typography fontWeight={700} variant="h6">
            Order Total
          </Typography>
        </Grid>
        <Grid item xs={6} textAlign="right">
          <Typography fontWeight={700} variant="h6">
            {currency}{" "}
            {orderTotal.toLocaleString("en-US", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </Typography>
        </Grid>
      </Grid>

      <Box mt={2}>
        <PuzzleCaptcha
          formRef={formRef_captcha}
          resetCaptcha={resetCaptcha}
          onSuccess={() => setIsCaptchaSolved(true)}
        />
      </Box>

      {/* Agreement */}
      <Box sx={{ textAlign: "center", mt: 2, mb: 2 }}>
        <FormControlLabel
          control={
            <Checkbox
              name="agreement"
              color="primary"
              checked={isChecked}
              onChange={handleCheckboxChange}
            />
          }
          label={
            <Typography variant="caption" color="textSecondary">
              By placing your order, you agree to our{" "}
              <Link href="/terms-and-conditions" underline="none" color="primary">
                Terms & Conditions
              </Link>{" "}
              and{" "}
              <Link
                href="/privacy-and-cookie-policy"
                underline="none"
                color="primary"
              >
                Privacy Notice
              </Link>
              .
            </Typography>
          }
        />
      </Box>

      {/* Confirm and Pay Button */}
      <Button
        variant="contained"
        fullWidth
        startIcon={<CreditCard />}
        sx={{
          backgroundColor: isChecked ? "primary.main" : "grey.500",
          color: themeConfig.colors.background.paper,
          fontWeight: "bold",
          textTransform: "none",
          fontSize: "16px",
          py: "12px",
          "&:hover": {
            backgroundColor: isChecked ? "primary.dark" : "grey.500",
          },
        }}
        disabled={!isChecked || !serverQuote || Boolean(quoteError)}
        onClick={handlePayment}
      >
        Confirm and pay
      </Button>

      {/* Modal */}
      <PaymentModal
        open={isModalOpen}
        onClose={handleModalClose}
        confirmationDataState={confirmationDataState}
      />
    </Card>

  );
}

export default OrderSummaryCard;
