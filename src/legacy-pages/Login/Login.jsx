// "use client"

// import React, {useEffect, useRef, useState} from "react"
// import {Box, Button, Checkbox, FormControlLabel, IconButton, Link, Typography} from "@mui/material"
// import Visibility from "@mui/icons-material/Visibility"
// import VisibilityOff from "@mui/icons-material/VisibilityOff"
// import {useForm} from "react-hook-form"
// import {yupResolver} from "@hookform/resolvers/yup"
// import {useDispatch, useSelector} from "react-redux"
// import {useNavigate} from "@/lib/router"
// import loginImage from "../../assets/loginImage.png";
// import Swal from "sweetalert2"
// import {useThemeConfig} from "../../context/themeHooks"

// // Import your existing components
// import TextField from "../../components/textfield/TextField"
// import AuthService from "../../service/auth/AuthService"
// import LoginTemplateService from "../../service/mainServices/shopThemes.js"
// import {getCurrentVendorId} from "../../utils/shopUtils.js"

// import SigninSchema from "../../schema/signin.schema"
// import FooterVendor from "../../components/footer/Footer"
// import Captchar from "./Captcha"
// import DynamicImage from "../../components/DynamicImage"
// import {setUser} from "../../features/userSlice"
// import LoadingSpinner from "../../components/loading-animation/LoadingSpinner.jsx";

// const Login = () => {
//   const { themeConfig } = useThemeConfig()
//   const { shopSlug } = useSelector((state) => state.shop)
//   const formRef = useRef({});
//   const [showPassword, setShowPassword] = useState(false);
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [captchaToken, setCaptchaToken] = useState(null); // State for storing CAPTCHA token
//   const dispatch = useDispatch();
//   const navigate = useNavigate();

//   const [resetCaptcha, setResetCaptcha] = useState(false)
//   const [formData, setFormData] = useState(null);

//   // State for login template data
//   const [loginTemplateData, setLoginTemplateData] = useState([]);
//   const [templateLoading, setTemplateLoading] = useState(true);
//   const [templateError, setTemplateError] = useState(null);

//   // Get vendor ID from session storage (set by Home page)
//   const vendorId = getCurrentVendorId();

//   // Default template data for fallback
//   const defaultTemplateData = [
//     {
//       type: "Header",
//       props: {
//         title: "WELCOME",
//         subTitle: "Please sign in to your account"
//       }
//     },
//     {
//       type: "Input",
//       props: {
//         label: "Email Address",
//         placeholder: "Enter your email address",
//         inputType: "email",
//         name: "email"
//       }
//     },
//     {
//       type: "Input",
//       props: {
//         label: "Password",
//         placeholder: "Enter your password",
//         inputType: "password",
//         name: "password"
//       }
//     },
//     {
//       type: "Captcha",
//       props: {}
//     },
//     {
//       type: "Action",
//       props: {
//         rememberMeLabel: "Remember me",
//         forgotPasswordLabel: "Forgot your password?"
//       }
//     },
//     {
//       type: "Button",
//       props: {
//         text: "Sign In",
//         variant: "contained"
//       }
//     },
//     {
//       type: "links",
//       props: {
//         registerLabel: "Don't have an account? Register",
//         backHomeLabel: "Back to Home"
//       }
//     }
//   ];

//   const {
//     register,
//     handleSubmit,
//     formState: { errors },
//   } = useForm({
//     mode: "onSubmit",
//     defaultValues: {
//       email: "",
//       password: "",
//     },
//     resolver: yupResolver(SigninSchema),
//   });

//   const togglePasswordVisibility = () => {
//     setShowPassword((prev) => !prev);
//   };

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

//   // Fetch login template data when component mounts
//   useEffect(() => {
//     const fetchLoginTemplate = async () => {
//       try {
//         setTemplateLoading(true);
//         setTemplateError(null);
//         console.log("Fetching login template for vendor ID:", vendorId);

//         const templateData = await LoginTemplateService.getLoginTemplate({
//           path: "login",
//           vendor_id: vendorId ? parseInt(vendorId) : null
//         });

//         console.log("Login template data received:", templateData);

//         // Check if we have valid template data
//         if (templateData?.data?.components && Array.isArray(templateData.data.components)) {
//           setLoginTemplateData(templateData.data.components);
//         } else {
//           console.warn("Invalid template data structure, using default template");
//           setLoginTemplateData(defaultTemplateData);
//         }

//       } catch (error) {
//         console.error("Failed to fetch login template:", error);
//         setTemplateError(error.message || "Failed to load login template");
//         // Use default template if API fails
//         setLoginTemplateData(defaultTemplateData);
//       } finally {
//         setTemplateLoading(false);
//       }
//     };

//     fetchLoginTemplate();
//   }, [vendorId]);


