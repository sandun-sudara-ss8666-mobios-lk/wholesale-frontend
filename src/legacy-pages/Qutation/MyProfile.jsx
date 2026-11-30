import React, { useState, useEffect, useRef } from "react";
import { Avatar, Box, Button, Grid, Typography } from "@mui/material";
import AvatarImg from "../../assets/img/Logo.png";
import { useDispatch, useSelector } from "react-redux";
import TextField from "../../components/textfield/TextField.jsx";
import CountryCode from "../../components/textfield/CountryCode.jsx";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { userUpdateSchema } from "../../schema/UserUpdate.schema.js";
import { Link, useNavigate } from "@/lib/router";
import { setUser } from "../../features/userSlice.js";
import UserService from "../../service/user/UserService.js";
import PasswordInput from "../../components/passwordInput/PasswordInput.jsx";
import AddressForm from "../Address/address.jsx";
import OrderService from "../../service/createOrder/OrderService.js";
import Swal from "sweetalert2";
import { passwordChangeSchema } from "../../schema/Password.schema.js";
import {useThemeConfig} from "../../context/themeHooks.js";

function MyProfile() {
  const {themeConfig} = useThemeConfig();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user: userAllDetails } = useSelector((state) => state.user);
  // const [isEditing, setIsEditing] = useState(false);
  // const [loading, setLoading] = useState(false);
  const [showPasswordChange, setShowPasswordChange] = useState(false);

  // Set avatar state with default or user image
  const [avatar, setAvatar] = useState(
    userAllDetails?.image
      ? `${process.env.NEXT_PUBLIC_BASE_URL}/media/${userAllDetails.image
      }?type=profile`
      : AvatarImg // Default image
  );

  // Define state for the fields
  const [fName, setFName] = useState(userAllDetails?.f_name || "");
  const [lName, setLName] = useState(userAllDetails?.l_name || "");
  const [phone, setPhone] = useState(userAllDetails?.phone || "");
  const [email, setEmail] = useState(userAllDetails?.email || "");

  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);

  // Address-related state and refs
  const formRef = useRef({});
  const [address, setAddress] = useState(null);
  const [showAddresses, setShowAddresses] = useState(false);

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
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset, // Used to reset the form after submission
    setValue,
  } = useForm({
    resolver: yupResolver(userUpdateSchema),
    mode: "onSubmit",
    defaultValues: {
      f_name: fName,
      l_name: lName,
      phone: phone,
      email: email,
    },
  });

  const {
    register: registerPassword,
    handleSubmit: handleSubmitPassword,
    formState: { errors: passwordErrors },
    reset: resetPasswordForm,
  } = useForm({
    resolver: yupResolver(passwordChangeSchema),
    mode: "onSubmit",
  });

  const handlePasswordChangeSubmit = async (data) => {
    setLoading(true);

    try {
      await UserService.changeUserPassword({
        id: userAllDetails.id,
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      });

      Toast.fire({
        icon: "success",
        title: `Password changed successfully!`,
      });

      resetPasswordForm(); // Reset form after successful password change
      setShowPasswordChange(false);
    } catch (error) {
      Toast.fire({
        icon: "error",
        title: `Password incorrect.`,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleEditToggle = () => {
    setIsEditing(!isEditing);
  };

  const handleImageChange = async (event) => {
    const file = event.target.files[0];

    if (file) {
      try {
        const userId = parseInt(userAllDetails.id, 10);
        if (isNaN(userId)) {
          throw new Error("Invalid User ID");
        }

        const formData = new FormData();
        formData.append("file", file);
        formData.append("type", "profile");

        const response = await UserService.uploadImage(formData, userId);
        Toast.fire({
          icon: "success",
          title: `Image uploaded successfully!`,
        });
        const uploadedImageUrl = response.data.image;
        const newAvatarUrl = `${process.env.NEXT_PUBLIC_BASE_URL
          }/media/${uploadedImageUrl}?type=profile`;

        setAvatar(newAvatarUrl);

        dispatch(
          setUser({
            user: {
              ...userAllDetails,
              image: uploadedImageUrl,
            },
          })
        );

        // dispatch(setUser({user:uploadedImageUrl}));
      } catch (error) {
        console.error("Image Upload Failed:", error);
        // alert("Failed to upload image. Please try again.");
        Toast.fire({
          icon: "warning",
          title: `Failed to upload image. Please try again.`,
        });
      }
    }
  };

  const handleEditClick = () => {
    document.getElementById("avatar-upload").click();
  };

  const handleLogout = () => {
    const isCookieAccepted = localStorage.getItem("isCookieAccepted");
    localStorage.clear();

    if (isCookieAccepted) {
      localStorage.setItem("isCookieAccepted", "true");
    }
    dispatch({ type: "LOGOUT" });
    // dispatch({ type: "LOGOUT" });
    // localStorage.clear();
    navigate("/");
    setTimeout(() => window.location.reload(), 100);
  };

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const updatedUser = await UserService.updateUserDetails({
        id: userAllDetails.id,
        email: data.email,
        phone: data.phone,
        f_name: data.f_name,
        l_name: data.l_name,
      });
      Toast.fire({
        icon: "success",
        title: `Profile updated successfully!`,
      });
      dispatch(setUser({ user: updatedUser?.data }));

      setFName(updatedUser.f_name);
      setLName(updatedUser.l_name);
      setPhone(updatedUser.phone);
      setEmail(updatedUser.email);

      reset(updatedUser);

      setIsEditing(false);
    } catch (error) {
      console.error("Update Failed:", error);
      Toast.fire({
        icon: "warning",
        title: `Failed to update user details. Please try again.`,
      });
      alert("Failed to update user details. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChangeToggle = () =>
    setShowPasswordChange(!showPasswordChange);

  // Address-related functions
  const fetchDefaultAddress = async (userId) => {
    try {
      const result = await OrderService.getDefaultAddress({
        user_id: userId,
      });
      setAddress(result.data);
    } catch (err) {
      console.error("default address fetching failed: ", err);
    }
  };

  const handleAddressToggle = () => {
    setShowAddresses(!showAddresses);
  };

  const handleAddAddress = async () => {
    try {
      const shippingData = formRef.current?.shippingData || {};
      const billingData = formRef.current?.billingData || {};

      const AddShipping = {
        user_id: userAllDetails?.id,
        type: "SHIPPING",
        contact_name: shippingData?.f_name || "",
        contact_phone: shippingData?.phone_number || "",
        email: shippingData?.email || "",
        address_type: shippingData?.address_type || "Home",
        country: shippingData?.country || "Sri Lanka",
        city: shippingData?.city || "",
        zip_code: parseInt(shippingData?.zip_code) || "",
        address: shippingData?.address || "",
      };

      const result = await OrderService.addAddress(AddShipping);

      const AddBilling = {
        user_id: userAllDetails?.id,
        type: "BILLING",
        contact_name: billingData?.f_name || "",
        contact_phone: billingData?.phone_number || "",
        email: billingData?.email || "",
        address_type: billingData?.address_type || "Home",
        country: billingData?.country || "Sri Lanka",
        city: billingData?.city || "",
        zip_code: parseInt(billingData?.zip_code) || "",
        address: billingData?.address || "",
      };

      const result2 = await OrderService.addAddress(AddBilling);

      Toast.fire({
        icon: "success",
        title: `Addresses added successfully!`,
      });

      // Refresh the addresses
      fetchDefaultAddress(userAllDetails?.id);
    } catch (err) {
      console.error("Address addition failed: ", err);
      Toast.fire({
        icon: "error",
        title: `Failed to add addresses. Please try again.`,
      });
    }
  };

  const handleUpdateAddress = async () => {
    try {
      const shippingData = formRef.current?.shippingData || {};
      const billingData = formRef.current?.billingData || {};

      const UpDateShipping = {
        id: address.shipping.id,
        contact_name: shippingData?.f_name || address.shipping?.contact_name,
        contact_phone: shippingData?.phone_number || address.shipping?.contact_phone,
        email: shippingData?.email || address.shipping?.email,
        address_type: shippingData?.address_type || address.shipping?.address_type || "Home",
        country: shippingData?.country || address.shipping?.country || "Sri Lanka",
        city: shippingData?.city || address.shipping?.city,
        zip_code: parseInt(shippingData?.zip_code || address.shipping?.zip_code),
        address: shippingData?.address || address.shipping?.address,
      };

      const shipResponse = await OrderService.pushUpdateAddress(UpDateShipping);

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

      const billResponse = await OrderService.pushUpdateAddress(UpDateBilling);

      Toast.fire({
        icon: "success",
        text: `Your shipping and billing addresses have been successfully updated.`,
      });

      // Refresh the addresses
      fetchDefaultAddress(userAllDetails?.id);
    } catch (error) {
      console.error("Update Address error:", error.response?.data || error.message);
      Toast.fire({
        icon: "error",
        title: `Failed to update addresses. Please try again.`,
      });
    }
  };

  // useEffect to fetch address when component mounts
  useEffect(() => {
    if (userAllDetails?.id) {
      fetchDefaultAddress(userAllDetails.id);
    }
  }, [userAllDetails?.id]);

  const isAddressFormEmpty = !address || Object.keys(address).length === 0;

  // const handlePasswordChangeSubmit = async (data) => {
  //     setLoading(true);
  //     const Toast = Swal.mixin({
  //         toast: true,
  //         position: "top-end",
  //         showConfirmButton: false,
  //         timer: 3000,
  //         timerProgressBar: true,
  //         didOpen: (toast) => {
  //             toast.onmouseenter = Swal.stopTimer;
  //             toast.onmouseleave = Swal.resumeTimer;
  //         },
  //     });
  //     try {
  //         const response = await UserService.changeUserPassword({
  //             id: userAllDetails.id,
  //             currentPassword: data.currentPassword,
  //             newPassword: data.newPassword,
  //         });
  //
  //         Toast.fire({
  //             icon: "success",
  //             title: `Password changed successfully!`,
  //         });
  //         setShowPasswordChange(false);
  //     } catch (error) {
  //         Toast.fire({
  //             icon: "error",
  //             title: `Password incorrect.`,
  //         });
  //     } finally {
  //         setLoading(false);
  //     }
  // };
  return (
    <Box sx={{ height: "100%" }}>
      <Typography variant="h6" fontWeight={600}>
        My Profile
      </Typography>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          borderRadius: "10px",
          bgcolor: themeConfig.colors.background.neutral,
          p: 4,
          mt: "3px",
        }}
      >
        <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
          <Avatar
            alt="Profile Avatar"
            src={avatar}
            sx={{ width: "100px", height: "100px" }}
          />
          <Typography variant="h6" fontWeight={600}>
            {userAllDetails.name}
          </Typography>
        </Box>
        <Box
          sx={{ color: themeConfig.colors.primary.main, cursor: "pointer", height: "20px", mt: 1 }}
          onClick={handleEditClick}
        >
          <Typography variant="subtitle1" fontWeight={500}>
            Edit
          </Typography>
        </Box>
      </Box>

      <Box sx={{ borderRadius: "10px", bgcolor: themeConfig.colors.background.neutral, p: 4, mt: 2 }}>
        <Box sx={{ display: "flex", justifyContent: "space-between" }}>
          <Typography variant="h6" fontWeight={400}>
            Personal information
          </Typography>
          <Box
            sx={{ p: 1, color: themeConfig.colors.primary.main, cursor: "pointer", height: "20px" }}
            onClick={handleEditToggle}
          >
            <Typography variant="subtitle1" fontWeight={500}>
              Edit
            </Typography>
          </Box>
        </Box>

        <form onSubmit={handleSubmit(onSubmit)}>
          <Grid container spacing={1} sx={{ mt: "2px" }}>
            <Grid item xs={12} sm={6}>
              <TextField
                title="First Name"
                placeholder="Enter your first name"
                message={errors.f_name?.message}
                value={fName}
                {...register("f_name")}
                disabled={!isEditing}
                onChange={(e) => setFName(e.target.value)}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                title="Last Name"
                placeholder="Enter your last name"
                message={errors.l_name?.message}
                value={lName}
                {...register("l_name")}
                disabled={!isEditing}
                onChange={(e) => setLName(e.target.value)}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                title="Email Address"
                placeholder="Enter your email"
                message={errors.email?.message}
                value={email}
                {...register("email")}
                disabled={!isEditing}
                onChange={(e) => setEmail(e.target.value)}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <CountryCode
                title={
                  <>
                    Phone Number <span style={{ color: "red" }}>*</span>
                  </>
                }
                message={errors.phone?.message}
                value={phone}
                {...register("phone")}
                disabled={!isEditing}
                onChange={(e) => setPhone(e.target.value)}
              />
            </Grid>
          </Grid>

          {isEditing && (
            <Button
              type="submit"
              variant="contained"
              sx={{ mt: 2 }}
              disabled={loading}
            >
              {loading ? "Updating..." : "Save"}
            </Button>
          )}
        </form>

        {/* Addresses Section */}
        <Box sx={{ height: "100%" }}>
          <Box sx={{ borderRadius: "10px", bgcolor: themeConfig.colors.background.neutral, p: 0, mt: 2 }}>
            {showAddresses && (
              <Box>
                <Typography variant="h6" fontWeight={400}>
                  Delivery Address Information
                </Typography>
                <Box
                  sx={{
                    bgcolor: themeConfig.colors.background.neutral,
                    width: "100%",
                    height: "400px",
                    overflowY: "auto",
                    borderRadius: "10px",
                    display: "flex",
                    flexDirection: "column",
                    // p: 2,
                    mt: 1.5,
                  }}
                >
                  <AddressForm formRef={formRef} />

                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "flex-start",
                      mt: 2
                    }}
                  >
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
                        disabled={loading}
                      >
                        {loading ? "Adding..." : "Add New"}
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
                        disabled={loading}
                      >
                        {loading ? "Updating..." : "Update"}
                      </Button>
                    )}
                  </Box>
                </Box>
              </Box>
            )}

            <Typography
              sx={{ color: themeConfig.colors.primary.main, cursor: "pointer", mt: 2 }}
              onClick={handleAddressToggle}
            >
              {showAddresses ? "Close" : "Manage Addresses"}
            </Typography>
          </Box>
        </Box>

        {/* Password Change Box */}

        <Box sx={{ height: "100%" }}>
          <Box sx={{ borderRadius: "10px", bgcolor: themeConfig.colors.background.neutral, p: 0, mt: 2 }}>
            {showPasswordChange && (
              <form onSubmit={handleSubmitPassword(handlePasswordChangeSubmit)}>
                <Typography variant="h6" fontWeight={400}>
                  Change Password
                </Typography>
                <Grid container spacing={1} mt={1}>       
                  <Grid item xs={12} sm={6}>
                    <PasswordInput
                      label="Current Password"
                      placeholder="Enter your current password"
                      name="currentPassword"
                      register={registerPassword}
                      errors={passwordErrors}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <PasswordInput
                      label="New Password"
                      placeholder="Enter your new password"
                      name="newPassword"
                      register={registerPassword}
                      errors={passwordErrors}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <Button
                      type="submit"
                      variant="contained"
                      sx={{ mt: 2 }}
                      disabled={loading}
                    >
                      {loading ? "Updating..." : "Save Password"}
                    </Button>
                  </Grid>
                </Grid>
              </form>
            )}

            <Typography
              sx={{ color: themeConfig.colors.primary.main, cursor: "pointer", mt: 2 }}
              onClick={handlePasswordChangeToggle}
            >
              {showPasswordChange ? "Close" : "Change Password"}
            </Typography>
          </Box>
        </Box>

        {/*<Box sx={{ color: '#EC1200', cursor: 'pointer', height: '20px', mt: 1 }}>*/}
        {/*    <Typography variant="body1" fontWeight={500} sx={{ cursor: 'pointer' }} onClick={handleLogout}>*/}
        {/*        Log Out*/}
        {/*    </Typography>*/}
        {/*</Box>*/}
      </Box>

      <input
        id="avatar-upload"
        type="file"
        accept="image/*"
        style={{ display: "none" }}
        onChange={handleImageChange}
      />
    </Box>
  );
}

export default MyProfile;
