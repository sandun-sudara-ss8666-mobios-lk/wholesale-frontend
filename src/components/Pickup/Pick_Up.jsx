import { useShopCurrency } from "@/hooks/useShopCurrency.js";
import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  CardMedia,
  Checkbox,
  FormControlLabel,
  Grid,
  InputAdornment,
  Typography,
  useMediaQuery,
} from "@mui/material";
import { useSelector } from "react-redux";
import { useLocation, useNavigate } from "@/lib/router";
import { useTheme } from "@mui/material/styles";
import { useThemeConfig } from "../../context/themeHooks.js";
import TextField from "../textfield/TextField.jsx";
import { LogIn, Mail, Phone, User } from "lucide-react";

const SectionCard = ({
  sectionSx,
  primaryColor,
  mainText,
  mutedText,
  step,
  title,
  subtitle,
  action,
  children,
}) => (
  <Box sx={sectionSx}>
    <Box
      sx={{
        display: "flex",
        flexDirection: { xs: "column", sm: "row" },
        alignItems: { xs: "stretch", sm: "flex-start" },
        justifyContent: "space-between",
        gap: 2,
        mb: 2,
      }}
    >
      <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.5 }}>
        <Box
          sx={{
            width: 28,
            height: 28,
            borderRadius: "50%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            backgroundColor: primaryColor,
            color: "#FFFFFF",
            fontSize: "13px",
            fontWeight: 700,
            lineHeight: 1,
          }}
        >
          {step}
        </Box>
        <Box>
          <Typography sx={{ color: mainText, fontSize: "18px", fontWeight: 700, lineHeight: "22px" }}>
            {title}
          </Typography>
          <Typography sx={{ color: mutedText, fontSize: "12px", lineHeight: "18px", mt: 0.25 }}>
            {subtitle}
          </Typography>
        </Box>
      </Box>
      {action}
    </Box>
    {children}
  </Box>
);