//   const onSubmit = async (formData) => {
//     if (!formRef.current.captcha) {
//       setResetCaptcha(!resetCaptcha); // force refresh
//       Toast.fire({
//         icon: "error",
//         title: "CAPTCHA is required. Please enter the text shown.",
//       });
//       return;
//     }
//     try {
//       const response = await AuthService.getCaptchaValidate({
//         captchaId: formRef.current.captchaID,
//         captchaText: formRef.current.captcha,
//       });
//       console.log("CAPTCHA Response:", response);
//       if (response.data == "VALIDATED") {
//         try {
//           const response = await AuthService.getUserLogin({
//             email: formData.email,
//             password: formData.password,
//             vendor_id: vendorId ? parseInt(vendorId) : null
//           });
//           const user = response.data;

//           dispatch(setUser({ user }));
//           localStorage.setItem("userData", JSON.stringify(user));

//           // console.log(localStorage.getItem("userData"))
//           Toast.fire({
//             icon: "success",
//             title: "Login successful!",
//           });

//           navigate(`/${shopSlug}`);
//         } catch (error) {
//           setResetCaptcha(!resetCaptcha)
//           Toast.fire({
//             icon: "error",
//             title:
//               error.response?.data?.message || "Login failed. Please try again.",
//           });
//         }
//       }
//       else {
//         console.log("error", response.status);

//         throw new Error(
//           "Invalid CAPTCHA. Please try again.",
//           response.status
//         );
//       }


//     } catch (error) {
//       console.error("Error during login:", error);
//       setResetCaptcha(!resetCaptcha)
//       Toast.fire({
//         icon: "error",
//         title:
//           error.response?.data?.message ||
//           error.message ||
//           "Login failed. Please try again.",
//       });
//     }
//   };

//   const renderFormComponent = (template, index) => {
//     switch (template?.type) {
//       case "Header":
//         return (
//           <Box key={index} textAlign="center" mb={2}>
//             {template?.props?.icon ? (
//               // <DynamicImage
//               //   src={template?.props?.icon}
//               //   alt={template?.props?.title}
//               //   sx={{
//               //     width: { xs: 60, sm: 70 },
//               //     height: { xs: 60, sm: 70 },
//               //     borderRadius: "50%",
//               //     margin: "0 auto",
//               //     objectFit: "contain",
//               //   }}
//               // />
//               <DynamicImage
//                 src={encodeURI(`${process.env.NEXT_PUBLIC_BASE_URL}/media/${template?.props?.icon}?type=logo`)}
//                 alt={"logo"}
//                 sx={{
//                   width: template?.props?.iconSize,
//                   height: template?.props?.iconSize,
//                   // borderRadius: "50%",
//                   margin: "0 auto",
//                   objectFit: "contain",
//                 }}
//               />
//             ) : (
//               <DynamicImage
//                 src={themeConfig.logo}
//                 alt={themeConfig.brandName}
//                 sx={{
//                   width: { xs: 0, sm: 70, md: 80 },
//                   height: { xs: 60, sm: 70, md: 80 },
//                   borderRadius: "50%",
//                   margin: "0 auto",
//                   objectFit: "contain",
//                 }}
//               />
//             )}
//             <Typography variant="h5" fontWeight="bold" sx={{ mt: 1 }}>
//               {template?.props?.title || "WELCOME"}
//             </Typography>
//             <Typography variant="body2" sx={{ color: "text.secondary" }}>
//               {template?.props?.subTitle}
//             </Typography>
//           </Box>
//         );

//       case "Input":
//         return (
//           <Box key={index} mb={1.5}>
//             <TextField
//               title={
//                 <>
//                   {template.props.label} <span style={{ color: "red" }}>*</span>
//                 </>
//               }
//               placeholder={template.props.placeholder}
//               type={template.props.inputType === "password" ? (showPassword ? "text" : "password") : template.props.inputType}
//               {...register(template.props.name)}
//               error={!!errors[template.props.name]}
//               message={errors[template.props.name]?.message}
//               endAdornment={
//                 template.props.inputType === "password" && (
//                   <IconButton onClick={togglePasswordVisibility} color="primary">
//                     {showPassword ? <Visibility /> : <VisibilityOff />}
//                   </IconButton>
//                 )
//               }
//             />
//           </Box>
//         );

//       case "Captcha":
//         return (
//           <Box key={index} mb={1.5}>
//             <Captchar formRef={formRef} resetCaptcha={resetCaptcha} />
//           </Box>
//         );

//       case "Action":
//         return (
//           <Box key={index} display="flex" justifyContent="space-between" mb={1.5}>
//             <FormControlLabel
//               control={<Checkbox defaultChecked />}
//               label={template.props.rememberMeLabel}
//             />
//             <Link href={`/${shopSlug}/email-verification`} variant="body2">
//               {template.props.forgotPasswordLabel}
//             </Link>
//           </Box>
//         );

//       case "Button":
//         return (
//           <Button
//             key={index}
//             fullWidth
//             variant={template.props.variant || "contained"}
//             type="submit"
//             sx={{
//               mb: 2,
//               borderRadius: "15px",
//               textTransform: "none",
//               fontSize: "15px",
//             }}
//           >
//             {template.props.text}
//           </Button>
//         );

