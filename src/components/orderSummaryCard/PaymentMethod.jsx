import { useState } from "react";
import PropTypes from "prop-types";
import Swal from "sweetalert2";
import {
  Box,
  Typography,
  Button,
  Modal,
  CircularProgress,
} from "@mui/material";
import CreditCardIcon from "@mui/icons-material/CreditCard";
import { useNavigate } from "@/lib/router";
import {
  clearBuyNowData as clearConfirmAddressData,
  setShippingData,
} from "../../features/confirmAddress";
import { clearBuyNowData } from "../../features/buyNowSlice.js";
import { clearCheckoutData } from "../../features/checkoutSlice.js";
import { useDispatch, useSelector } from "react-redux";
import { useThemeConfig } from "../../context/themeHooks.js";
import OrderService from "../../service/createOrder/OrderService";
import { rememberGuestContact } from "../../utils/guestSession.js";
import AuthService from "../../service/auth/AuthService.js";
import { removeOrderedGuestItems } from "../../utils/guestCart.js";
import { useCart } from "../../utils/CartProvider.jsx";

const isTruthyFlag = (value) =>
  value === true ||
  value === 1 ||
  ["1", "true", "y", "yes"].includes(String(value).trim().toLowerCase());

PaymentMethod.propTypes = {
  order: PropTypes.object,
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  confirmationDataState: PropTypes.object,
};

