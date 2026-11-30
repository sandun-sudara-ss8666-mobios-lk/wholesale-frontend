/* eslint-disable no-unused-vars, no-empty */
import { useState, useEffect } from "react";
import {useThemeConfig} from "../../../../context/themeHooks.js";
import PropTypes from "prop-types";
// import { Modal, Box, Button, Typography, Grid } from "@mui/material";
import { useForm } from "react-hook-form";
// import { yupResolver } from "@hookform/resolvers/yup";
// import { apiPost } from "../../../../api/apiManager";
import Swal from "sweetalert2";
// import editCategorySchema from "../../../../schema/CategorySetup/addCategorySchema";
import {
  Box,
  Radio,
  RadioGroup,
  FormControlLabel,
  Typography,
  Button,
  Modal,
  Autocomplete,
  FormGroup,
  Checkbox,
} from "@mui/material";
import CreditCardIcon from "@mui/icons-material/CreditCard"; // Icon for the Pay Now button
import { useNavigate } from "@/lib/router";
import { Grid } from "lucide-react";
import TextField from "../../../../components/textfield/TextField";
import { CITY } from "../../../../utils/constants.js";
import { useDispatch, useSelector } from "react-redux";
import OrderService from "../../../../service/createOrder/OrderService.js";
import { setShippingData } from "../../../../features/confirmAddress.js";

// import Autocomplete from "@mui/material";

PaymentMethod.propTypes = {
  config: PropTypes.object.isRequired,
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onConfigUpdated: PropTypes.func.isRequired,
};

export default function PaymentMethod({
  config,
  open,
  onClose,
  onConfigUpdated,
}) {
  const {themeConfig} = useThemeConfig();
  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    // resolver: yupResolver(editCategorySchema),
    defaultValues: {
      Email: config?.email || "",
      priority: config?.priority || "",
    },
  });
  const cities = CITY.map((cities) => cities.name_en);
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const { user: userAllDetails } = useSelector((state) => state.user);
  const [address, setAddress] = useState(null);
  const [sameAsShipping, setSameAsShipping] = useState(false);
  const [deliveryLabel, setDeliveryLabel] = useState("");
  const dispatch = useDispatch();
  let address_change =false;
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [shippingFormData, setShippingFormData] = useState({
    f_name: "",
    phone_number: "",
    address: "",
    email: "",
    city: "",
    zip_code: "",
  });
  

  // State for billing address
  const [billingFormData, setBillingFormData] = useState({
    f_name: "",
    phone_number: "",
    address: "",
    email: "",
    city: "",
    zip_code: "",
  });
  
  const navigate = useNavigate();
  const Toast = Swal.mixin({
    toast: true,
    position: "bottom-right",
    showConfirmButton: false,
    timer: 3000,
    timerProgressBar: true,
  });

  
  const fetchDefaultAddress = async (userId) => {
    try{
       const result = await OrderService.getDefaultAddress({
        user_id : userId
      });
      console.log("fetch default address  hsghdgshdgs: ",result.data.billing);
      setAddress(result.data);
    }catch(err){
      console.error("default address fetching failed : ",err);
    }
  }

   useEffect(() => {
    fetchDefaultAddress(userAllDetails?.id);
   }, [userAllDetails?.id]);

   useEffect(() => {
    // Update shippingFormData when address is fetched
    if (address) {
      setShippingFormData({
        f_name: address.shipping?.contact_name || "",
        phone_number: address.shipping?.contact_phone || "",
        address: address.shipping?.address || "",
        address_type: deliveryLabel || "",
        email: address.shipping?.email || userAllDetails?.email || "",
        city: address.shipping?.city || "",
        zip_code: address.shipping?.zip_code || "",
      });
      setBillingFormData({
        f_name: address.billing?.contact_name  || "",
        phone_number: address.billing?.contact_phone || "",
        address: address.billing?.address || "",
        address_type: deliveryLabel || "",
        email: address.billing?.email || userAllDetails?.email || "",
        city: address.billing?.city || "",
        zip_code: address.billing?.zip_code || "",
      });
    }
  }, [address,deliveryLabel]); // This ensures shippingFormData updates when address changes

  
