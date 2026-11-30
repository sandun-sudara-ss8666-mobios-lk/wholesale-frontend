// import React, {useEffect, useState} from "react";
// import {Box, Button, IconButton, Typography,} from "@mui/material";
// import Visibility from "@mui/icons-material/Visibility";
// import AuthService from "../../service/auth/AuthService.js";
// import VisibilityOff from "@mui/icons-material/VisibilityOff";
// import TextField from "../../components/textfield/TextField.jsx";
// import Swal from "sweetalert2";

// import {useNavigate} from "@/lib/router";
// import {useSelector} from "react-redux";
// import FooterVendor from "../../components/footer/Footer.jsx";
// import DynamicImage from "../../components/DynamicImage.jsx";
// import {useThemeConfig} from "../../context/themeHooks.js";
// import PageService from "../../service/mainServices/PageService.js";
// import LoadingSpinner from "../../components/loading-animation/LoadingSpinner.jsx";

// const defaultPageContent ={
//     title: "Reset Password",
//     subTitle: "Sign in to access your account and explore a world of endless shopping possibilities.",
//     newPasswordPlaceholder: "Enter New Password",
//     confirmPasswordPlaceholder: "Enter Password Again",
//     saveBtnText: "Save"
// }

// const ResetPassword = () => {
//     const { shopSlug } = useSelector((state) => state.shop)
//   const [showPassword, setShowPassword] = useState(false);
//   const [newPassword, setNewPassword] = useState("");
//   const [confirmPassword, setConfirmPassword] = useState("");
//   const [newPasswordError, setNewPasswordError] = useState("");
//   const [confirmPasswordError, setConfirmPasswordError] = useState("");
//   const [pasteError, setPasteError] = useState("");
//   const { themeConfig } = useThemeConfig();
//   const navigate = useNavigate();

//     const [pageContent, setPageContent] = useState(null);
//     const [pageLoading, setPageLoading] = useState(true);

//   const userEmailDetails = useSelector((state) => state.user.userEmail);

//   const Toast = Swal.mixin({
//     toast: true,
//     position: "top-end",
//     showConfirmButton: false,
//     timer: 3000,
//     timerProgressBar: true,
//     didOpen: (toast) => {
//       toast.onmouseenter = Swal.stopTimer;
//       toast.onmouseleave = Swal.resumeTimer;
//     },
//   });

//   const validatePassword = (password) => {
//     if (password.length < 8) {
//       return "Password must be at least 8 characters long";
//     }
//     if (!/[A-Z]/.test(password)) {
//       return "Password must contain at least one uppercase letter";
//     }
//     if (!/[a-z]/.test(password)) {
//       return "Password must contain at least one lowercase letter";
//     }
//     if (!/[0-9]/.test(password)) {
//       return "Password must contain at least one number";
//     }
//     if (!/[!@#$%^&*]/.test(password)) {
//       return "Password must contain at least one special character (!@#$%^&*)";
//     }
//     return "";
//   };

//   const handleNewPasswordChange = (e) => {
//     const password = e.target.value;
//     setNewPassword(password);
//     setNewPasswordError(validatePassword(password));
//     setPasteError("");

//     if (confirmPassword && password !== confirmPassword) {
//       setConfirmPasswordError("Passwords do not match");
//     } else {
//       setConfirmPasswordError("");
//     }
//   };

//   const handleConfirmPasswordChange = (e) => {
//     const password = e.target.value;
//     setConfirmPassword(password);
//     setPasteError("");

//     if (password !== newPassword) {
//       setConfirmPasswordError("Passwords do not match");
//     } else {
//       setConfirmPasswordError("");
//     }
//   };

//   const togglePasswordVisibility = () => {
//     setShowPassword((prev) => !prev);
//   };

//   const handlePaste = (e) => {
//     e.preventDefault();
//     setPasteError("Copy-paste is not allowed for password fields"); // Set paste error
//   };

//   const handleSave = async () => {
//     setPasteError("");
//     // Validate both passwords before submission
//     const newPassError = validatePassword(newPassword);
//     if (newPassError) {
//       setNewPasswordError(newPassError);
//       return;
//     }

//     if (newPassword !== confirmPassword) {
//       setConfirmPasswordError("Passwords do not match");
//       return;
//     }

//     try {
//       const response = await AuthService.resetPass({
//         emailOrPhone: userEmailDetails.userEmail,
//         role: userEmailDetails.userRole,
//         otp: userEmailDetails.Otp,
//         newPassword: newPassword,
//       });