export default function PaymentMethod({
  order: orderfulldataR,
  open,
  onClose,
  confirmationDataState,
}) {
  const dispatch = useDispatch();
  const { themeConfig } = useThemeConfig();
  const navigate = useNavigate();
  const { user: userAllDetails } = useSelector((state) => state.user);
  const checkoutState = useSelector((state) => state.checkout);
  const { fetchCartDetails, setBadgeCount } = useCart();

  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);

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
  const showAccountCreatedModal = async (credentialsSent, confirmButtonText = "Continue") => {
    const primaryColor = themeConfig?.colors?.primary?.main || "#2563EB";
    const successColor = themeConfig?.colors?.success?.main || primaryColor;
    const backgroundColor = themeConfig?.colors?.background?.paper || "#FFFFFF";
    const textColor = themeConfig?.colors?.text?.primary || "#111827";
    const borderColor = themeConfig?.colors?.border || primaryColor;

    await Swal.fire({
      icon: "success",
      title: "Account created successfully",
      text: credentialsSent ? "Your login details have been emailed to you." : "Your account was created, but we could not email your login details. Use Forgot password to set a password.",
      confirmButtonText,
      background: backgroundColor,
      color: textColor,
      confirmButtonColor: primaryColor,
      iconColor: successColor,
      allowOutsideClick: false,
      didOpen: () => {
        const popup = Swal.getPopup();
        if (popup) {
          popup.style.border = `1px solid ${borderColor}`;
          popup.style.borderRadius = "12px";
        }
      },
    });
  };

  const isCartOrder = Boolean(
    orderfulldataR?.checkout_source === "CART" ||
    orderfulldataR?.checkoutSource === "cart" ||
    confirmationDataState?.checkout_source === "CART" ||
    confirmationDataState?.isFromViewCart ||
    checkoutState?.checkoutSource === "cart" ||
    checkoutState?.checkout_source === "CART"
  );

  const buildOrderDetails = (method) => {
    const loggedInUserId = userAllDetails?.id || null;
    const shouldUseGuestAccount = !loggedInUserId && isTruthyFlag(orderfulldataR.is_guest_account);
    const shouldCreateAccount = shouldUseGuestAccount && isTruthyFlag(orderfulldataR.create_account);
    return {
      quote_token: orderfulldataR.quote_token,
      offer_code: orderfulldataR.offer_code,
      user_id: shouldUseGuestAccount ? null : orderfulldataR.user_id || loggedInUserId || null,
      is_guest_account: shouldUseGuestAccount,
      is_user_account: !shouldUseGuestAccount && Boolean(orderfulldataR.user_id || loggedInUserId),
      create_account: shouldCreateAccount ? true : null,
      shipping_method: orderfulldataR.shipping_method,
      is_default_address: orderfulldataR.is_default_address,
      payment_method: method,
      is_address_save: orderfulldataR.is_address_save,
      product: orderfulldataR.product,
      shipping: orderfulldataR.shipping,
      billing: orderfulldataR.billing,
      checkout_source: isCartOrder ? "CART" : (orderfulldataR.checkout_source || null),
    };
  };

  const buildFinalOrderDetails = (orderDetails, response, extra = {}) => {
    const responseData = response?.data || response || {};
    return {
      ...orderDetails,
      ...extra,
      bill_ID: responseData?.order_id || responseData?.orderNumber || responseData?.order_number,
      account: responseData?.account || null,
      checkoutType: responseData?.checkoutType || responseData?.checkout_type || null,
      productDetails: orderfulldataR.productDetails,
    };
  };

  const handlePayment = async () => {
    if (!orderfulldataR) {
      Toast.fire({
        icon: "error",
        title: "Order details are missing. Please review checkout again.",
      });
      return;
    }

    try {
      setIsSubmittingOrder(true);
      const orderDetails = buildOrderDetails("CASH");

      let token;
      if (orderDetails.is_guest_account) {
        const recipient = orderDetails.shipping;
        const checked = await AuthService.getUserType({
          email: recipient.email, name: recipient.contact_name, phone: recipient.contact_phone,
        });
        const account = checked?.data ?? checked;
        token = account?.guest_token;
        if (!token) throw new Error("Could not authorize checkout. Please try again.");
        if (account.is_user_account) {
          const choice = await Swal.fire({
            title: "An account exists for this email",
            text: "Sign in to add this order to your account, or continue as a guest.",
            showCancelButton: true, confirmButtonText: "Continue as guest", cancelButtonText: "Go to login",
          });
          if (!choice.isConfirmed) {
            if (choice.dismiss === Swal.DismissReason.cancel) navigate("/login");
            return;
          }
          orderDetails.create_account = false;
        }
      }
      const response = await OrderService.pushOrderDetails({ ...orderDetails, guest_token: token });
      if (!response?.data?.order_id && !response?.order_id) {
        throw new Error(response?.message || "Could not confirm the order.");
      }
      if (orderDetails.is_guest_account) rememberGuestContact(orderDetails.shipping);
      const orderDetailsFinal = buildFinalOrderDetails(orderDetails, response);
      dispatch(setShippingData(orderDetailsFinal));

      if (isCartOrder) {
        const orderedProducts = Array.isArray(orderfulldataR?.product) ? orderfulldataR.product : [];
        setBadgeCount((prev) => Math.max(0, prev - orderedProducts.length));
        if (!userAllDetails?.id) {
          removeOrderedGuestItems(orderedProducts);
        }
        fetchCartDetails(userAllDetails?.id || null, { immediate: true });
      }

      const responseData = response?.data || response || {};
      const nextConfirmationData = {
        ...confirmationDataState,
        orderResponse: responseData,
      };

      if (orderDetails.create_account && responseData.account?.status === "ACTIVE") {
        await showAccountCreatedModal(responseData.account.credentials_sent, "Continue");
      }

      onClose();

      navigate(`/confirmation`, { state: nextConfirmationData, replace: true });
      dispatch(clearConfirmAddressData());
      dispatch(clearBuyNowData());
      dispatch(clearCheckoutData());

      Toast.fire({
        icon: "success",
        title: "Your order has been placed successfully!",
      });
    } catch (error) {
      console.error("Payment Error:", error);
      Toast.fire({
        icon: "error",
        title: error?.response?.data?.message || error?.message || "Payment Error. Please try again.",
      });
    } finally {
      setIsSubmittingOrder(false);
    }
  };

  return (
    <>
      <Modal open={open} onClose={onClose} aria-labelledby="payment-methods-modal">
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 2.5,
            backgroundColor: themeConfig.colors.background.paper,
            boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)",
            borderRadius: "16px",
            padding: "24px",
            width: { xs: "90%", sm: "360px" },
            maxWidth: "380px",
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            outline: "none",
          }}
        >
          <Typography variant="h6" fontWeight="700" sx={{ color: themeConfig.colors.text.primary, fontSize: "1.15rem" }}>
            Cash on delivery
          </Typography>

          {/* Pay Now Button */}
          <Button
            variant="contained"
            fullWidth
            disabled={isSubmittingOrder}
            sx={{
              marginTop: "16px",
              backgroundColor: themeConfig.colors.primary.main,
              borderRadius: "10px",
              padding: "12px",
              fontWeight: "700",
              textTransform: "none",
              boxShadow: `0 4px 12px ${themeConfig.colors.primary.main}40`,
              "&:hover": {
                backgroundColor: themeConfig.colors.primary.main,
                opacity: 0.9,
              },
            }}
            startIcon={
              isSubmittingOrder ? (
                <CircularProgress size={18} color="inherit" />
              ) : (
                <CreditCardIcon />
              )
            }
            onClick={handlePayment}
          >
            {isSubmittingOrder ? "Processing..." : "Place order"}
          </Button>
        </Box>
      </Modal>

    </>
  );
}