// Handle shipping form input changes
const handleShippingInputChange = (field) => (event) => {
    const value = event.target.value;
    address_change = true;
    console.log("address change : ",address_change);
    console.log("same as shipping : ",value);
    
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

    } else {
      // Just update shipping data in ref
      
    }
  };

  // Handle billing form input changes
  const handleBillingInputChange = (field) => (event) => {
    const value = event.target.value;
    address_change = true;
    setBillingFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
 
  };

  // Handle shipping autocomplete changes
  const handleShippingAutocompleteChange = (field) => (event, value) => {
    setShippingFormData(prev => ({
      ...prev,
      [field]: value,
    }));
  address_change = true;
    if (sameAsShipping) {
      // If same as shipping is checked, also update billing data
      setBillingFormData(prev => ({
        ...prev,
        [field]: value,
      }));
  
      
    } else {
      
    }
  };

  // Handle billing autocomplete changes
  const handleBillingAutocompleteChange = (field) => (event, value) => {
    address_change = true;
    setBillingFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
    
  };

  // Handle same as shipping checkbox
  const handleSameAsShippingChange = (event) => {
    const checked = event.target.checked;
    address_change = true;
    setSameAsShipping(checked);

    if (checked) {
      // Copy shipping address to billing address
      const shippingDataCopy = {
        f_name: shippingFormData.f_name,
        phone_number: shippingFormData.phone_number,
        address: shippingFormData.address,
        email: shippingFormData.email,
        city: shippingFormData.city,
        zip_code: shippingFormData.zip_code,
      };

      setBillingFormData(shippingFormData);

      
    } else {
      // Clear billing address
      const emptyBillingData = {
        f_name: "",
        phone_number: "",
        address: "",
        email: "",
        city: "",
        zip_code: "",
      };
      setBillingFormData(emptyBillingData);

      
    }
  };

  const handleUpdate = async () => {
    dispatch(
          setShippingData({
            shipping: shippingFormData,
            billing: billingFormData,
          })
        );
        console.log("address change : ",address_change);
        
        onClose();     
  };
  
  return (
    <Modal open={open} onClose={onClose} aria-labelledby="edit-category-modal">
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: 2,
          backgroundColor: themeConfig.colors.background.paper,
          boxShadow: 1,
          borderRadius: 2,
          padding: { xs: 1.5, sm: 2 },
          width: { xs: "95%", sm: "85%", md: "720px" },
          maxWidth: "750px",
          maxHeight: "90vh",
          overflowY: "auto",
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
        }}
      >
        <Box
          sx={{
            width: "100%",
            padding: "3% ",
            borderRadius: "10px",
            backgroundColor: themeConfig.colors.background.paper,
            border: `1px solid ${themeConfig.colors.border}`,
          }}
        >
          <Box display="flex" flexDirection="row">
            <Typography
              variant="h5"
              fontWeight="500px"
              sx={{ marginBottom: "20px" }}
              fontSize={"18px"}
            >
              Shipping Address
            </Typography>
            <Box sx={{ flexGrow: 1 }}></Box>
            <Box sx={{ flexGrow: 1 }}></Box>
            {/* <Box display="flex">
            <Box display="flex" flexDirection="column">
              <Button
                variant="text"
                startIcon={
                  <HomeOutlinedIcon
                    fontSize="large"
                    fullWidth
                    sx={{ ml: "12px" }}
                  />
                }
                onClick={() => handleDeliveryLabelClick("home")}
                sx={{
                  borderRadius: "5px", // Make the button circular
                  minWidth: "30px", // Ensure it’s a square
                  width: "70%",
                  height: "45px",
                  flex: "1 1 auto",
                  padding: "10 0",
                  backgroundColor:
                    watch("deliveryLabel") === "home" ? "#4E148C" : "#f0f0f0",
                  color: watch("deliveryLabel") === "home" ? "#fff" : "#000",
                  textTransform: "none",
                  // border: "1px solid #ccc",
                  "&:hover": {
                    backgroundColor:
                      watch("deliveryLabel") === "home" ? "#4E148C" : "#f0f0f0",
                  },
                }}
              />
              {/* Home */}
            {/* </Button> */}

            {/* <Typography fontWeight={500} fontSize="15px" lineHeight="20px">
                Home
              </Typography> */}
            {/* </Box> */}
            {/* <Box display="flex" flexDirection="column">
              <Button
                variant="text"
                startIcon={
                  <BusinessIcon
                    fontSize="large"
                    fullWidth
                    sx={{ ml: "12px" }}
                  />
                }
                onClick={() => handleDeliveryLabelClick("office")}
                sx={{
                  borderRadius: "5px", // Make the button circular
                  minWidth: "30px", // Ensure it’s a square
                  width: "70%",
                  height: "45px",
                  flex: "1 1 auto",
                  padding: "10 0",
                  backgroundColor:
                    watch("deliveryLabel") === "office" ? "#4E148C" : "#f0f0f0",
                  color: watch("deliveryLabel") === "office" ? "#fff" : "#000",
                  textTransform: "none",
                  // border: "1px solid #ccc",
                  "&:hover": {
                    backgroundColor:
                      watch("deliveryLabel") === "office"
                        ? "#4E148C"
                        : "#f0f0f0",
                  },
                }}
              >
                {/* Office */}
            {/* </Button>
              <Typography fontWeight={500} fontSize="15px" lineHeight="20px">
                Office
              </Typography>
            </Box> */}
            {/* </Box>  */}
          </Box>
          {/* Form */}
          <form
          // onSubmit={handleSubmit(onSubmit)}
          >
            {/* First Name */}
            <Box display="flex" gap={2} width="100%">
              {/* Full Name */}
              <Box flex={1}>
                <Typography
                  color={themeConfig.colors.text.secondary}
                  fontSize={"14px"}
                  lineHeight={"20px"}
                  fontWeight={"500"}
                >
                  Full Name <span style={{ color: "red" }}>*</span>
                </Typography>
                <TextField fullWidth placeholder="Enter your full name" value={shippingFormData.f_name}
                onChange={handleShippingInputChange("f_name")} />
              </Box>

              {/* Phone Number */}
              <Box flex={1}>
                <Typography
                  color={themeConfig.colors.text.secondary}
                  fontSize={"14px"}
                  lineHeight={"20px"}
                  fontWeight={"500"}
                >
                  Phone Number <span style={{ color: "red" }}>*</span>
                </Typography>
                <TextField
                  fullWidth
                  type="number"
                  placeholder="Enter Your phone number"
                  value={shippingFormData.phone_number}
                onChange={handleShippingInputChange("phone_number")}
                />
              </Box>
            </Box>
            <Box display="flex" gap={2} width="100%">
              <Box flex={1}>
                <Typography
                  color={themeConfig.colors.text.secondary}
                  fontSize={"14px"}
                  lineHeight={"20px"}
                  fontWeight={"500"}
                >
                  Email <span style={{ color: "red" }}>*</span>
                </Typography>

                <TextField
                  placeholder="Enter your Email"
                  value={shippingFormData.email}
                  onChange={handleShippingInputChange("email")}
                  fullWidth
                  // backgroundColor="#F3F3F3"
                />
                {/* )} */}
              </Box>

              <Box flex={1}>
                <Typography
                  color={themeConfig.colors.text.secondary}
                  fontSize={"14px"}
                  lineHeight={"20px"}
                  fontWeight={"500"}
                >
                  City <span style={{ color: "red" }}>*</span>
                </Typography>
                <Autocomplete
                  size="small"
                  options={cities}
                  value={shippingFormData.city}
                  onChange={handleShippingAutocompleteChange("city")}
                  fullWidth
                  sx={{
                    flex: "1 1 45%",
                    //  backgroundColor: "#F3F3F3"
                  }}
                  renderInput={(params) => (
                    <TextField {...params} placeholder="Choose Your City" />
                  )}
                />
              </Box>
            </Box>
            <Box display="flex" gap={2} width="100%">
              <Box flex={1}>
                <Typography
                  color={themeConfig.colors.text.secondary}
                  fontSize={"14px"}
                  lineHeight={"20px"}
                  fontWeight={"500"}
                >
                  Address <span style={{ color: "red" }}>*</span>
                </Typography>

                <TextField
                  placeholder="Enter Your Address"
                  type="text"
                  value={shippingFormData.address}
                  onChange={handleShippingInputChange("address")}
                  fullWidth
                  // backgroundColor="#F3F3F3"
                />
              </Box>

              <Box flex={1}>
                <Typography
                  color={themeConfig.colors.text.secondary}
                  fontSize={"14px"}
                  lineHeight={"20px"}
                  fontWeight={"500"}
                >
                  Postal Code <span style={{ color: "red" }}>*</span>
                </Typography>
                <TextField
                  placeholder="Enter Your Postal Code"
                  type="number"
                  value={shippingFormData.zip_code}
                  onChange={handleShippingInputChange("zip_code")}
                  fullWidth
                  // backgroundColor="#F3F3F3"
                />
              </Box>
            </Box>
          </form>
        </Box>

        <Box
          sx={{
            width: "100%",
            padding: "3% ",
            borderRadius: "10px",
            backgroundColor: themeConfig.colors.background.paper,
            border: `1px solid ${themeConfig.colors.border}`,
            marginTop: "5px",
          }}
        >
          <Box display="flex" flexDirection="row">
            <Typography
              variant="h5"
              fontWeight="500px"
              sx={{ marginBottom: "20px" }}
              fontSize={"18px"}
            >
              Billing Address
            </Typography>
            <Box sx={{ flexGrow: 1 }}></Box>

            <FormGroup>
              <FormControlLabel
                control={
                  <Checkbox
                      checked={sameAsShipping}
                      onChange={handleSameAsShippingChange}
                    sx={{
                      color: themeConfig.colors.primary.darker, // Default checkbox color
                      "&.Mui-checked": {
                        color: themeConfig.colors.primary.darker, // Checked checkbox color
                      },
                    }}
                  />
                }
                label="Same as Shipping Address"
                sx={{ fontWeight: "500", color: themeConfig.colors.primary.darker, fontSize: "12px" }}
              />
            </FormGroup>
          </Box>
          {/* First Name */}
          <Box display="flex" gap={2} width="100%">
          <Box flex={1}>
            <Typography
              color={themeConfig.colors.text.secondary}
              fontSize={"14px"}
              lineHeight={"20px"}
              fontWeight={"500"}
            >
              Full Name <span style={{ color: "red" }}>*</span>
            </Typography>

            <TextField
              fullWidth
              // backgroundColor="#F3F3F3"
              placeholder="Enter your full name"
              value={billingFormData.f_name}
              onChange={handleBillingInputChange("f_name")}
              disabled={sameAsShipping}
            />
            {/* )} */}
          </Box>
          {/* Phone Number */}
          <Box flex={1}>
            <Typography
              color={themeConfig.colors.text.secondary}
              fontSize={"14px"}
              lineHeight={"20px"}
              fontWeight={"500"}
            >
              Phone Number <span style={{ color: "red" }}>*</span>
            </Typography>

            <TextField
              placeholder="Enter Your phone number"
              value={billingFormData.phone_number}
              onChange={handleBillingInputChange("phone_number")}
              disabled={sameAsShipping}
              type="number"
              fullWidth
              // backgroundColor="#F3F3F3"
            />
            {/* )} */}
          </Box>
          </Box>
          <Box display="flex" gap={2} width="100%">
          <Box flex={1}>
            <Typography
              color={themeConfig.colors.text.secondary}
              fontSize={"14px"}
              lineHeight={"20px"}
              fontWeight={"500"}
            >
              Email <span style={{ color: "red" }}>*</span>
            </Typography>

            <TextField
              placeholder="Enter your Email"
              value={billingFormData.email}
              onChange={handleBillingInputChange("email")}
              disabled={sameAsShipping}
              fullWidth
              // backgroundColor="#F3F3F3"
            />
            {/* )} */}
          </Box>

          <Box flex={1}>
            <Typography
              color={themeConfig.colors.text.secondary}
              fontSize={"14px"}
              lineHeight={"20px"}
              fontWeight={"500"}
            >
              City <span style={{ color: "red" }}>*</span>
            </Typography>
            <Autocomplete
              size="small"
              options={cities}
              value={billingFormData.city}
              onChange={handleBillingAutocompleteChange("city")}
              disabled={sameAsShipping}
              fullWidth
              sx={{
                flex: "1 1 45%",
                //  backgroundColor: "#F3F3F3"
              }}
              renderInput={(params) => (
                <TextField {...params} placeholder="Choose Your City" />
              )}
            />
          </Box>
          </Box>
          <Box display="flex" gap={2} width="100%">
          <Box flex={1}>
            <Typography
              color={themeConfig.colors.text.secondary}
              fontSize={"14px"}
              lineHeight={"20px"}
              fontWeight={"500"}
            >
              Address <span style={{ color: "red" }}>*</span>
            </Typography>

            <TextField
              placeholder="Enter Your Address"
              type="text"
              value={billingFormData.address}
              onChange={handleBillingInputChange("address")}
              disabled={sameAsShipping}
              fullWidth
              // backgroundColor="#F3F3F3"
            />
          </Box>

          <Box flex={1}>
            <Typography
              color={themeConfig.colors.text.secondary}
              fontSize={"14px"}
              lineHeight={"20px"}
              fontWeight={"500"}
            >
              Postal Code <span style={{ color: "red" }}>*</span>
            </Typography>
            <TextField
              placeholder="Enter Your Postal Code"
              type="number"
              value={billingFormData.zip_code}
              onChange={handleBillingInputChange("zip_code")}
              disabled={sameAsShipping}
              fullWidth
              // backgroundColor="#F3F3F3"
            />
          </Box>
          </Box>
        </Box>
        <Box
          sx={{
            display: "flex",
            flexDirection: "row",
            justifyContent: "flex-end",
            gap: 1,
            // marginTop: 1,
            // marginRight: 1,
          }}
        >
          <Button
            sx={{ width: "100px", textTransform: "none" }}
            variant="contained"
            onClick={handleUpdate}
          >
            Save
          </Button>
        </Box>
      </Box>
      
    </Modal>
    
  );
}