//       if (response.status === 200 || response.status === 201) {
//         Toast.fire({
//           icon: "success",
//           title: "Password reset successfully!",
//         });
//           navigate(`/${shopSlug}/login`);
//       }
//     } catch (error) {
//       Toast.fire({
//         icon: "error",
//         title: error.response?.data?.message || "Password reset failed. Please try again.",
//       });
//     }
//   };

//   const styles = {
//     container: {
//       display: "flex",
//       justifyContent: "center",
//       alignItems: "center",
//       minHeight: "100vh",
//       backgroundColor: themeConfig.colors.background.neutral,
//     },
//     card: {
//       width: "550px",
//       padding: "35px",
//       borderRadius: "10px",
//       backgroundColor: themeConfig.colors.background.paper,
//       border: `3px solid ${themeConfig.colors.border}`,
//     },
//     header: {
//       textAlign: "center",
//       marginBottom: "20px",
//     },
//     errorText: {
//       color: themeConfig.colors.error.main,
//       fontSize: "0.75rem",
//       marginTop: "3px",
//       // marginLeft: "1px",
//     },
//   };

//     const fetchPageContent = async () => {
//         try{
//             const response = await PageService.getPageContent({slug: "forgot-password"});
//             if (response.components) {
//                 const otp = response?.components?.find(c => c.type === 'Password');
//                 setPageContent(otp?.props);
//             } else {
//                 setPageContent(defaultPageContent)
//             }

//         }catch(error){
//             setPageContent(defaultPageContent)
//         }finally {
//             setPageLoading(false)
//         }
//     }
//     useEffect(() => {
//         fetchPageContent();
//     },[])

//   return (
//       pageLoading ? <LoadingSpinner/> :
//     <>
//       <Box style={styles.container} sx={{ p: { xs: 2 } }}>
//         <div style={styles.card}>
//           <Box style={styles.header}>
//             <DynamicImage
//               src={themeConfig.logo}
//               alt={themeConfig.brandName}
//               sx={{
//                 width: { xs: 0, sm: 70, md: 80 },
//                 height: { xs: 60, sm: 70, md: 80 },
//                 borderRadius: "50%",
//                 margin: "0 auto",
//                 objectFit: "contain",
//               }}
//             />
//             <Typography variant="h4" fontWeight="bold">
//                 {pageContent?.title}
//             </Typography>
//             <Typography
//               variant="body2"
//               sx={{
//                 margin: "10px 0",
//               }}
//             >
//                 {pageContent?.subTitle}
//             </Typography>
//           </Box>

//           <TextField
//             autoComplete="new-password"
//             title="New Password"
//             placeholder={pageContent?.newPasswordPlaceholder}
//             type={showPassword ? "text" : "password"}
//             error={!!newPasswordError}
//             endAdornment={
//               <IconButton onClick={togglePasswordVisibility}>
//                 {showPassword ? <Visibility /> : <VisibilityOff />}
//               </IconButton>
//             }
//             onChange={handleNewPasswordChange}
//             onPaste={handlePaste}
//           />
//           {newPasswordError && (
//             <Typography style={styles.errorText}>
//               {newPasswordError}
//             </Typography>
//           )}
//           {pasteError && (
//             <Typography style={styles.errorText}>
//               {pasteError}
//             </Typography>
//           )}

//           <Box sx={{ mt: 2 }}>
//             <TextField
//               title="Confirm Password"
//               placeholder={pageContent?.confirmPasswordPlaceholder}
//               type={showPassword ? "text" : "password"}
//               error={!!confirmPasswordError}
//               endAdornment={
//                 <IconButton onClick={togglePasswordVisibility}>
//                   {showPassword ? <Visibility /> : <VisibilityOff />}
//                 </IconButton>
//               }
//               onChange={handleConfirmPasswordChange}
//               onPaste={handlePaste}
//             />
//             {confirmPasswordError && (
//               <Typography style={styles.errorText}>
//                 {confirmPasswordError}
//               </Typography>
//             )}
//             {pasteError && (
//               <Typography style={styles.errorText}>
//                 {pasteError}
//               </Typography>
//             )}
//           </Box>

//           <Button
//             fullWidth
//             variant="contained"
//             sx={{
//               backgroundColor: themeConfig.colors.primary.main,
//               color: themeConfig.colors.background.paper,
//               fontWeight: "bold",
//               textTransform: "none",
//               fontSize: "16px",
//               borderRadius: "15px",
//               "&:hover": {
//                 backgroundColor: themeConfig.colors.primary.dark,
//               },
//               marginBottom: "10px",
//               mt: 2,
//             }}
//             onClick={handleSave}
//           >
//               {pageContent?.saveBtnText}
//           </Button>
//         </div>
//       </Box>
//       <FooterVendor />
//     </>
//   );
// };

// export default ResetPassword;