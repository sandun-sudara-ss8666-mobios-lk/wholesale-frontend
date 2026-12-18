import {
    Box,
    Button,
    Chip,
    Typography,
    useMediaQuery,
    useTheme,
} from "@mui/material";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useSelector } from "react-redux";
import OrderSummaryCard from "../../../components/orderSummaryCard/OrderSummaryCard.jsx";
import AddressForm from "../../../components/AddressForm/AddressForm.jsx";
import ProductContainer from "../../../components/container/ProductContainer/index.jsx";
import Pick_Up from "../../../components/Pickup/Pick_Up.jsx";
import DeliveryOptionModal from "../../../components/DeliveryOptionModal/DeliveryOptionModal.jsx";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import StorefrontOutlinedIcon from "@mui/icons-material/StorefrontOutlined";
import { useLocation } from "@/lib/router";
import store from "@/store/store.js";
import { useCurrentShopSlug } from "../../../utils/shopUtils.js";
import { CITY, DISTRICT } from "../../../utils/constants.js";

function Checkout() {
    // Fetch userDetails from Redux store
    const shopSlug = useCurrentShopSlug();
    const theme = useTheme();
    const location = useLocation();

    const checkoutState = useSelector((state) => state.checkout);
    const buyNowOrderData = useSelector((state) => state.buyNow.orderData);
    const checkoutPickupAvailable = useSelector((state) => state.checkout.isPickupAvailable);
    const checkoutShippingAvailable = useSelector((state) => state.checkout.isShippingAvailable);

    const isFromViewCart = Boolean(
        location.state?.checkoutSource === "cart" ||
        location.state?.checkout_source === "CART" ||
        location.state?.from === `/view-cart` ||
        checkoutState?.checkoutSource === "cart" ||
        checkoutState?.checkout_source === "CART"
    );
    const checkoutData = isFromViewCart ? location.state?.checkoutData || checkoutState : null;

    const rawCartDeliveryType =
        location.state?.checkoutData?.deliveryType ||
        checkoutState?.deliveryType ||
        checkoutData?.deliveryType;

    const initialDeliveryOption = useMemo(() => {
        if (!rawCartDeliveryType) return null;
        const norm = String(rawCartDeliveryType).trim().toLowerCase();
        if (norm === "pickup" || norm === "pick up") return "pick up";
        if (norm === "delivery") return "delivery";
        return null;
    }, [rawCartDeliveryType]);

    const formRef = useRef({});
    const [deliveryOption, setDeliveryOption] = useState(() => initialDeliveryOption);
    // When ordering through cart, do not display the delivery option modal because user already chose in cart
    const [isDeliveryModalOpen, setIsDeliveryModalOpen] = useState(() => !isFromViewCart);
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));
    const isSmall = useMediaQuery("(max-width: 375px)");
    const isMedium = useMediaQuery("(min-width: 376px) and (max-width: 1199px)");
    const isLarge = useMediaQuery("(min-width: 1200px) and (max-width: 1999px)");
    const isExtraLarge = useMediaQuery("(min-width: 2000px)");
    let token = store.getState()?.user?.user?.access_token;

    const getPageLimit = () => {
        if (isSmall) return 4; // 320px to 375px
        if (isMedium) return 4; // 376px to 1199px
        if (isLarge) return 6; // 1200px to 1499px
        if (isExtraLarge) return 6; // 1500px and forward
        return 1; // Default limit
    };

    const orderDetails = useMemo(() => {
        if (!isFromViewCart) {
            return buyNowOrderData;
        }

        const cartData = checkoutData || checkoutState;
        return {
            ...checkoutState,
            ...cartData,
            checkoutSource: "cart",
            checkout_source: "CART",
            deliveryType: cartData?.deliveryType,
            selectedItems: cartData?.selectedItems || [],
            isPickupAvailable:
                cartData?.deliveryType === "pickup" ||
                cartData?.isPickupAvailable ||
                checkoutPickupAvailable,
            isShippingAvailable:
                cartData?.deliveryType === "delivery" ||
                cartData?.isShippingAvailable ||
                checkoutShippingAvailable,
        };
    }, [
        buyNowOrderData,
        checkoutData,
        checkoutPickupAvailable,
        checkoutShippingAvailable,
        checkoutState,
        isFromViewCart,
    ]);

    console.log("checkout orderDetails:", orderDetails);
    console.log("checkout checkoutData:", checkoutData);
    console.log("checkout deliveryOption state:", deliveryOption);

    const [isPickupAvailable, setIsPickupAvailable] = React.useState(true);
    const [isDeliveryAvailable, setIsDeliveryAvailable] = React.useState(true);
    const [isContactVendorAvailable, setIsContactVendorAvailable] = React.useState(false);
    const [districtOptions] = React.useState(DISTRICT);
    const [shippingCityOptions, setShippingCityOptions] = React.useState([]);
    const [billingCityOptions, setBillingCityOptions] = React.useState([]);

    const handleSelectDeliveryOption = (option) => {
        setDeliveryOption(option);
        setIsDeliveryModalOpen(false);
    };

    React.useEffect(() => {
        if (orderDetails) {
            let pickupAvail = false;
            let deliveryAvail = false;
            let contactVendorAvail = false;

            if (isFromViewCart && checkoutData?.deliveryType) {
                const deliveryType = checkoutData.deliveryType;
                console.log("Checkout deliveryType from cart:", deliveryType);

                setIsDeliveryModalOpen(false);
                const norm = String(deliveryType).trim().toLowerCase();
                const mapped = norm === "pickup" || norm === "pick up" ? "pick up" : norm === "delivery" ? "delivery" : null;
                if (mapped) {
                    setDeliveryOption(mapped);
                }

                if (deliveryType === "pickup") {
                    pickupAvail = true;
                    deliveryAvail = false;
                } else if (deliveryType === "delivery") {
                    pickupAvail = false;
                    deliveryAvail = true;
                } else {
                    pickupAvail = true;
                    deliveryAvail = true;
                }
            } else if (
                orderDetails.isPickupAvailable ||
                orderDetails.deliveryType === "pickup"
            ) {
                pickupAvail = true;
                if (
                    orderDetails.isShippingAvailable ||
                    orderDetails.isFreeShipping ||
                    orderDetails.deliveryType === "delivery"
                ) {
                    deliveryAvail = true;
                }
                if (
                    orderDetails.isContactVendorAvailable ||
                    orderDetails.deliveryType === "contactVendor"
                ) {
                    contactVendorAvail = true;
                }
            } else if (
                orderDetails.isShippingAvailable ||
                orderDetails.isFreeShipping ||
                orderDetails.deliveryType === "delivery"
            ) {
                deliveryAvail = true;
                if (
                    orderDetails.isContactVendorAvailable ||
                    orderDetails.deliveryType === "contactVendor"
                ) {
                    contactVendorAvail = true;
                }
            } else if (
                orderDetails.isContactVendorAvailable ||
                orderDetails.deliveryType === "contactVendor"
            ) {
                contactVendorAvail = true;
            } else {
                pickupAvail = orderDetails.isPickupAvailable !== undefined ? Boolean(orderDetails.isPickupAvailable) : true;
                deliveryAvail = orderDetails.isShippingAvailable !== undefined ? Boolean(orderDetails.isShippingAvailable) : true;
                contactVendorAvail = Boolean(orderDetails.isContactVendorAvailable);
            }

            if (!pickupAvail && !deliveryAvail) {
                pickupAvail = true;
                deliveryAvail = true;
            }

            setIsPickupAvailable(pickupAvail);
            setIsDeliveryAvailable(deliveryAvail);
            setIsContactVendorAvailable(contactVendorAvail);
        }
    }, [orderDetails, isFromViewCart, checkoutData]);

    const fetchCitiesForDistrict = (district, setOptions) => {
        const districtId = String(district?.district_id || district?.id || "");
        setOptions(CITY.filter((city) => String(city.district_id) === districtId));
    };

    const handleShippingDistrictChange = (district) =>
        fetchCitiesForDistrict(district, setShippingCityOptions);

    const handleBillingDistrictChange = (district) =>
        fetchCitiesForDistrict(district, setBillingCityOptions);

    return (
        <Box sx={{ p: 1, mx: "auto" }}>
            {/* Header & Selected Delivery Option Info Bar */}
            <Box
                display="flex"
                alignItems="center"
                justifyContent="space-between"
                flexWrap="wrap"
                gap={2}
                mt={1}
                mb={2}
            >
                <Typography variant="h5" fontWeight={700}>
                    DELIVERY INFORMATION
                </Typography>

                {deliveryOption && (
                    <Box display="flex" alignItems="center" gap={1.5}>
                        <Chip
                            icon={
                                deliveryOption === "delivery" ? (
                                    <LocalShippingOutlinedIcon sx={{ fontSize: 18 }} />
                                ) : (
                                    <StorefrontOutlinedIcon sx={{ fontSize: 18 }} />
                                )
                            }
                            label={deliveryOption === "delivery" ? "Home Delivery" : "Store Pick Up"}
                            color="primary"
                            variant="outlined"
                            sx={{ fontWeight: 600, px: 0.5 }}
                        />
                        {!isFromViewCart && (
                            <Button
                                variant="text"
                                size="small"
                                onClick={() => setIsDeliveryModalOpen(true)}
                                sx={{
                                    textTransform: "none",
                                    fontWeight: 600,
                                    fontSize: "0.875rem",
                                }}
                            >
                                Change Method
                            </Button>
                        )}
                    </Box>
                )}
            </Box>

            <Box
                display="flex"
                flexDirection={{ xs: "column", md: "row" }}
                gap={5}
            >
                {deliveryOption === "delivery" ? (
                    <Box
                        flex={3}
                        sx={{
                            p: { xs: 1.5, sm: 2 },
                            border: "1px solid #E2E8F0",
                            borderRadius: 3,
                            backgroundColor: "#F8FAFC",
                        }}
                    >
                        <AddressForm
                            formRef={formRef}
                            districtOptions={districtOptions}
                            shippingCityOptions={shippingCityOptions}
                            billingCityOptions={billingCityOptions}
                            onShippingDistrictChange={handleShippingDistrictChange}
                            onBillingDistrictChange={handleBillingDistrictChange}
                        />
                    </Box>
                ) : (deliveryOption === "pick up" || deliveryOption === "pickup") ? (
                    <Box
                        flex={3}
                        sx={{
                            p: { xs: 1.5, sm: 2 },
                            border: "1px solid #E2E8F0",
                            borderRadius: 3,
                            backgroundColor: "#F8FAFC",
                        }}
                    >
                        <Pick_Up
                            formRef={formRef}
                            orderDetails={orderDetails}
                            productDetails={isFromViewCart ? checkoutData?.selectedItems : null}
                            isFromViewCart={isFromViewCart}
                        />
                    </Box>
                ) : (
                    <Box
                        flex={3}
                        display="flex"
                        flexDirection="column"
                        alignItems="center"
                        justifyContent="center"
                        minHeight="320px"
                        p={4}
                        sx={{
                            backgroundColor: "background.paper",
                            borderRadius: 3,
                            border: `1px dashed ${theme.palette.divider}`,
                            textAlign: "center",
                        }}
                    >
                        <LocalShippingOutlinedIcon sx={{ fontSize: 48, color: "text.disabled", mb: 1.5 }} />
                        <Typography variant="h6" fontWeight={600} color="text.primary" gutterBottom>
                            Select Delivery Option
                        </Typography>
                        <Typography variant="body2" color="text.secondary" mb={2.5} maxWidth="360px">
                            Please select whether you want Home Delivery or Store Pick Up to view your checkout form.
                        </Typography>
                        <Button
                            variant="contained"
                            onClick={() => setIsDeliveryModalOpen(true)}
                            sx={{ textTransform: "none", borderRadius: 2, fontWeight: 600, px: 3, py: 1 }}
                        >
                            Choose Delivery Method
                        </Button>
                    </Box>
                )}
                <Box flex={2}>
                    <OrderSummaryCard
                        formRef={formRef}
                        deliveryOption={deliveryOption}
                        checkoutData={checkoutData}
                        isFromViewCart={isFromViewCart}
                        orderDetails={orderDetails}
                    />
                </Box>
            </Box>

            {/* Delivery Option Selection Modal - Never displayed for cart checkout since user already chose in cart */}
            {!isFromViewCart && (
                <DeliveryOptionModal
                    open={isDeliveryModalOpen}
                    onClose={() => {
                        if (deliveryOption) {
                            setIsDeliveryModalOpen(false);
                        }
                    }}
                    canClose={Boolean(deliveryOption)}
                    selectedOption={deliveryOption}
                    onSelectOption={handleSelectDeliveryOption}
                    isDeliveryAvailable={isDeliveryAvailable}
                    isPickupAvailable={isPickupAvailable}
                />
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
                    // requestParams={{ category_id: 1 }}
                    viewAllLink={`/view-all/${"RECOMMENDED_PRODUCTS"}`}
                />
            </Box>
        </Box>
    );
}

export default Checkout;