//       case "links":
//         return (
//           <Box key={index}>
//             <Typography textAlign="center" fontSize="13px" mb={1}>
//               {template.props.registerLabel && (
//                 <>
//                   {template.props.registerLabel.split("Register")[0]}
//                   <Link href={`/${shopSlug}/signup`} variant="body2">
//                     Register
//                   </Link>
//                 </>
//               )}
//             </Typography>
//             <Typography textAlign="center" fontSize="13px">
//               <Link href={`/${shopSlug}`} variant="body2">
//                 {template.props.backHomeLabel}
//               </Link>
//             </Typography>
//           </Box>
//         );

//       default:
//         return null;
//     }
//   };

//   // Check if there's a hero component in the template data
//   const heroComponent = (loginTemplateData || defaultTemplateData).find(template => template?.type === "Hero");

//   // Get hero image URL
//   const getHeroImageUrl = () => {
//     if (heroComponent?.props?.image) {
//       const imageUrl = encodeURI(`${process.env.NEXT_PUBLIC_BASE_URL}/media/${heroComponent?.props?.image}?type=hero`);
//       return imageUrl;
//     }
//     return loginImage;
//   };

//   return (

//       templateLoading ? <LoadingSpinner/> :

//           <Box
//               sx={{
//                   display: "flex",
//                   flexDirection: "column",
//                   minHeight: "100vh",
//                   position: {xs: "relative", md: "static"},
//               }}
//           >
//               <Box
//                   sx={{
//                       display: "flex",
//                       justifyContent: "center",
//                       flex: 1,
//                       // pb: { xs: 0, sm: 3, md: 4 }
//                       // Added extra padding bottom for mobile to prevent footer overlap
//                       backgroundColor: themeConfig.colors.background.paper,
//                   }}
//               >
//                   <Box
//                       sx={{
//                           display: "flex",
//                           flexDirection: {xs: "column", md: "row"},
//                           width: "100%",
//                           maxWidth: "none",
//                           border: "none",
//                           overflow: "hidden",
//                           m: {xs: 2, md: 0},
//                           // boxShadow: { xs: "0 4px 20px rgba(0,0,0,0.1)", md: "0 8px 32px rgba(0,0,0,0.1)" },
//                       }}
//                   >
//                       {/* Left Image Section */}
//                       <Box
//                           sx={{
//                               display: {xs: "none", md: "flex"},
//                               flex: 1,
//                               minHeight: {md: "300px"},
//                               backgroundImage: `url(${getHeroImageUrl()})`,
//                               backgroundSize: "cover",
//                               backgroundRepeat: "no-repeat",
//                               backgroundPosition: "center",

//                           }}
//                       />

//                       {/* Form Section Container */}
//                       <Box
//                           sx={{
//                               flex: 1,
//                               display: "flex",
//                               alignItems: "center",
//                               justifyContent: "center",
//                               // padding: { xs: 1, sm: 2, md: 3 }, // Padding around the form section only
//                               minHeight: {xs: "100vh", md: "auto"},
//                           }}
//                       >
//                           <Box
//                               component="form"
//                               onSubmit={handleSubmit(onSubmit)}
//                               sx={{
//                                   width: {xs: "100%", md: "100%"},
//                                   maxWidth: {xs: "100%", md: "600px"}, // Increased from 500px to 650px
//                                   padding: {xs: 2, sm: 3, md: 4}, // Internal padding for the form content
//                                   backgroundColor: themeConfig?.colors?.primary?.lighter,
//                                   borderRadius: "20px",
//                                   border: {md: `2px solid ${themeConfig?.colors?.primary?.main}`},
//                                   boxShadow: {xs: themeConfig.custom.shadow.z1, md: themeConfig.custom.shadow.z8},
//                                   height: "fit-content",
//                               }}
//                           >

//                               {templateLoading ? (
//                                   // Show loading skeleton or spinner
//                                   <Box textAlign="center" py={4}>
//                                       <Typography>Loading login form...</Typography>
//                                   </Box>
//                               ) : templateError ? (
//                                   // Show error message and default form
//                                   <Box>
//                                       <Typography variant="body2" color="warning.main" textAlign="center" mb={2}>
//                                           {templateError}.
//                                       </Typography>
//                                   </Box>
//                               ) : (
//                                   // Show template data (ensure it's always an array)
//                                   (loginTemplateData || defaultTemplateData).map((template, index) =>
//                                       renderFormComponent(template, index)
//                                   )
//                               )}
//                           </Box>
//                       </Box>
//                   </Box>
//               </Box>
//               <Box
//                   sx={{
//                       position: {xs: "fixed", md: "static"},
//                       bottom: {xs: 0, md: "auto"},
//                       left: {xs: 0, md: "auto"},
//                       right: {xs: 0, md: "auto"},
//                       width: {xs: "100%", md: "auto"},
//                       zIndex: {xs: 1000, md: "auto"},
//                   }}
//               >
//                   <FooterVendor/>
//               </Box>
//           </Box>


//   )
// }

// export default Login;
