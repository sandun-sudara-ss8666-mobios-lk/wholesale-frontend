import { useState, useEffect } from "react";
import PropTypes from "prop-types";
import { useForm } from "react-hook-form";
import Swal from "sweetalert2";
import {
  Box,
  Radio,
  RadioGroup,
  FormControlLabel,
  Typography,
  Button,
  Modal,
  CircularProgress,
} from "@mui/material";
import CreditCardIcon from "@mui/icons-material/CreditCard";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import AccountBalanceIcon from "@mui/icons-material/AccountBalance";
import { useNavigate } from "@/lib/router";
import {
  clearBuyNowData as clearConfirmAddressData,
  setShippingData,
} from "../../features/confirmAddress";
import { clearBuyNowData } from "../../features/buyNowSlice.js";
import { clearCheckoutData } from "../../features/checkoutSlice.js";
import MasterCardLogo from "../../assets/mastercard.jpeg";
import VisaLogo from "../../assets/visa.png";
import { useDispatch, useSelector } from "react-redux";
import { useThemeConfig } from "../../context/themeHooks.js";
import OrderService from "../../service/createOrder/OrderService";
import { getGuestToken } from "../../utils/guestSession.js";
import { removeFromGuestCart } from "../../utils/guestCart.js";
import { useCart } from "../../utils/CartProvider.jsx";
import { useCurrentBankDetails, getVendorBankDetails } from "../../utils/shopUtils.js";
import BankTransferModal from "./BankTransferModal.jsx";

const isTruthyFlag = (value) =>
  value === true ||
  value === 1 ||
  ["1", "true", "y", "yes"].includes(String(value).trim().toLowerCase());

PaymentMethod.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  confirmationDataState: PropTypes.object,
};