const ProductCard = ({
  orderDetails: orderDetailsProp,
  productDetails: productDetailsProp,
  isFromViewCart: isFromViewCartProp,
  formRef,
}) => {
  const currency = useShopCurrency();
  const theme = useTheme();
  const { themeConfig } = useThemeConfig();
  const navigate = useNavigate();


  const { user: userAllDetails } = useSelector((state) => state.user);
  const cartAddress = useSelector((state) => state.confirmAddress?.shippingData);
  const reduxOrderData = useSelector((state) => state.buyNow?.orderData);
  const reduxSelectedItems = useSelector((state) => state.checkout?.selectedItems);

  const isMdScreen = useMediaQuery(theme.breakpoints.up("md"));
  const location = useLocation();

  // Dynamic Theme Colors resolved from theme API configuration
  const primaryColor = themeConfig?.colors?.primary?.main || "#2563EB";
  const sectionBorder = themeConfig?.colors?.border || "#E5E7EB";
  const paperColor = themeConfig?.colors?.background?.paper || "#FFFFFF";
  const inputBg = themeConfig?.colors?.background?.paper || "#FFFFFF";
  const mutedText = themeConfig?.colors?.text?.secondary || "#64748B";
  const mainText = themeConfig?.colors?.text?.primary || "#111827";
  const errorColor = themeConfig?.colors?.error?.main || "#DC2626";
  const inputTextColor = "#000000";

  const sectionSx = {
    width: "100%",
    p: { xs: 2, md: 2.25 },
    borderRadius: "14px",
    backgroundColor: paperColor,
    border: "1px solid " + sectionBorder,
    boxShadow: "0 8px 24px rgba(15, 23, 42, 0.04)",
  };

  const labelSx = {
    color: mutedText,
    fontSize: "14px",
    lineHeight: "18px",
    fontWeight: 600,
    mb: 0.75,
  };

  const inputSx = {
    "& .MuiOutlinedInput-root": {
      minHeight: 40,
      borderRadius: "7px",
      backgroundColor: inputBg,
      "& fieldset": {
        borderColor: sectionBorder,
        borderWidth: "1px",
      },
      "&:hover fieldset": {
        borderColor: primaryColor,
      },
      "&.Mui-focused fieldset": {
        borderColor: primaryColor,
        borderWidth: "1px",
      },
      "&.Mui-disabled": {
        backgroundColor: themeConfig?.colors?.background?.neutral || "#F8FAFC",
      },
    },
    "& .MuiOutlinedInput-input": {
      py: "9px",
      fontSize: "14px",
      color: inputTextColor,
      WebkitTextFillColor: inputTextColor,
    },
    "& .MuiInputBase-input.Mui-disabled": {
      WebkitTextFillColor: inputTextColor,
    },
    "& input::placeholder": {
      color: mutedText,
      fontSize: "12px",
      WebkitTextFillColor: mutedText,
      opacity: 0.9,
    },
    "& .MuiInputAdornment-root, & .MuiInputAdornment-root svg": {
      color: mutedText,
      mr: 0.25,
    },
  };

  const checkboxSx = {
    p: 0.5,
    color: mutedText,
    "&.Mui-checked": {
      color: primaryColor,
    },
  };

  const RequiredLabel = ({ children }) => (
    <Typography sx={labelSx}>
      {children} <Box component="span" sx={{ color: errorColor }}>*</Box>
    </Typography>
  );

  const PreferenceCheckbox = ({ checked, onChange, label, helperText }) => (
    <FormControlLabel
      control={
        <Checkbox
          checked={checked}
          onChange={onChange}
          size="small"
          sx={checkboxSx}
        />
      }
      label={
        <Box>
          <Typography sx={{ color: mainText, fontSize: "13px", lineHeight: "18px", fontWeight: 500 }}>
            {label}
          </Typography>
          {helperText && (
            <Typography sx={{ color: mutedText, fontSize: "11px", lineHeight: "16px", mt: 0.25 }}>
              {helperText}
            </Typography>
          )}
        </Box>
      }
      sx={{
        m: 0,
        alignItems: "flex-start",
        "& .MuiFormControlLabel-label": {
          mt: 0.25,
        },
      }}
    />
  );

  const startAdornment = (Icon) => (
    <InputAdornment position="start">
      <Icon size={15} strokeWidth={1.9} />
    </InputAdornment>
  );

  const [shippingFormData, setShippingFormData] = useState(() => ({
    f_name:
      formRef?.current?.shippingData?.f_name ||
      cartAddress?.shipping?.f_name ||
      userAllDetails?.name ||
      "",
    email:
      formRef?.current?.shippingData?.email ||
      cartAddress?.shipping?.email ||
      userAllDetails?.email ||
      "",
    phone_number:
      formRef?.current?.shippingData?.phone_number ||
      cartAddress?.shipping?.phone_number ||
      userAllDetails?.phone ||
      "",
  }));

  const [createAccount, setCreateAccount] = useState(
    () => Boolean(formRef?.current?.checkoutPreferences?.createAccount)
  );

  useEffect(() => {
    const nextName =
      formRef?.current?.shippingData?.f_name ||
      cartAddress?.shipping?.f_name ||
      userAllDetails?.name ||
      "";
    const nextEmail =
      formRef?.current?.shippingData?.email ||
      cartAddress?.shipping?.email ||
      userAllDetails?.email ||
      "";
    const nextPhone =
      formRef?.current?.shippingData?.phone_number ||
      cartAddress?.shipping?.phone_number ||
      userAllDetails?.phone ||
      "";

    setShippingFormData((prev) => ({
      f_name: prev.f_name || nextName,
      email: prev.email || nextEmail,
      phone_number: prev.phone_number || nextPhone,
    }));
  }, [
    userAllDetails?.name,
    userAllDetails?.email,
    userAllDetails?.phone,
    cartAddress?.shipping?.f_name,
    cartAddress?.shipping?.email,
    cartAddress?.shipping?.phone_number,
  ]);

  // Keep formRef synchronized with latest shipping, billing, and checkout preferences
  useEffect(() => {
    if (formRef) {
      const f_name = shippingFormData.f_name || userAllDetails?.name || "";
      const email = shippingFormData.email || userAllDetails?.email || "";
      const phone_number = shippingFormData.phone_number || userAllDetails?.phone || "";

      formRef.current = {
        ...formRef.current,
        shippingData: {
          ...(formRef.current?.shippingData || {}),
          f_name,
          email,
          phone_number,
          address: formRef.current?.shippingData?.address || "Store Pick Up",
        },
        billingData: {
          ...(formRef.current?.billingData || {}),
          f_name,
          email,
          phone_number,
          address: formRef.current?.billingData?.address || "Store Pick Up",
        },
        checkoutPreferences: {
          ...(formRef.current?.checkoutPreferences || {}),
          createAccount: createAccount,
        },
      };
    }
  }, [
    formRef,
    shippingFormData,
    createAccount,
    userAllDetails?.name,
    userAllDetails?.email,
    userAllDetails?.phone,
  ]);

  const handleShippingInputChange = (field) => (event) => {
    const value = event.target.value;
    setShippingFormData((prev) => {
      const updated = {
        ...prev,
        [field]: value,
      };

      if (formRef?.current) {
        formRef.current = {
          ...formRef.current,
          shippingData: {
            ...(formRef.current.shippingData || {}),
            ...updated,
            address: formRef.current.shippingData?.address || "Store Pick Up",
          },
          billingData: {
            ...(formRef.current.billingData || {}),
            ...updated,
            address: formRef.current.billingData?.address || "Store Pick Up",
          },
          address_change: true,
        };
      }

      return updated;
    });
  };

  const handleCreateAccountChange = (event) => {
    const checked = event.target.checked;
    setCreateAccount(checked);
    if (formRef?.current) {
      formRef.current = {
        ...formRef.current,
        checkoutPreferences: {
          ...(formRef.current.checkoutPreferences || {}),
          createAccount: checked,
        },
      };
    }
  };

  const handleSignInClick = () => {
    navigate(`/login`);
  };

  // Determine if data is from view cart - use prop first, then location
  const isFromViewCart = isFromViewCartProp !== undefined
    ? isFromViewCartProp
    : location.state?.from?.includes("/view-cart") || !!productDetailsProp;
  const orderData = isFromViewCart
    ? orderDetailsProp
    : orderDetailsProp || reduxOrderData;
  const selectData = isFromViewCart
    ? productDetailsProp || orderData?.selectedItems || reduxSelectedItems
    : [];

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
      {!userAllDetails?.id && (
        <SectionCard
          sectionSx={sectionSx}
          primaryColor={primaryColor}
          mainText={mainText}
          mutedText={mutedText}
          step="1"
          title="Contact Information"
          subtitle="We'll use this to send your order details."
          action={!userAllDetails?.id ? (
            <Box
              sx={{
                display: "flex",
                flexDirection: { xs: "column", sm: "row" },
                alignItems: "stretch",
                justifyContent: { xs: "stretch", sm: "flex-end" },
                gap: 1,
                width: { xs: "100%", sm: "auto" },
              }}
            >
              <Button
                size="small"
                variant="text"
                startIcon={<LogIn size={14} strokeWidth={2} />}
                onClick={handleSignInClick}
                sx={{
                  minHeight: 34,
                  px: 1.5,
                  borderRadius: "6px",
                  backgroundColor: themeConfig?.colors?.background?.neutral || "#F8FAFC",
                  color: mainText,
                  fontSize: "12px",
                  fontWeight: 700,
                  textTransform: "none",
                  whiteSpace: "nowrap",
                  "&:hover": {
                    backgroundColor: themeConfig?.colors?.background?.neutral || "#F8FAFC",
                    color: mainText,
                  },
                }}
              >
                Sign in
              </Button>
            </Box>
          ) : null}
        >
          <Grid container spacing={2}>
            <Grid item xs={12} md={4}>
              <RequiredLabel>Full Name</RequiredLabel>
              <TextField
                fullWidth
                placeholder="Enter your full name"
                disabled={Boolean(cartAddress?.shipping?.f_name)}
                value={shippingFormData.f_name}
                onChange={(e) => {
                  const onlyLetters = e.target.value.replace(/[^A-Za-z\s]/g, "");
                  handleShippingInputChange("f_name")({ target: { value: onlyLetters } });
                }}
                sx={inputSx}
                InputProps={{ startAdornment: startAdornment(User) }}
              />
            </Grid>

            <Grid item xs={12} md={4}>
              <RequiredLabel>Email Address</RequiredLabel>
              <TextField
                placeholder="Enter your email"
                disabled={Boolean(cartAddress?.shipping?.email)}
                value={shippingFormData.email}
                onChange={handleShippingInputChange("email")}
                fullWidth
                sx={inputSx}
                InputProps={{ startAdornment: startAdornment(Mail) }}
              />
            </Grid>

            <Grid item xs={12} md={4}>
              <RequiredLabel>Phone Number</RequiredLabel>
              <TextField
                placeholder="Enter your phone number"
                disabled={Boolean(cartAddress?.shipping?.phone_number)}
                value={shippingFormData.phone_number}
                onChange={handleShippingInputChange("phone_number")}
                fullWidth
                type="number"
                sx={inputSx}
                InputProps={{ startAdornment: startAdornment(Phone) }}
              />
            </Grid>
          </Grid>
          {!userAllDetails?.id && (
            <Box sx={{ mt: 1.5 }}>
              <PreferenceCheckbox
                checked={createAccount}
                onChange={handleCreateAccountChange}
                label="Create an account for faster checkout and order tracking"
                helperText="We'll send a secure sign-in link or verification code after your order."
              />
            </Box>
          )}
        </SectionCard>
      )}

      {isFromViewCart && selectData ? (
        selectData?.map((item, index) => (
          <Card
            key={item?.id || index}
            sx={{
              display: "flex",
              alignItems: "center",
              mb: 2,
              boxShadow: 3,
              borderRadius: 2,
            }}
          >
            <Grid container sx={{ height: '100%' }}>
              {/* Product Image */}
              <Grid item xs={4} sm={3} md={2} sx={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
                <CardMedia
                  sx={{ p: 1, height: "auto", width: "100%" }}
                  component="img"
                  image={`${process.env.NEXT_PUBLIC_BASE_URL}/media/${item?.product?.productAttributeCombination?.image ? item.product.productAttributeCombination.image : item.product.thumbnail
                    }?type=brand`}
                  alt="Product Image"
                />
              </Grid>
              <Grid item xs={8} sm={5} md={6}>
                {/* Product Details */}
                <CardContent>
                  <Typography variant="subtitle2" fontWeight={500} flexWrap="nowrap">
                    {item?.product?.name} {" "}
                    {item?.product?.productAttributeCombination.variation ? `- ${item?.product?.productAttributeCombination?.variation}` : ""}
                  </Typography>
                  <Box display="flex" flexDirection={{ xs: "column", sm: "row" }} alignItems={{ xs: "flex-start", md: "center" }} gap={{sm: 5}}>
                    {/* Quantity Section */}
                    <Box display="flex" alignItems="center" mt={1}>
                      <Typography variant="body2" color="gray">
                        Qty
                      </Typography>
                      <Box
                        sx={{
                          ml: 1,
                          px: 1,
                          py: 0.5,
                          backgroundColor: themeConfig.colors.border,
                          borderRadius: "4px",
                          fontSize: "14px",
                          color: "gray",
                        }}
                      >
                        {item?.quantity}
                      </Box>
                    </Box>

                    <Box
                      sx={{
                        display: "flex",
                        gap: 3,
                        mt: "2px",
                        alignItems: { xs: "start", md: "center" },
                      }}
                    >
                      <Typography
                        variant="h6"
                        color="purple"
                        fontWeight={500}
                        mt={1}
                      >
                        {currency}{" "}
                        {new Intl.NumberFormat("en-US", {
                          style: "decimal",
                          maximumFractionDigits: 2,
                          minimumFractionDigits: 2,
                        }).format(
                          item?.product?.productAttributeCombination?.price ||
                          item?.product?.unit_price
                        )}
                      </Typography>
                    </Box>
                  </Box>
                </CardContent>
              </Grid>
            </Grid>
          </Card>
        ))
      ) : (
        <Card
          sx={{
            display: "flex",
            alignItems: "center",
            boxShadow: 3,
            borderRadius: 2,
          }}
        >
          <Grid container sx={{ height: '100%' }}>
            {/* Product Image */}
            <Grid item xs={5} sm={3} md={2}>
              <CardMedia
                sx={{ p: 1, height: "auto", width: "100%" }}
                component="img"
                image={orderData?.combinationImage ? `${process.env.NEXT_PUBLIC_BASE_URL}/media/${orderData?.combinationImage}?type=brand` : `${process.env.NEXT_PUBLIC_BASE_URL}/media/${orderData?.thumbnailImage}?type=brand`}
                alt="Product Image"
              />
            </Grid>
            <Grid item xs={7} sm={5} md={6}>
              {/* Product Details */}
              <CardContent>
                <Typography variant="h6" fontWeight={700} flexWrap="nowrap">
                  {orderData?.name} {" "}{orderData?.variation && `- ${orderData?.variation}`}
                </Typography>

                {/* Quantity Section */}
                <Box display="flex" alignItems="center" mt={1}>
                  <Typography variant="body2" color="gray">
                    Qty
                  </Typography>
                  <Box
                    sx={{
                      ml: 1,
                      px: 1,
                      py: 0.5,
                      backgroundColor: themeConfig.colors.border,
                      borderRadius: "4px",
                      fontSize: "14px",
                      color: "gray",
                    }}
                  >
                    {orderData?.quantity}
                  </Box>
                </Box>

                <Box
                  sx={{
                    display: "flex",
                    gap: 3,
                    mt: "2px",
                    alignItems: { xs: "start", md: "center" },
                  }}
                >
                  <Typography variant="subtitle1" color="purple" fontWeight={600} mt={1} sx={{ whiteSpace: "nowrap", display: { xs: "none", md: "block" } }}>
                    {currency}{" "}
                    {new Intl.NumberFormat("en-US", {
                      style: "decimal",
                      maximumFractionDigits: 2,
                      minimumFractionDigits: 2,
                    }).format(orderData?.price)}
                  </Typography>

                  {orderData?.price !== orderData?.unitPrice && (
                    <Typography
                      variant="subtitle1"
                      fontWeight={600}
                      color={themeConfig.colors.text.disabled}
                      mt={1}
                      sx={{
                        textDecoration: "line-through",
                        whiteSpace: "nowrap",
                        display: { xs: "none", md: "block" },
                      }}
                    >
                      {currency}{" "}
                      {new Intl.NumberFormat("en-US", {
                        style: "decimal",
                        maximumFractionDigits: 2,
                        minimumFractionDigits: 2,
                      }).format(orderData?.unitPrice)}
                    </Typography>
                  )}
                </Box>
              </CardContent>
            </Grid>
          </Grid>
        </Card>
      )}
    </Box>
  );
};

export default ProductCard;
