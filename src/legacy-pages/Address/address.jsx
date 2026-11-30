import { useEffect, useState } from "react";
import {useThemeConfig} from "../../context/themeHooks.js";
import {
  Box,
  Typography,
  Grid,
  Autocomplete,
} from "@mui/material";
import TextField from "../../components/textfield/TextField.jsx";
import { useDispatch, useSelector } from "react-redux";
import { yupResolver } from "@hookform/resolvers/yup";
import { validationSchema } from "../../schema/DelivaryInfo.schema.js";
import { useForm } from "react-hook-form";
import { CITY } from "../../utils/constants.js";
import OrderService from "../../service/createOrder/OrderService.js";
import { setShippingData } from "../../features/buyNowSlice.js";

const Address = ({ formRef }) => {
  const {themeConfig} = useThemeConfig();
  const cities = CITY.map((cities) => cities.name_en);
  const { user: userAllDetails } = useSelector((state) => state.user);
  const [address, setAddress] = useState(null);
  const [shippingFormData, setShippingFormData] = useState({});
  const [billingFormData, setBillingFormData] = useState({});

  const dispatch = useDispatch();

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm({
    resolver: yupResolver(validationSchema),
  });

  // Fetch default address
  const fetchDefaultAddress = async (userId) => {
    try {
      const result = await OrderService.getDefaultAddress({ user_id: userId });
      setAddress(result.data);
      console.log("aaaaa", address)
    } catch (err) {
      console.error("default address fetching failed: ", err);
    }
  };

  useEffect(() => {
    fetchDefaultAddress(userAllDetails?.id);
  }, [userAllDetails?.id]);

  useEffect(() => {
    if (address) {
      const cities = CITY.map((c) => c.name_en);

      const shippingCity =
        cities.find((c) => c.toLowerCase() === address.shipping?.city?.toLowerCase()) || "";

      const billingCity =
        cities.find((c) => c.toLowerCase() === address.billing?.city?.toLowerCase()) || "";

      const shipping = {
        f_name: address.shipping?.contact_name || userAllDetails?.name || "",
        phone_number: address.shipping?.contact_phone || userAllDetails?.phone || "",
        email: address.shipping?.email || userAllDetails?.email || "",
        address: address.shipping?.address || "",
        city: shippingCity,
        zip_code: address.shipping?.zip_code || "",
      };

      const billing = {
        f_name: address.billing?.contact_name || userAllDetails?.name || "",
        phone_number: address.billing?.contact_phone || userAllDetails?.phone || "",
        email: address.billing?.email || userAllDetails?.email || "",
        address: address.billing?.address || "",
        city: billingCity,
        zip_code: address.billing?.zip_code || "",
      };

      setShippingFormData(shipping);
      setBillingFormData(billing);

      formRef.current = {
        shippingData: shipping,
        billingData: billing,
      };
    }
  }, [address]);

  // Shipping Handlers
  const handleShippingInputChange = (field) => (event) => {
    const value = event.target.value;
    const updated = { ...shippingFormData, [field]: value };
    setShippingFormData(updated);
    formRef.current = {
      ...formRef.current,
      shippingData: updated,
    };
  };

  const handleShippingAutocompleteChange = (field) => (event, value) => {
    const updated = { ...shippingFormData, [field]: value };
    setShippingFormData(updated);
    formRef.current = {
      ...formRef.current,
      shippingData: updated,
    };
  };

  // Billing Handlers
  const handleBillingInputChange = (field) => (event) => {
    const value = event.target.value;
    const updated = { ...billingFormData, [field]: value };
    setBillingFormData(updated);
    formRef.current = {
      ...formRef.current,
      billingData: updated,
    };
  };

  const handleBillingAutocompleteChange = (field) => (event, value) => {
    const updated = { ...billingFormData, [field]: value };
    setBillingFormData(updated);
    formRef.current = {
      ...formRef.current,
      billingData: updated,
    };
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

  return (
    <>
      <Box sx={{ width: "100%" }}>
        <Typography variant="h6" sx={{ mb: 2 }}>
          Shipping Address
        </Typography>
        <Grid container spacing={3}>
          {/* <Grid item xs={12} sm={6}>
            <Typography
              color={themeConfig.colors.text.secondary}
              fontSize={"14px"}
              lineHeight={"20px"}
              fontWeight={"500"}
            >
              Full Name
            </Typography>

            <TextField
              fullWidth
              placeholder="Full Name"
              value={shippingFormData.f_name}
              onChange={handleShippingInputChange("f_name")}
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <Typography
              color={themeConfig.colors.text.secondary}
              fontSize={"14px"}
              lineHeight={"20px"}
              fontWeight={"500"}
            >
              Phone Number
            </Typography>
            <TextField
              placeholder="Enter Your phone number"
              value={shippingFormData.phone_number || null}
              onChange={handleShippingInputChange("phone_number")}
              fullWidth
              type="text" // <- change this from "number"
              inputMode="numeric"
              pattern="[0-9]*"
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <Typography
              color={themeConfig.colors.text.secondary}
              fontSize={"14px"}
              lineHeight={"20px"}
              fontWeight={"500"}
            >
              Email
            </Typography>

            <TextField
              fullWidth
              placeholder="Email"
              value={shippingFormData.email}
              onChange={handleShippingInputChange("email")}
            />
          </Grid> */}

          <Grid item xs={12} sm={6}>
            <Typography
              color={themeConfig.colors.text.secondary}
              fontSize={"14px"}
              lineHeight={"20px"}
              fontWeight={"500"}
            >
              City
            </Typography>

            <Autocomplete
              size="small"
              options={cities}
              value={shippingFormData.city || null}
              onChange={handleShippingAutocompleteChange("city")}
              renderInput={(params) => (
                <TextField {...params} placeholder="Choose Your City" />
              )}
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <Typography
              color={themeConfig.colors.text.secondary}
              fontSize={"14px"}
              lineHeight={"20px"}
              fontWeight={"500"}
            >
              Address
            </Typography>

            <TextField
              fullWidth
              placeholder="Address"
              value={shippingFormData.address}
              onChange={handleShippingInputChange("address")}
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <Typography
              color={themeConfig.colors.text.secondary}
              fontSize={"14px"}
              lineHeight={"20px"}
              fontWeight={"500"}
            >
              Postal Code
            </Typography>

            <TextField
              fullWidth
              placeholder="Postal Code"
              type="number"
              value={shippingFormData.zip_code}
              onChange={handleShippingInputChange("zip_code")}
            />
          </Grid>
        </Grid>
      </Box>

      <Box sx={{ width: "100%", mt: 4 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>
          Billing Address
        </Typography>
        <Grid container spacing={3}>
          {/* <Grid item xs={12} sm={6}>
            <Typography
              color={themeConfig.colors.text.secondary}
              fontSize={"14px"}
              lineHeight={"20px"}
              fontWeight={"500"}
            >
              Full Name
            </Typography>

            <TextField
              fullWidth
              placeholder="Full Name"
              value={billingFormData.f_name}
              onChange={handleBillingInputChange("f_name")}
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <Typography
              color={themeConfig.colors.text.secondary}
              fontSize={"14px"}
              lineHeight={"20px"}
              fontWeight={"500"}
            >
              Phone Number
            </Typography>

            <TextField
              placeholder="Enter Your phone number"
              value={billingFormData.phone_number || null}
              onChange={handleBillingInputChange("phone_number")}
              fullWidth
              type="text" // <- change this from "number"
              inputMode="numeric"
              pattern="[0-9]*"
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <Typography
              color={themeConfig.colors.text.secondary}
              fontSize={"14px"}
              lineHeight={"20px"}
              fontWeight={"500"}
            >
              Email
            </Typography>

            <TextField
              fullWidth
              placeholder="Email"
              value={billingFormData.email}
              onChange={handleBillingInputChange("email")}
            />
          </Grid> */}

          <Grid item xs={12} sm={6}>
            <Typography
              color={themeConfig.colors.text.secondary}
              fontSize={"14px"}
              lineHeight={"20px"}
              fontWeight={"500"}
            >
              City
            </Typography>

            <Autocomplete
              size="small"
              options={cities}
              value={billingFormData.city || null}
              onChange={handleBillingAutocompleteChange("city")}
              renderInput={(params) => (
                <TextField {...params} placeholder="Choose Your City" />
              )}
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <Typography
              color={themeConfig.colors.text.secondary}
              fontSize={"14px"}
              lineHeight={"20px"}
              fontWeight={"500"}
            >
              Address
            </Typography>

            <TextField
              fullWidth
              placeholder="Address"
              value={billingFormData.address}
              onChange={handleBillingInputChange("address")}
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <Typography
              color={themeConfig.colors.text.secondary}
              fontSize={"14px"}
              lineHeight={"20px"}
              fontWeight={"500"}
            >
              Postal Code
            </Typography>

            <TextField
              fullWidth
              placeholder="Postal Code"
              type="number"
              value={billingFormData.zip_code}
              onChange={handleBillingInputChange("zip_code")}
            />
          </Grid>
        </Grid>
      </Box>
    </>
  );
};

export default Address;