export default function PaymentMethod({
  open,
  onClose,
  confirmationDataState,
}) {
  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: {},
  });

  const dispatch = useDispatch();
  const { themeConfig } = useThemeConfig();
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const navigate = useNavigate();
  const { shopSlug } = useSelector((state) => state.shop);
  const { user: userAllDetails } = useSelector((state) => state.user);
  const checkoutState = useSelector((state) => state.checkout);
  const { fetchCartDetails, setBadgeCount } = useCart();

  // Bank transfer states
  const reduxBankDetails = useCurrentBankDetails();
  const [bankDetails, setBankDetails] = useState(reduxBankDetails);
  const [loadingBankDetails, setLoadingBankDetails] = useState(!reduxBankDetails);
  const [isBankModalOpen, setIsBankModalOpen] = useState(false);
  const [bankSlipFile, setBankSlipFile] = useState(null);
  const [bankTxnRef, setBankTxnRef] = useState("");
  const [bankNotes, setBankNotes] = useState("");
  const [pendingBankOrderId, setPendingBankOrderId] = useState(null);
  const [pendingBankOrderResponse, setPendingBankOrderResponse] = useState(null);
  const [bankOrderSubmittedData, setBankOrderSubmittedData] = useState(null);
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);

  // Sync bank details from Redux or fetch once if missing
  useEffect(() => {
    if (reduxBankDetails) {
      setBankDetails(reduxBankDetails);
      setLoadingBankDetails(false);
    } else if (shopSlug) {
      setLoadingBankDetails(true);
      getVendorBankDetails(shopSlug)
        .then((details) => {
          if (details) {
            setBankDetails(details);
          }
        })
        .catch((err) => {
          console.error("Failed to load bank details in PaymentMethod:", err);
        })
        .finally(() => {
          setLoadingBankDetails(false);
        });
    }
  }, [reduxBankDetails, shopSlug]);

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
  const orderfulldataR = useSelector((state) => state.buyNow?.shippingData);
  let isChecked = "N";

  const orderTotal =
    confirmationDataState?.orderTotal ??
    orderfulldataR?.orderTotal ??
    orderfulldataR?.total ??
    checkoutState?.total ??
    0;

  const showAccountCreatedModal = async (confirmButtonText = "Continue") => {
    const primaryColor = themeConfig?.colors?.primary?.main || "#2563EB";
    const successColor = themeConfig?.colors?.success?.main || primaryColor;
    const backgroundColor = themeConfig?.colors?.background?.paper || "#FFFFFF";
    const textColor = themeConfig?.colors?.text?.primary || "#111827";
    const borderColor = themeConfig?.colors?.border || primaryColor;

    await Swal.fire({
      icon: "success",
      title: "Account created successfully",
      text: "Your account has been created successfully. We have sent the login details to your email address. Please check your inbox before signing in.",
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
    const guestToken = shouldUseGuestAccount
      ? orderfulldataR.guest_token || getGuestToken()
      : null;

    return {
      shop_slug: orderfulldataR.shop_slug,
      quote_token: orderfulldataR.quote_token,
      user_id: shouldUseGuestAccount ? null : orderfulldataR.user_id || loggedInUserId || null,
      guest_token: guestToken,
      is_guest_account: shouldUseGuestAccount,
      is_user_account: !shouldUseGuestAccount && Boolean(orderfulldataR.user_id || loggedInUserId),
      create_account: shouldCreateAccount ? true : null,
      shipping_method: orderfulldataR.shipping_method,
      is_default_address: orderfulldataR.is_default_address,
      payment_method: method,
      return_url_base: `${window.location.origin}/confirmation`,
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

  const executeNonCardOrder = async (paymentMethodType, bankTransferPayload = null) => {
    if (!orderfulldataR) {
      Toast.fire({
        icon: "error",
        title: "Order details are missing. Please review checkout again.",
      });
      return;
    }

    try {
      setIsSubmittingOrder(true);
      const orderDetails = buildOrderDetails(paymentMethodType);

      // Handle Bank Transfer slip upload and bank details id
      if (paymentMethodType === "BANK_TRANSFER") {
        const fileToUpload = bankTransferPayload?.file || bankSlipFile;
        const txnRef = bankTransferPayload?.transaction_reference ?? bankTxnRef ?? "";
        const userNotes = bankTransferPayload?.notes ?? bankNotes ?? "";

        // Ensure file is selected
        if (!fileToUpload) {
          setIsSubmittingOrder(false);
          setIsBankModalOpen(true);
          Toast.fire({
            icon: "error",
            title: "Please attach your bank deposit/transfer slip to proceed.",
          });
          return;
        }

        // Validate max 2MB file size
        if (fileToUpload.size > 2 * 1024 * 1024) {
          setIsSubmittingOrder(false);
          setIsBankModalOpen(true);
          Toast.fire({
            icon: "error",
            title: "Bank slip file exceeds 2MB limit. Please choose a smaller file.",
          });
          return;
        }

        if (bankDetails?.id) {
          orderDetails.bank_id = bankDetails.id;
          orderDetails.bank_details_id = bankDetails.id;
        }

        // 1. Create order first to obtain order_id (or reuse pending order if retrying after failed upload)
        let createdOrderId = pendingBankOrderId;
        let createOrderResponse = pendingBankOrderResponse;

        if (!createdOrderId) {
          createOrderResponse = await OrderService.pushOrderDetails(orderDetails);
          createdOrderId =
            createOrderResponse?.data?.order_id ??
            createOrderResponse?.order_id ??
            createOrderResponse?.data?.id ??
            createOrderResponse?.id ??
            createOrderResponse?.data?.orderNumber ??
            createOrderResponse?.orderNumber;

          if (!createdOrderId) {
            throw new Error(
              createOrderResponse?.message ||
              "Failed to obtain order ID from order creation."
            );
          }

          // Cache pending order so re-submitting upload on error does not duplicate the order
          setPendingBankOrderId(createdOrderId);
          setPendingBankOrderResponse(createOrderResponse);
        }

        // 2. Upload slip with: order_id, slip_image, transaction_reference, notes
        let uploadResponse = null;
        try {
          uploadResponse = await OrderService.uploadBankSlip({
            order_id: createdOrderId,
            slip_image: fileToUpload,
            transaction_reference: txnRef,
            notes: userNotes,
            customAuthToken: orderDetails.guest_token,
          });

          if (!uploadResponse) {
            throw new Error("No response received from slip upload server.");
          }
        } catch (uploadError) {
          console.error("Failed to upload bank slip:", uploadError);
          setIsSubmittingOrder(false);
          Toast.fire({
            icon: "error",
            title:
              uploadError?.response?.data?.message ||
              uploadError?.message ||
              "Failed to upload bank slip. Please try again.",
          });
          // STOP HERE: Only navigate to confirmation page if upload api success without error
          return;
        }

        // Upload succeeded - clear pending order state
        setPendingBankOrderId(null);
        setPendingBankOrderResponse(null);

        const finalSlipUrl =
          uploadResponse?.data?.url ||
          uploadResponse?.data?.path ||
          uploadResponse?.data?.slip ||
          uploadResponse?.data?.image ||
          uploadResponse?.url ||
          uploadResponse?.path ||
          uploadResponse?.slip ||
          null;

        if (finalSlipUrl) {
          orderDetails.bank_slip = finalSlipUrl;
          orderDetails.payment_slip = finalSlipUrl;
          orderDetails.slip = finalSlipUrl;
        }

        const orderDetailsFinal = buildFinalOrderDetails(orderDetails, createOrderResponse);
        dispatch(setShippingData(orderDetailsFinal));

        if (isCartOrder) {
          const orderedProducts = Array.isArray(orderfulldataR?.product) ? orderfulldataR.product : [];
          setBadgeCount((prev) => Math.max(0, prev - orderedProducts.length));
          orderedProducts.forEach(item => removeFromGuestCart(item.product_id, item.variation_id));
          fetchCartDetails(userAllDetails?.id || null, { immediate: true });
        }

        const responseData = createOrderResponse?.data || createOrderResponse || {};
        const nextConfirmationData = {
          ...confirmationDataState,
          orderResponse: responseData,
        };

        if (isTruthyFlag(orderDetails.create_account)) {
          await showAccountCreatedModal("Continue");
        }

        // Clear checkout & cart redux data so checkout cannot be duplicated
        dispatch(clearConfirmAddressData());
        dispatch(clearBuyNowData());
        dispatch(clearCheckoutData());

        // Notify customer of successful slip upload
        Toast.fire({
          icon: "success",
          title: "Payment slip uploaded successfully!",
        });

        // Extract customer email to notify customer to check their email
        const customerEmail =
          orderDetails?.shipping?.email ||
          orderDetails?.billing?.email ||
          orderfulldataR?.shipping?.email ||
          orderfulldataR?.billing?.email ||
          orderfulldataR?.email ||
          confirmationDataState?.email ||
          confirmationDataState?.shipping?.email ||
          confirmationDataState?.billing?.email ||
          userAllDetails?.email ||
          "";

        const submittedData = {
          orderId: createdOrderId,
          email: customerEmail,
          total: orderTotal,
          isGuest: !userAllDetails?.id,
        };

        // Transition BankTransferModal to Pending Status view (do NOT navigate to /confirmation)
        setBankOrderSubmittedData(submittedData);
        setIsBankModalOpen(true);
        onClose();

        return { success: true, ...submittedData };
      }

      // Standard non-bank flow (e.g. CASH):
      const response = await OrderService.pushOrderDetails(orderDetails);
      const orderDetailsFinal = buildFinalOrderDetails(orderDetails, response);
      dispatch(setShippingData(orderDetailsFinal));

      if (isCartOrder) {
        const orderedProducts = Array.isArray(orderfulldataR?.product) ? orderfulldataR.product : [];
        setBadgeCount((prev) => Math.max(0, prev - orderedProducts.length));
        orderedProducts.forEach(item => removeFromGuestCart(item.product_id, item.variation_id));
        fetchCartDetails(userAllDetails?.id || null, { immediate: true });
      }

      const responseData = response?.data || response || {};
      const nextConfirmationData = {
        ...confirmationDataState,
        orderResponse: responseData,
      };

      if (isTruthyFlag(orderDetails.create_account)) {
        await showAccountCreatedModal("Continue");
      }

      setIsBankModalOpen(false);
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

  const handlePayment = async () => {
    if (!orderfulldataR) {
      Toast.fire({
        icon: "error",
        title: "Order details are missing. Please review checkout again.",
      });
      return;
    }

    if (paymentMethod === "card") {
      try {
        setIsSubmittingOrder(true);
        const orderDetails = buildOrderDetails("CARD");
        const response = await OrderService.pushOrderDetails(orderDetails);
        const orderDetailsFinal = buildFinalOrderDetails(orderDetails, response, { is_checked: isChecked });
        dispatch(setShippingData(orderDetailsFinal));

        if (isCartOrder) {
          const orderedProducts = Array.isArray(orderfulldataR?.product) ? orderfulldataR.product : [];
          setBadgeCount((prev) => Math.max(0, prev - orderedProducts.length));
          orderedProducts.forEach(item => removeFromGuestCart(item.product_id, item.variation_id));
          fetchCartDetails(userAllDetails?.id || null, { immediate: true });
        }

        const responseData = response?.data || response || {};
        const gatewayUrl = responseData?.gatewayUrl;
        const payment_ID = responseData?.payment_id;
        const nextConfirmationData = {
          ...confirmationDataState,
          orderResponse: responseData,
        };

        if (isChecked === "N") {
          if (gatewayUrl) {
            localStorage.setItem("paymentID", payment_ID);
            localStorage.setItem("confirmationData", JSON.stringify(nextConfirmationData));

            if (isTruthyFlag(orderDetails.create_account)) {
              await showAccountCreatedModal("Continue to payment");
            }

            dispatch(clearCheckoutData());
            window.location.href = gatewayUrl;
            return;
          } else {
            console.error("Payment gateway URL not found in the response.");
          }
        } else {
          navigate(`/confirmation`, { state: nextConfirmationData, replace: true });
          dispatch(clearConfirmAddressData());
          dispatch(clearBuyNowData());
          dispatch(clearCheckoutData());
        }
      } catch (error) {
        console.error("Payment Error:", error);
        Toast.fire({
          icon: "error",
          title: error?.response?.data?.message || error?.message || "Payment Error. Please try again.",
        });
      } finally {
        setIsSubmittingOrder(false);
      }
    } else if (paymentMethod === "bank_transfer") {
      // If user selected bank transfer but hasn't uploaded a slip, prompt them by opening the modal
      if (!bankSlipFile) {
        setIsBankModalOpen(true);
        Toast.fire({
          icon: "info",
          title: "Please attach your deposit/transfer slip to proceed.",
        });
        return;
      }
      await executeNonCardOrder("BANK_TRANSFER", {
        file: bankSlipFile,
        transaction_reference: bankTxnRef,
        notes: bankNotes,
      });
    } else {
      await executeNonCardOrder("CASH");
    }
  };

  const handlePaymentMethodRadioChange = (e) => {
    const value = e.target.value;
    setPaymentMethod(value);
    if (value !== "bank_transfer") {
      setPendingBankOrderId(null);
      setPendingBankOrderResponse(null);
    }
    if (value === "bank_transfer") {
      setIsBankModalOpen(true);
    }
  };

  const handleDoneBankModal = () => {
    setBankOrderSubmittedData(null);
    setBankSlipFile(null);
    setBankTxnRef("");
    setBankNotes("");
    setPendingBankOrderId(null);
    setPendingBankOrderResponse(null);
    setIsBankModalOpen(false);
    navigate(`/`);
  };

  const handleViewOrderBankModal = (orderId) => {
    setBankOrderSubmittedData(null);
    setBankSlipFile(null);
    setBankTxnRef("");
    setBankNotes("");
    setPendingBankOrderId(null);
    setPendingBankOrderResponse(null);
    setIsBankModalOpen(false);
    navigate(`/account/view-order/${orderId}`);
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
            Select Payment Method
          </Typography>

          {/* Payment Options */}
          <RadioGroup
            value={paymentMethod}
            onChange={handlePaymentMethodRadioChange}
          >
            {/* Cash Payment Option */}
            <FormControlLabel
              value="cash"
              control={<Radio sx={{ color: themeConfig.colors.primary.main }} />}
              label={
                <Box>
                  <Typography fontWeight="600">Cash on Delivery</Typography>
                  <Typography variant="caption" sx={{ color: themeConfig.colors.text.secondary }}>
                    Pay with cash upon delivery
                  </Typography>
                </Box>
              }
              sx={{ alignItems: "flex-start", mt: "4px" }}
            />

            {/* Bank Transfer / Deposit Option */}
            <FormControlLabel
              value="bank_transfer"
              control={<Radio sx={{ color: themeConfig.colors.primary.main }} />}
              label={
                <Box>
                  <Typography fontWeight="600">Bank Transfer / Deposit</Typography>
                  <Typography variant="caption" sx={{ color: themeConfig.colors.text.secondary, display: "block" }}>
                    Transfer amount to vendor account & upload slip
                  </Typography>
                  {paymentMethod === "bank_transfer" && (
                    <Typography
                      variant="caption"
                      sx={{
                        color: themeConfig.colors.primary.main,
                        fontWeight: 600,
                        cursor: "pointer",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 0.5,
                        mt: 0.5,
                        "&:hover": { textDecoration: "underline" },
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsBankModalOpen(true);
                      }}
                    >
                      <AccountBalanceIcon sx={{ fontSize: "14px" }} />
                      View bank details & upload slip
                    </Typography>
                  )}
                </Box>
              }
              sx={{ alignItems: "flex-start", mt: "4px" }}
            />

            {/* Credit / Debit Card Option */}
            <FormControlLabel
              value="card"
              control={<Radio sx={{ color: themeConfig.colors.primary.main }} />}
              label={
                <Box sx={{ mt: "8px" }}>
                  <Typography fontWeight="600">Credit / Debit Card</Typography>
                  {/* Card Icons */}
                  <Box sx={{ display: "flex", gap: 1, marginTop: "6px" }}>
                    <img
                      src={MasterCardLogo.src}
                      alt="Mastercard"
                      style={{ width: "42px", height: "30px", borderRadius: "4px" }}
                    />
                    <img
                      src={VisaLogo.src}
                      alt="Visa"
                      style={{ width: "42px", height: "30px", borderRadius: "4px" }}
                    />
                  </Box>
                </Box>
              }
              sx={{ alignItems: "flex-start", marginTop: "6px" }}
            />
          </RadioGroup>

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
            {isSubmittingOrder ? "Processing..." : "Pay Now"}
          </Button>
        </Box>
      </Modal>

      {/* Bank Transfer Details & Receipt Upload Modal */}
      <BankTransferModal
        open={isBankModalOpen}
        onClose={() => {
          if (bankOrderSubmittedData) {
            handleDoneBankModal();
          } else {
            setIsBankModalOpen(false);
          }
        }}
        bankDetails={bankDetails}
        orderTotal={orderTotal}
        file={bankSlipFile}
        transactionReference={bankTxnRef}
        notes={bankNotes}
        customerEmail={
          orderfulldataR?.shipping?.email ||
          orderfulldataR?.billing?.email ||
          orderfulldataR?.email ||
          confirmationDataState?.email ||
          confirmationDataState?.shipping?.email ||
          confirmationDataState?.billing?.email ||
          userAllDetails?.email ||
          ""
        }
        submittedOrderData={bankOrderSubmittedData}
        onDone={handleDoneBankModal}
        onViewOrder={handleViewOrderBankModal}
        isLoggedIn={Boolean(userAllDetails?.id)}
        onFileChange={(file) => {
          setBankSlipFile(file);
        }}
        onTransactionReferenceChange={(ref) => setBankTxnRef(ref)}
        onNotesChange={(notes) => setBankNotes(notes)}
        onConfirm={async ({ file, transaction_reference, notes }) => {
          setBankSlipFile(file);
          setBankTxnRef(transaction_reference || "");
          setBankNotes(notes || "");
          return await executeNonCardOrder("BANK_TRANSFER", {
            file,
            transaction_reference,
            notes,
          });
        }}
        isSubmitting={isSubmittingOrder}
        loadingBankDetails={loadingBankDetails}
      />
    </>
  );
}

