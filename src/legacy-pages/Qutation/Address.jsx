import { useEffect, useRef, useState } from "react";
import { Box, Button, Typography } from "@mui/material";
import AddressForm from "@/pages/Address/address.jsx";
import { useSelector } from "react-redux";
import OrderService from "../../service/createOrder/OrderService.js";
import Swal from "sweetalert2";
import {useThemeConfig} from "../../context/themeHooks.js";

function Address() {
  const {themeConfig} = useThemeConfig();

  const formRef = useRef({});
  const { user: userAllDetails } = useSelector((state) => state.user);
  const [address, setAddress] = useState(null);
  const shippingAddressForm = useSelector(
    (state) => state.buyNow.shippingFormData?.data
  );
  console.log("shippingAddressForm : ", shippingAddressForm);

  const fetchDefaultAddress = async (userId) => {
    try {
      const result = await OrderService.getDefaultAddress({
        user_id: userId,
      });
      console.log("fetch default address rukshan: ", result.data);
      setAddress(result.data); // Update address state
    } catch (err) {
      console.error("default address fetching failed: ", err);
    }
  };

  useEffect(() => {
    fetchDefaultAddress(userAllDetails?.id);
  }, [userAllDetails?.id]);

  const isAddressFormEmpty = !address || Object.keys(address).length === 0;
  console.log("isAddressFormEmpty: ", isAddressFormEmpty);
  const handleAddAddress = async () =>{
    try{
      const shippingData = formRef.current?.shippingData || {};
      const billingData = formRef.current?.billingData || {};
      console.log("shippingData", shippingData);
      
    const AddShipping={
      
      user_id: userAllDetails?.id,
      type: "SHIPPING",
      contact_name: shippingData?.f_name || "",
      contact_phone: shippingData?.phone_number || "",
      email: shippingData?.email || "",
      address_type: shippingData?.address_type || "Home",
      country: shippingData?.country || "Sri Lanka" ,
      city: shippingData?.city || "",
      zip_code: parseInt(shippingData?.zip_code) || "",
      address: shippingData?.address || "",
    }
    console.log("AddShipping", AddShipping);
    const result = await OrderService.addAddress(AddShipping);
    console.log("result", result);

    const AddBilling = {
      user_id: userAllDetails?.id,
      type: "BILLING",
      contact_name: billingData?.f_name || "",
      contact_phone: billingData?.phone_number || "",
      email: billingData?.email || "",
      address_type: billingData?.address_type || "Home" ,
      country: billingData?.country || "Sri Lanka" ,
      city: billingData?.city || "",
      zip_code: parseInt(billingData?.zip_code) || "",
      address: billingData?.address || "",
    };
    console.log("AddBilling", AddBilling);
    const result2 = await OrderService.addAddress(AddBilling);
    console.log("result2", result2);

    }
    catch(err){
      console.error("default address fetching failed : ",err);
    }

  };
  
  const handleUpdateAddress = async () => {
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
    try {
      const shippingData = formRef.current?.shippingData || {};
      const billingData = formRef.current?.billingData || {};
      
      const UpDateShipping = {
        id: address.shipping.id,
        contact_name: shippingData?.f_name || address.shipping?.contact_name,
      contact_phone:
        shippingData?.phone_number || address.shipping?.contact_phone,
      email: shippingData?.email || address.shipping?.email,
      address_type:
        shippingData?.address_type || address.shipping?.address_type || "Home",
      country: shippingData?.country || address.shipping?.country || "Sri Lanka",
      city: shippingData?.city || address.shipping?.city,
      zip_code: parseInt(shippingData?.zip_code || address.shipping?.zip_code),
      address: shippingData?.address || address.shipping?.address,
      };
      console.log("UpDateShipping", UpDateShipping);
      const shipResponse = await OrderService.pushUpdateAddress(UpDateShipping);
      console.log("shipResponse", shipResponse);
      

      const UpDateBilling = {
        id: address.billing?.id,
        contact_name: billingData?.f_name || address.billing?.contact_name,
        contact_phone: billingData?.phone_number || address.billing?.contact_phone,
        email: billingData?.email || address.billing?.email,
        address_type: address.billing?.address_type || "Home",
        country: address.billing?.country || "Sri Lanka",
        city: billingData?.city || address.billing?.city || "colombo",
        zip_code: parseInt(billingData?.zip_code || address.billing?.zip_code),
        address: billingData?.address || address.billing?.address,
      };
      console.log("UpDateBilling", UpDateBilling);
      const billResponse = await OrderService.pushUpdateAddress(UpDateBilling);

      Toast.fire({
        icon: "success",
        text: `Your shipping and billing addresses have been successfully updated.`,
      });
    } catch (error) {
      console.error(
        "Update Address error:",
        error.response?.data || error.message
      );
      
    }
  };

  return (
    <>
      <Typography variant="h6" fontWeight={500}>
        Addresses
      </Typography>
      <Box
        sx={{
           bgcolor: themeConfig.colors.background.neutral,
          width: "100%",
          height: "510px",
          overflowY:"auto",
          borderRadius: "10px",
          marginTop: 1,
          display: "flex", // Flexbox layout
          flexDirection: "column", // Arrange items vertically
          p:2,
          mt:"3px"
        }}
      >
        {/* <Typography variant="h5" fontWeight={400} sx={{ mb: 2 }}>
          Delivery Address Information
        </Typography> */}
        <AddressForm formRef={formRef} />

        {/* Spacer box to push the button to the bottom */}
        <Box />

        <Box
          sx={{
            display: "flex",
            justifyContent: "flex-end", // Align button to the right
            mt:2
          }}
        >
          {/* Conditionally render button */}
          {isAddressFormEmpty ? (
            <Button
              variant="contained"
              sx={{
                backgroundColor: "primary.main",
                color: themeConfig.colors.background.paper,
                fontWeight: "bold",
                textTransform: "none",

                "&:hover": {
                  backgroundColor: "primary.dark",
                },
              }}
              onClick={handleAddAddress}
            >
              Add New
            </Button>
          ) : (
            <Button
              variant="contained"
              sx={{
                backgroundColor: "primary.main",
                color: themeConfig.colors.background.paper,
                fontWeight: "bold",
                textTransform: "none",

                "&:hover": {
                  backgroundColor: "primary.dark",
                },
              }}
              onClick={handleUpdateAddress}
            >
              Update
            </Button>
          )}
        </Box>
      </Box>
    </>
  );
}

export default Address;
