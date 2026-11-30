import { useEffect, useState } from "react";
import { useForm } from "react-hook-form"; // Import useForm from react-hook-form
import {
  Box,
  Typography,
  Grid,
  Autocomplete,
  FormControlLabel,
  Checkbox,
  InputAdornment,
  Button,
} from "@mui/material";
import TextField from "../textfield/TextField.jsx";
import { useThemeConfig } from "../../context/themeHooks.js";
import { useDispatch, useSelector } from "react-redux";
import { yupResolver } from "@hookform/resolvers/yup"; // For Yup validation
import { validationSchema } from "../../schema/DelivaryInfo.schema.js"; // Importing the Yup validation schema
import { setShippingData } from "../../features/buyNowSlice.js";
import OrderService from "../../service/createOrder/OrderService.js";
import { Hash, LogIn, Mail, MapPin, Phone, User } from "lucide-react";
import { useNavigate } from "@/lib/router";
import { useCurrentShopSlug } from "../../utils/shopUtils.js";

const DEFAULT_LOCATION = {
  district: "Colombo",
  district_id: "5",
  city: "Colombo 03",
  city_id: "1838",
};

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
const AddressForm = ({
  formRef,
  districtOptions = [],
  cityOptions = [],
  shippingCityOptions = null,
  billingCityOptions = null,
  onDistrictChange,
  onShippingDistrictChange,
  onBillingDistrictChange,
}) => {
  const { themeConfig } = useThemeConfig();
  const navigate = useNavigate();
  const shopSlug = useCurrentShopSlug();

  console.log("form ref component A : ", formRef);

  const { user: userAllDetails } = useSelector((state) => state.user);
  const shippingAddressForm = useSelector((state) => state.buyNow.shippingFormData?.data);
  const cartAddress = useSelector((state) => state.confirmAddress?.shippingData)
  console.log("cart address", cartAddress);

  const [addressChange, setAddressChange] = useState(false);


  // console.log("shipping address form 34567 : ",shippingAddressForm);


  const [address, setAddress] = useState(null);
  const [deliveryLabel, setDeliveryLabel] = useState("");
  const [shippingFormData, setShippingFormData] = useState({
    f_name: "",
    phone_number: "",
    address: "",
    email: "",
    district: "",
    district_id: "",
    city: "",
    city_id: "",
    zip_code: "",
  });

  // State for billing address
  const [billingFormData, setBillingFormData] = useState({
    f_name: "",
    phone_number: "",
    address: "",
    email: "",
    district: "",
    district_id: "",
    city: "",
    city_id: "",
    zip_code: "",
  });

  useEffect(() => {
    formRef.current = {
      ...formRef.current,
      shippingData: {
        ...(formRef.current?.shippingData || {}),
      },
      billingData: {
        ...(formRef.current?.billingData || {}),
      },
    };
  }, [formRef]);
  // Handle delivery label selection
  const handleDeliveryLabelClick = (label) => {
    console.log("handle delivery label click ", label);
    setValue("deliveryLabel", label);
    setDeliveryLabel(label);
  };

  const fetchDefaultAddress = async (userId) => {
    if (!userId) return;
    try {
      const result = await OrderService.getDefaultAddress({
        user_id: userId
      });
      console.log("fetch default address  hsghdgshdgs: ", result.data.billing);
      setAddress(result.data);
    } catch (err) {
      console.error("default address fetching failed : ", err);
    }
  }

  useEffect(() => {
    fetchDefaultAddress(userAllDetails?.id);
  }, [userAllDetails?.id]);

  console.log("dhghhdghgd address_type : ", deliveryLabel)

  useEffect(() => {
    // Update shippingFormData when address is fetched
    if (address) {
      const shippingData = {
        f_name: cartAddress?.shipping?.f_name || address.shipping?.contact_name || userAllDetails?.name || "",
        phone_number: cartAddress?.shipping?.phone_number || address.shipping?.contact_phone || userAllDetails?.phone || "",
        address: cartAddress?.shipping?.address || address.shipping?.address || "",
        address_type: deliveryLabel || "",
        email: cartAddress?.shipping?.email || address.shipping?.email || userAllDetails?.email || "",
        district: cartAddress?.shipping?.district || address.shipping?.district || address.shipping?.district_name || address.shipping?.district?.name || "",
        district_id: cartAddress?.shipping?.district_id || address.shipping?.district_id || address.shipping?.district?.district_id || address.shipping?.district?.id || "",
        city: cartAddress?.shipping?.city || address.shipping?.city || address.shipping?.city_name || address.shipping?.city?.name || "",
        city_id: cartAddress?.shipping?.city_id || address.shipping?.city_id || address.shipping?.city?.city_id || address.shipping?.city?.id || "",
        zip_code: cartAddress?.shipping?.zip_code || address.shipping?.zip_code || "",
      };
      const billingData = {
        f_name: cartAddress?.billing?.f_name || address.billing?.contact_name || userAllDetails?.name || "",
        phone_number: cartAddress?.billing?.phone_number || address.billing?.contact_phone || userAllDetails?.phone || "",
        address: cartAddress?.billing?.address || address.billing?.address || "",
        address_type: deliveryLabel || "",
        email: cartAddress?.billing?.email || address.billing?.email || userAllDetails?.email || "",
        district: cartAddress?.billing?.district || address.billing?.district || address.billing?.district_name || address.billing?.district?.name || "",
        district_id: cartAddress?.billing?.district_id || address.billing?.district_id || address.billing?.district?.district_id || address.billing?.district?.id || "",
        city: cartAddress?.billing?.city || address.billing?.city || address.billing?.city_name || address.billing?.city?.name || "",
        city_id: cartAddress?.billing?.city_id || address.billing?.city_id || address.billing?.city?.city_id || address.billing?.city?.id || "",
        zip_code: cartAddress?.billing?.zip_code || address.billing?.zip_code || "",
      };

      setShippingFormData(shippingData);
      setBillingFormData(billingData);
      formRef.current = {
        ...formRef.current,
        shippingData,
        billingData,
      };
    }
  }, [
    address,
    deliveryLabel,
    cartAddress?.shipping?.f_name,
    cartAddress?.shipping?.phone_number,
    cartAddress?.shipping?.address,
    cartAddress?.shipping?.email,
    cartAddress?.shipping?.district,
    cartAddress?.shipping?.district_id,
    cartAddress?.shipping?.city,
    cartAddress?.shipping?.city_id,
    cartAddress?.shipping?.zip_code,
    cartAddress?.billing?.f_name,
    cartAddress?.billing?.phone_number,
    cartAddress?.billing?.address,
    cartAddress?.billing?.email,
    cartAddress?.billing?.district,
    cartAddress?.billing?.district_id,
    cartAddress?.billing?.city,
    cartAddress?.billing?.city_id,
    cartAddress?.billing?.zip_code,
    userAllDetails?.name,
    userAllDetails?.phone,
    userAllDetails?.email,
  ]); // This ensures shippingFormData updates when address changes

  console.log("shipping form data in address form : ", shippingFormData)

  console.log("fetch default address eliye : ", address);
  console.log("billingFormData : ddfff ", billingFormData);

  // State for "Same as Shipping" checkbox
  const [sameAsShipping, setSameAsShipping] = useState(false);
  const [createAccount, setCreateAccount] = useState(false);
  const [saveInformation, setSaveInformation] = useState(false);
  const dispatch = useDispatch();
  // Using useForm with validation schema
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm({
    resolver: yupResolver(validationSchema),
    defaultValues: {
      full_name: userAllDetails?.name || "",
      // province: userAllDetails?.province || "",
      phone_number: userAllDetails?.phone || "",
      // district: userAllDetails?.district || "",
      address: userAllDetails?.address || "",
      house_no: userAllDetails?.house_no || "",
      district: userAllDetails?.district || "",
      city: userAllDetails?.city || "",
      landmark: userAllDetails?.landmark || "",
    },
  });

  const getUniqueOptions = (values) => [...new Set(values.filter(Boolean))];
  const getDistrictId = (district) => district?.district_id || district?.id || "";
  const getDistrictName = (district) =>
    district?.district_name || district?.name_en || district?.name || district?.district || "";
  const getCityId = (city) => city?.city_id || city?.id || "";
  const getCityName = (city) => city?.city_name || city?.name_en || city?.name || city?.city || "";
  const shippingCities = shippingCityOptions || cityOptions;
  const billingCities = billingCityOptions || cityOptions;
  const districtNames = getUniqueOptions([
    ...districtOptions.map(getDistrictName),
    shippingFormData.district,
    billingFormData.district,
  ]);
  const shippingCityNames = getUniqueOptions([
    ...shippingCities.map(getCityName),
    shippingFormData.city,
  ]);
  const billingCityNames = getUniqueOptions([
    ...billingCities.map(getCityName),
    billingFormData.city,
  ]);

  const findDistrictByName = (districtName) =>
    districtOptions.find((district) => getDistrictName(district) === districtName);
  const findShippingCityByName = (cityName) =>
    shippingCities.find((city) => getCityName(city) === cityName);
  const findBillingCityByName = (cityName) =>
    billingCities.find((city) => getCityName(city) === cityName);

  // Handle input changes
  const handleInputChange = (field) => (event) => {
    const value = event.target.value;
    setShippingData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // Handle autocomplete changes
  const handleAutocompleteChange = (field) => (event, value) => {
    setShippingData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  console.log("set shipping data : ", setShippingData);

  // Handle shipping form input changes
  const handleShippingInputChange = (field) => (event) => {
    const value = event.target.value;
    setAddressChange(true);
    setShippingFormData((prev) => ({
      ...prev,
      [field]: value,
    }));

    // If same as shipping is checked, update billing form as well
    if (sameAsShipping) {
      setBillingFormData((prev) => ({
        ...prev,
        [field]: value,
      }));

      // Update ref with both shipping and billing
      formRef.current = {
        ...formRef.current,
        shippingData: {
          ...formRef.current.shippingData,
          [field]: value,
        },
        billingData: {
          ...formRef.current.billingData,
          [field]: value,
        },
        address_change: true,
      };

      console.log("form ref current xhhbdhd : ", formRef.current);
    } else {
      // Just update shipping data in ref
      formRef.current = {
        ...formRef.current,
        shippingData: {
          ...formRef.current.shippingData,
          [field]: value,
        },
        address_change: true,
      };
    }
  };

  // Handle billing form input changes
  const handleBillingInputChange = (field) => (event) => {
    const value = event.target.value;
    setAddressChange(true);
    setBillingFormData((prev) => ({
      ...prev,
      [field]: value,
    }));

    formRef.current = {
      ...formRef.current,
      billingData: {
        ...formRef.current.billingData,
        [field]: value,
      },
      address_change: true,
    };
  };

  // Handle shipping autocomplete changes
  const handleShippingAutocompleteChange = (field) => (event, value) => {
    const selectedCity = field === "city" ? findShippingCityByName(value) : null;
    const fieldUpdates = field === "city"
      ? { city: value || "", city_id: getCityId(selectedCity) }
      : { [field]: value };

    setAddressChange(true);
    setShippingFormData(prev => ({
      ...prev,
      ...fieldUpdates,
    }));

    if (sameAsShipping) {
      // If same as shipping is checked, also update billing data
      setBillingFormData(prev => ({
        ...prev,
        ...fieldUpdates,
      }));

      // Update ref with both shipping and billing
      formRef.current = {
        ...formRef.current,
        shippingData: {
          ...formRef.current.shippingData,
          ...fieldUpdates,
        },
        billingData: {
          ...formRef.current.billingData,
          ...fieldUpdates,
        },
        address_change: true,
      };
    } else {
      // Just update shipping data in ref
      formRef.current = {
        ...formRef.current,
        shippingData: {
          ...formRef.current.shippingData,
          ...fieldUpdates,
        },
        address_change: true,
      };
    }
  };

  const handleShippingDistrictChange = (event, value) => {
    const selectedDistrict = findDistrictByName(value);
    setAddressChange(true);
    setShippingFormData(prev => ({
      ...prev,
      district: value || "",
      district_id: getDistrictId(selectedDistrict),
      city: "",
      city_id: "",
    }));

    if (sameAsShipping) {
      setBillingFormData(prev => ({
        ...prev,
        district: value || "",
        district_id: getDistrictId(selectedDistrict),
        city: "",
        city_id: "",
      }));
    }

    formRef.current = {
      ...formRef.current,
      shippingData: {
        ...formRef.current.shippingData,
        district: value || "",
        district_id: getDistrictId(selectedDistrict),
        city: "",
        city_id: "",
      },
      ...(sameAsShipping
        ? {
          billingData: {
            ...formRef.current.billingData,
            district: value || "",
            district_id: getDistrictId(selectedDistrict),
            city: "",
            city_id: "",
          },
        }
        : {}),
      address_change: true,
    };

    onShippingDistrictChange?.(selectedDistrict);
    onDistrictChange?.(selectedDistrict);
    if (sameAsShipping) {
      onBillingDistrictChange?.(selectedDistrict);
    }
  };

  // Handle billing autocomplete changes
  const handleBillingAutocompleteChange = (field) => (event, value) => {
    console.log("handleBillingAutocompleteChange : ", value);
    const selectedCity = field === "city" ? findBillingCityByName(value) : null;
    const fieldUpdates = field === "city"
      ? { city: value || "", city_id: getCityId(selectedCity) }
      : { [field]: value };

    setAddressChange(true);
    console.log("address change : ", addressChange);

    setBillingFormData((prev) => ({
      ...prev,
      ...fieldUpdates,
    }));
    formRef.current = {
      ...formRef.current,
      billingData: {
        ...formRef.current.billingData,
        ...fieldUpdates,
      },
      address_change: true,
    };
  };

  const handleBillingDistrictChange = (event, value) => {
    const selectedDistrict = findDistrictByName(value);
    setAddressChange(true);
    setBillingFormData(prev => ({
      ...prev,
      district: value || "",
      district_id: getDistrictId(selectedDistrict),
      city: "",
      city_id: "",
    }));

    formRef.current = {
      ...formRef.current,
      billingData: {
        ...formRef.current.billingData,
        district: value || "",
        district_id: getDistrictId(selectedDistrict),
        city: "",
        city_id: "",
      },
      address_change: true,
    };

    onBillingDistrictChange?.(selectedDistrict);
    onDistrictChange?.(selectedDistrict);
  };

  // Handle same as shipping checkbox
  const handleSameAsShippingChange = (event) => {
    setAddressChange(true);
    const checked = event.target.checked;
    setSameAsShipping(checked);

    if (checked) {
      const latestShippingData = {
        ...shippingFormData,
        ...(formRef.current?.shippingData || {}),
      };
      const shippingDataCopy = {
        f_name: latestShippingData.f_name || "",
        phone_number: latestShippingData.phone_number || "",
        address: latestShippingData.address || "",
        email: latestShippingData.email || "",
        district: latestShippingData.district || "",
        district_id: latestShippingData.district_id || "",
        city: latestShippingData.city || "",
        city_id: latestShippingData.city_id || "",
        zip_code: latestShippingData.zip_code || "",
        address_type: latestShippingData.address_type || deliveryLabel || "",
      };

      setBillingFormData(shippingDataCopy);
      onBillingDistrictChange?.(findDistrictByName(shippingDataCopy.district));

      formRef.current = {
        ...formRef.current,
        shippingData: latestShippingData,
        billingData: shippingDataCopy,
        sameAsShipping: checked,
        address_change: true,
      };
    } else {
      const emptyBillingData = {
        f_name: "",
        phone_number: "",
        address: "",
        email: "",
        district: "",
        district_id: "",
        city: "",
        city_id: "",
        zip_code: "",
        address_type: "",
      };
      setBillingFormData(emptyBillingData);

      formRef.current = {
        ...formRef.current,
        billingData: emptyBillingData,
        sameAsShipping: checked,
        address_change: true,
      };
    }
  };



  const onSubmit = (data) => {

    dispatch(
      setShippingData({
        shipping: shippingFormData,
        billing: billingFormData,
      })
    );
    alert("Form submitted successfully!");
  };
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

  const renderAutocompleteInput = (params, placeholder, Icon) => (
    <TextField
      {...params}
      placeholder={placeholder}
      sx={inputSx}
      InputProps={{
        ...params.InputProps,
        startAdornment: startAdornment(Icon),
      }}
    />
  );

  const handleCreateAccountChange = (event) => {
    const checked = event.target.checked;
    setCreateAccount(checked);
    formRef.current = {
      ...formRef.current,
      checkoutPreferences: {
        ...formRef.current?.checkoutPreferences,
        createAccount: checked,
      },
    };
  };

  const handleSaveInformationChange = (event) => {
    const checked = event.target.checked;
    setSaveInformation(checked);
    formRef.current = {
      ...formRef.current,
      checkoutPreferences: {
        ...formRef.current?.checkoutPreferences,
        saveInformation: checked,
      },
    };
  };

  const handleSignInClick = () => {
    navigate(`/login`);
  };

  return (
    <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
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
              disabled={cartAddress?.shipping?.f_name}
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
              disabled={cartAddress?.shipping?.email}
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
              disabled={cartAddress?.shipping?.phone_number}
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

      <SectionCard
        sectionSx={sectionSx}
        primaryColor={primaryColor}
        mainText={mainText}
        mutedText={mutedText}
        step="2"
        title="Shipping Address"
        subtitle="Where should we deliver your order?"
      >
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <RequiredLabel>Address Line</RequiredLabel>
            <TextField
              placeholder="Enter your address"
              type="text"
              disabled={cartAddress?.shipping?.address}
              value={shippingFormData.address}
              onChange={handleShippingInputChange("address")}
              fullWidth
              sx={inputSx}
              InputProps={{ startAdornment: startAdornment(MapPin) }}
            />
          </Grid>

          <Grid item xs={12} md={4}>
            <RequiredLabel>District</RequiredLabel>
            <Autocomplete
              size="small"
              options={districtNames}
              disabled={cartAddress?.shipping?.district}
              value={shippingFormData.district || ""}
              onChange={handleShippingDistrictChange}
              fullWidth
              renderInput={(params) => renderAutocompleteInput(params, "Choose your district", MapPin)}
            />
          </Grid>

          <Grid item xs={12} md={4}>
            <RequiredLabel>City</RequiredLabel>
            <Autocomplete
              size="small"
              options={shippingCityNames}
              disabled={cartAddress?.shipping?.city}
              value={shippingFormData.city || ""}
              onChange={handleShippingAutocompleteChange("city")}
              fullWidth
              renderInput={(params) => renderAutocompleteInput(params, "Choose your city", MapPin)}
            />
          </Grid>

          <Grid item xs={12} md={4}>
            <RequiredLabel>Postal Code</RequiredLabel>
            <TextField
              placeholder="Enter postal code"
              type="number"
              disabled={cartAddress?.shipping?.zip_code}
              value={shippingFormData.zip_code}
              onChange={handleShippingInputChange("zip_code")}
              fullWidth
              sx={inputSx}
              InputProps={{ startAdornment: startAdornment(Hash) }}
            />
          </Grid>
        </Grid>
      </SectionCard>

      <SectionCard
        sectionSx={sectionSx}
        primaryColor={primaryColor}
        mainText={mainText}
        mutedText={mutedText}
        step="3"
        title="Billing Address"
        subtitle="Select your billing address."
        action={
          <FormControlLabel
            control={
              <Checkbox
                checked={sameAsShipping}
                onChange={handleSameAsShippingChange}
                size="small"
                sx={{
                  p: 0.5,
                  color: mutedText,
                  "&.Mui-checked": {
                    color: primaryColor,
                  },
                }}
              />
            }
            label={
              <Typography sx={{ color: mainText, fontSize: "14px", lineHeight: "18px" }}>
                Same as shipping address
              </Typography>
            }
            sx={{
              m: 0,
              whiteSpace: { xs: "normal", sm: "nowrap" },
              alignItems: "center",
              alignSelf: { xs: "flex-start", sm: "auto" },
            }}
          />
        }
      >
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <RequiredLabel>Address Line</RequiredLabel>
            <TextField
              placeholder="Enter your address"
              type="text"
              value={billingFormData.address}
              onChange={handleBillingInputChange("address")}
              disabled={sameAsShipping || cartAddress?.billing?.address}
              fullWidth
              sx={inputSx}
              InputProps={{ startAdornment: startAdornment(MapPin) }}
            />
          </Grid>

          <Grid item xs={12} md={4}>
            <RequiredLabel>District</RequiredLabel>
            <Autocomplete
              size="small"
              options={districtNames}
              value={billingFormData.district || ""}
              disabled={sameAsShipping || cartAddress?.billing?.district}
              onChange={handleBillingDistrictChange}
              fullWidth
              renderInput={(params) => renderAutocompleteInput(params, "Choose your district", MapPin)}
            />
          </Grid>

          <Grid item xs={12} md={4}>
            <RequiredLabel>City</RequiredLabel>
            <Autocomplete
              size="small"
              options={billingCityNames}
              value={billingFormData.city || ""}
              onChange={handleBillingAutocompleteChange("city")}
              disabled={sameAsShipping || cartAddress?.billing?.city}
              fullWidth
              renderInput={(params) => renderAutocompleteInput(params, "Choose your city", MapPin)}
            />
          </Grid>

          <Grid item xs={12} md={4}>
            <RequiredLabel>Postal Code</RequiredLabel>
            <TextField
              placeholder="Enter postal code"
              type="number"
              value={billingFormData.zip_code}
              onChange={handleBillingInputChange("zip_code")}
              disabled={sameAsShipping || cartAddress?.billing?.zip_code}
              fullWidth
              sx={inputSx}
              InputProps={{ startAdornment: startAdornment(Hash) }}
            />
          </Grid>

          <Grid item xs={12}>
            <Typography sx={{ color: mainText, fontSize: "15px", fontWeight: 700, mt: 0.5 }}>
              Billing Contact
            </Typography>
          </Grid>

          <Grid item xs={12} md={4}>
            <RequiredLabel>Full Name</RequiredLabel>
            <TextField
              fullWidth
              placeholder="Enter your full name"
              value={billingFormData.f_name}
              onChange={(e) => {
                const onlyLetters = e.target.value.replace(/[^A-Za-z\s]/g, "");
                handleBillingInputChange("f_name")({ target: { value: onlyLetters } });
              }}
              disabled={sameAsShipping || cartAddress?.billing?.f_name}
              sx={inputSx}
              InputProps={{ startAdornment: startAdornment(User) }}
            />
          </Grid>

          <Grid item xs={12} md={4}>
            <RequiredLabel>Email Address</RequiredLabel>
            <TextField
              placeholder="Enter your email"
              value={billingFormData.email}
              onChange={handleBillingInputChange("email")}
              disabled={sameAsShipping || cartAddress?.billing?.email}
              fullWidth
              sx={inputSx}
              InputProps={{ startAdornment: startAdornment(Mail) }}
            />
          </Grid>

          <Grid item xs={12} md={4}>
            <RequiredLabel>Phone Number</RequiredLabel>
            <TextField
              placeholder="Enter your phone number"
              type="number"
              value={billingFormData.phone_number}
              onChange={handleBillingInputChange("phone_number")}
              disabled={sameAsShipping || cartAddress?.billing?.phone_number}
              fullWidth
              sx={inputSx}
              InputProps={{ startAdornment: startAdornment(Phone) }}
            />
          </Grid>
        </Grid>
      </SectionCard>

      {!userAllDetails?.id && (
        <Box sx={{ px: { xs: 0.25, md: 0.5 } }}>
          <PreferenceCheckbox
            checked={saveInformation}
            onChange={handleSaveInformationChange}
            label="Save this information for next time"
          />
        </Box>
      )}
    </Box>
  );
};

export default AddressForm;
