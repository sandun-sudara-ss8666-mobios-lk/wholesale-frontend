// "use client"

// import {useEffect, useRef, useState} from "react"
// import {
//     Box,
//     Button,
//     Checkbox,
//     Dialog,
//     DialogActions,
//     DialogContent,
//     DialogTitle,
//     FormControlLabel,
//     Grid,
//     Link,
//     Typography,
// } from "@mui/material"
// import {useForm} from "react-hook-form"
// import {yupResolver} from "@hookform/resolvers/yup"
// import {useNavigate} from "@/lib/router"
// import {useDispatch, useSelector} from "react-redux"
// import Swal from "sweetalert2"
// import axios from "axios"
// import {useThemeConfig} from "../../context/themeHooks"
// import DynamicImage from "../../components/DynamicImage"
// import SignUpImage from "../../assets/SignUpImage.png";
// // Import your existing components
// import TextField from "../../components/textfield/TextField"
// import PasswordInput from "../../components/passwordInput/PasswordInput"
// import CountryCode from "../../components/textfield/CountryCode"
// import AuthService from "../../service/auth/AuthService"
// import {signupSchema} from "../../schema/signup.schema"
// import FooterVendor from "../../components/footer/Footer"
// import Captchar from "./Captcha"
// import LoginTemplateService from "../../service/mainServices/shopThemes"
// import {getCurrentVendorId} from "../../utils/shopUtils"
// import LoadingSpinner from "../../components/loading-animation/LoadingSpinner.jsx";

// const apiClient = axios.create({
//   baseURL: process.env.NEXT_PUBLIC_BASE_URL,
// })

// const SignUp = () => {
//   const { themeConfig } = useThemeConfig()
//   const { shopSlug } = useSelector((state) => state.shop)
//   const formRef = useRef({});
//   const dispatch = useDispatch();
//   const navigate = useNavigate();
//   const [resetCaptcha, setResetCaptcha] = useState(false);
//   const [file, setFile] = useState(null);
//   const [customerType, setCustomerType] = useState("");
//   const [isChecked, setIsChecked] = useState(false);
//   const [openModal, setOpenModal] = useState(false);
//   const [isSubmitting, setIsSubmitting] = useState(false);

//   // State for login template data
//   const [signUpTemplateData, setSignUpTemplateData] = useState([]);
//   const [templateLoading, setTemplateLoading] = useState(true);

//   // Get vendor ID from session storage (set by Home page)
//   const vendorId = getCurrentVendorId();

//     const defaultTemplateData = [
//         {
//             "type": "Header",
//             "props": {
//                 "title": "CREATE ACCOUNT",
//                 "subTitle": "Fill in the details to register your account"
//             }
//         },
//         {
//             "type": "Input",
//             "props": {
//                 "label": "First Name",
//                 "placeholder": "Enter your first name",
//                 "inputType": "text",
//                 "name": "firstName"
//             }
//         },
//         {
//             "type": "Input",
//             "props": {
//                 "label": "Last Name",
//                 "placeholder": "Enter your last name",
//                 "inputType": "text",
//                 "name": "lastName"
//             }
//         },
//         {
//             "type": "Input",
//             "props": {
//                 "label": "Email Address",
//                 "placeholder": "Enter your email address",
//                 "inputType": "email",
//                 "name": "email"
//             }
//         },
//         {
//             "type": "Input",
//             "props": {
//                 "label": "Phone Number",
//                 "placeholder": "Enter your phone number",
//                 "inputType": "text",
//                 "name": "phone"
//             }
//         },
//         {
//             "type": "Input",
//             "props": {
//                 "label": "Password",
//                 "placeholder": "Enter your password",
//                 "inputType": "password",
//                 "name": "password"
//             }
//         },
//         {
//             "type": "Input",
//             "props": {
//                 "label": "Confirm Password",
//                 "placeholder": "Re-enter your password",
//                 "inputType": "password",
//                 "name": "confirmPassword"
//             }
//         },
//         {
//             "type": "Captcha",
//             "props": {}
//         },
//         {
//             "type": "Action",
//             "props": {
//                 "termsLabel": "By creating an account, I confirm that I've read and agree to the Terms & Conditions"
//             }
//         },
//         {
//             "type": "Button",
//             "props": {
//                 "text": "Sign Up",
//                 "variant": "contained"
//             }
//         },
//         {
//             "type": "links",
//             "props": {
//                 "loginTextLabel": "Already have an account? Login",
//                 "backHomeLabel": "Back to Home"
//             }
//         }
//     ]


//     const handleCustomerTypeChange = (event) => {
//     setValue("customerType", event.target.value);
//     setCustomerType(event.target.value);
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

//   const {
//     register,
//     handleSubmit,
//     formState: { errors },
//     watch,
//     setValue,
//     trigger,
//   } = useForm({
//     resolver: yupResolver(signupSchema),
//     mode: "onSubmit",
//     defaultValues: {
//       f_name: "",
//       l_name: "",
//       phone: "",
//       email: "",
//       password: "",
//       confirmPassword: "",
//       // customerType: "",
//       // company_name: "",
//       // company_contact_number: "",
//       // designation: "",
//       // br_number: "",
//       // br_document: null,
//     },
//   });

//   const uploadFile = async (file, type) => {
//     try {
//       const formData = new FormData();
//       formData.append("file", file);
//       formData.append("type", type);
//       const response = await apiClient.post("/media/upload", formData, {
//         headers: {
//           "Content-Type": "multipart/form-data",
//         },
//       });
//       console.log("File Upload Response:", response.data);

//       return response.data;
//     } catch (error) {
//       console.error("File upload failed:", error);
//       throw new Error("File upload failed. Please try again.");
//     }
//   };

//   useEffect(() => {
//     const fetchSignUpTemplate = async () => {
//       try {
//         setTemplateLoading(true);
//         console.log("Fetching signUp template for vendor ID:", vendorId);

//         const templateData = await LoginTemplateService.getSignUpTemplate({
//           path: "signup",
//           vendor_id: vendorId ? parseInt(vendorId) : null
//         });

//         console.log("SignUp template data received:", templateData);
//         setSignUpTemplateData(templateData?.data?.components);

//       } catch (error) {
//         console.error("Failed to fetch signUp template:", error);
//         // Use default template if API fails
//         setSignUpTemplateData(null);
//       } finally {
//         setTemplateLoading(false);
//       }
//     };

//     fetchSignUpTemplate();
//   }, [vendorId]);

//   const onSubmit = async (data) => {
//     if (isSubmitting) return; // prevent duplicate call
//     setIsSubmitting(true);

//     try {
//       const combinedData = { ...data };

//       if (!formRef.current?.captcha) {
//         setResetCaptcha(!resetCaptcha);
//         Toast.fire({
//           icon: "error",
//           title: "CAPTCHA is required. Please enter the text shown.",
//         });
//         setIsSubmitting(false);
//         return;
//       }

//       // Validate CAPTCHA
//       const captchaResponse = await AuthService.getCaptchaValidate({
//         captchaId: formRef.current.captchaID,
//         captchaText: formRef.current.captcha,
//       });

//       if (
//         captchaResponse.status === 200 ||
//         captchaResponse.status === 201 ||
//         captchaResponse.data === "VALIDATED"
//       ) {
//         // Upload file if present
//         const [fileResponse] = await Promise.all([
//           file ? uploadFile(file, "br_document") : Promise.resolve(null),
//         ]);

//         const formSubmissionData = {
//           ...combinedData,
//           fileResponse,
//         };

//         // Signup API
//         const signupResponse = await AuthService.getUserSignup({
//           formSubmissionData,
//           vendorId: vendorId ? parseInt(vendorId) : null
//         });

//         Toast.fire({
//           icon: "success",
//           title: "Signed up successfully",
//         });
//         navigate(`/${shopSlug}/login`);
//       } else {
//         throw new Error("Invalid CAPTCHA. Please try again.");
//       }
//     } catch (error) {
//       console.error("Signup error:", error);
//       Toast.fire({
//         icon: "error",
//         title:
//           error?.response?.data?.message || error.message || "Signup failed",
//       });
//     } finally {
//       setResetCaptcha(!resetCaptcha);
//       setIsSubmitting(false);
//     }
//   };

//     const handleFormSubmit = async () => {
//     const isValid = await trigger(); // Validate all fields

//     if (!isValid) {
//       setResetCaptcha(!resetCaptcha);
//       Toast.fire({
//         icon: "error",
//         title: "Please correct the highlighted fields and try again.",
//       });
//       return;
//     }

//     handleSubmit(onSubmit)();
//   };

//   const handleCheckboxChange = (event) => {
//     setIsChecked(event.target.checked);
//   };

//   const handleOpenModal = (e) => {
//     e.preventDefault(); // prevent actual navigation
//     setOpenModal(true);
//   };

//   const handleCloseModal = () => {
//     setOpenModal(false);
//   };

//   const renderFormComponent = (template, index) => {
//     switch (template?.type) {
//       case "Header":
//         return (
//           <Box key={index} textAlign="center" mb={2}>
//             {template?.props?.icon ? (
//               <DynamicImage
//                 src={`${process.env.NEXT_PUBLIC_BASE_URL}/media/${template?.props?.icon}?type=logo`}
//                 alt={"logo"}
//                 sx={{
//                   width: template?.props?.iconSize,
//                   borderRadius: "50%",
//                   margin: "0 auto",
//                   objectFit: "contain",
//                 }}
//               />
//             ) : (
//               <DynamicImage
//                 src={themeConfig.logo}
//                 alt={themeConfig.brandName}
//                 sx={{
//                   width: { xs: 50, md: 60 },
//                   height: { xs: 50, md: 60 },
//                   borderRadius: "50%",
//                   margin: "0 auto",
//                   objectFit: "contain",
//                 }}
//               />
//             )}
//             <Typography variant="h5" fontWeight="bold" sx={{ mt: 1 }}>
//               {template?.props?.title || "WELCOME"}
//             </Typography>
//             <Typography variant="body2" sx={{ color: "text.secondary", fontSize: { xs: "0.8rem", md: "0.875rem" } }}>
//               {template?.props?.subTitle}
//             </Typography>
//           </Box>
//         );

//       case "Input":
//         // Handle different input types based on the name prop
//         if (template.props.name === "firstName") {
//           return (
//             <Grid key={index} item xs={12} sm={6}>
//               <TextField
//                 title={
//                   <>
//                     {template.props.label} <span style={{ color: "red" }}>*</span>
//                   </>
//                 }
//                 placeholder={template.props.placeholder}
//                 type={template.props.inputType}
//                 {...register("f_name")}
//                 error={!!errors.f_name}
//                 message={errors.f_name?.message}
//               />
//             </Grid>
//           );
//         } else if (template.props.name === "lastName") {
//           return (
//             <Grid key={index} item xs={12} sm={6}>
//               <TextField
//                 title={
//                   <>
//                     {template.props.label} <span style={{ color: "red" }}>*</span>
//                   </>
//                 }
//                 placeholder={template.props.placeholder}
//                 type={template.props.inputType}
//                 {...register("l_name")}
//                 error={!!errors.l_name}
//                 message={errors.l_name?.message}
//               />
//             </Grid>
//           );
//         } else if (template.props.name === "email") {
//           return (
//             <Grid key={index} item xs={12} sm={6}>
//               <TextField
//                 title={
//                   <>
//                     {template.props.label} <span style={{ color: "red" }}>*</span>
//                   </>
//                 }
//                 placeholder={template.props.placeholder}
//                 type={template.props.inputType}
//                 {...register("email")}
//                 error={!!errors.email}
//                 message={errors.email?.message}
//               />
//             </Grid>
//           );
//         } else if (template.props.name === "phone") {
//           return (
//             <Grid key={index} item xs={12} sm={6}>
//               <CountryCode
//                 title={
//                   <>
//                     {template.props.label} <span style={{ color: "red" }}>*</span>
//                   </>
//                 }
//                 message={errors.phone?.message}
//                 {...register("phone")}              />
//             </Grid>
//           );
//         } else if (template.props.name === "password") {
//           return (
//             <Grid key={index} item xs={12} sm={6}>
//               <PasswordInput
//                 label={template.props.label}
//                 name="password"
//                 register={register}
//                 errors={errors}
//                 autoComplete="new-password"
//                 showStrengthIndicator={true}
//               />
//             </Grid>
//           );
//         } else if (template.props.name === "confirmPassword") {
//           return (
//             <Grid key={index} item xs={12} sm={6}>
//               <PasswordInput
//                 label={template.props.label}
//                 name="confirmPassword"
//                 register={register}
//                 errors={errors}
//                 disableCopyPaste={true}
//               />
//             </Grid>
//           );
//         }
//         break;

//       case "Captcha":
//         return (
//           <Box key={index} sx={{ mt: 1 }}>
//             <Captchar formRef={formRef} resetCaptcha={resetCaptcha} />
//           </Box>
//         );

//       case "Action":
//         return (
//           <Box key={index} sx={{ textAlign: "left", marginBottom: 0.5, p: 0.3 }}>
//             <FormControlLabel
//               control={
//                 <Checkbox name="agreement" color="primary" checked={isChecked} onChange={handleCheckboxChange} />
//               }
//               label={
//                 <Typography variant="caption" sx={{ color: themeConfig.colors.text.secondary }}>
//                   {template.props.termsLabel || `By creating an account, I confirm that I've read and agree to ${themeConfig.brandName} Terms & Conditions.`}
//                 </Typography>
//               }
//             />
//           </Box>
//         );

//       case "Button":
//         return (
//           <Button
//             key={index}
//             variant={template.props.variant || "contained"}
//             type="submit"
//             fullWidth
//             sx={{
//               background: isChecked ? themeConfig.mainButtonColor.background : "gray",
//               color: themeConfig.mainButtonColor.color,
//               fontWeight: themeConfig.mainButtonColor.fontWeight,
//               textTransform: "none",
//               fontSize: { xs: "14px", md: "16px" },
//               borderRadius: "12px",
//               fontFamily: themeConfig.fonts.primary,
//               py: { xs: 1, md: 1.2 },
//               "&:hover": {
//                 background: isChecked ? themeConfig.mainButtonColor.background : "gray",
//                 opacity: 0.9,
//               }
//             }}
//             onClick={handleFormSubmit}
//             disabled={!isChecked}
//           >
//             {template.props.text}
//           </Button>
//         );

//       case "links":
//         return (
//           <Box key={index}>
//             <Typography
//               textAlign="center"
//               fontSize={{ xs: "12px", md: "14px" }}
//               mt={1}
//               sx={{
//                 color: themeConfig.colors.text.primary,
//                 fontFamily: themeConfig.fonts.primary,
//               }}
//             >
//               {template.props.loginTextLabel && (
//                 <>
//                   {template.props.loginTextLabel.split("Login")[0]}
//                   <Link href={`/${shopSlug}/login`} variant="body2" sx={{ color: themeConfig.colors.primary }}>
//                     Login
//                   </Link>
//                 </>
//               )}
//             </Typography>
//             <Typography
//               textAlign="center"
//               fontSize={{ xs: "12px", md: "14px" }}
//               mt={0.5}
//               sx={{
//                 color: themeConfig.colors.text.primary,
//                 fontFamily: themeConfig.fonts.primary,
//               }}
//             >
//               Back to{" "}
//               <Link href={`/${shopSlug}`} variant="body2" sx={{ color: themeConfig.colors.primary }}>
//                 Home
//               </Link>
//             </Typography>
//           </Box>
//         );

//       default:
//         return null;
//     }
//   };

//   // Check if there's a hero component in the template data
//     const heroComponent = (signUpTemplateData || defaultTemplateData).find(template => template?.type === "Hero");
    
//     // Get hero image URL
//     const getHeroImageUrl = () => {
//       if (heroComponent?.props?.image) {
//           const imageUrl = encodeURI(`${process.env.NEXT_PUBLIC_BASE_URL}/media/${heroComponent?.props?.image}?type=hero`);
//         return imageUrl;
//       }
//       return SignUpImage;
//     };
  


//   return (
//       templateLoading ? <LoadingSpinner/> :
//     <Box
//       sx={{
//         display: "flex",
//         flexDirection: "column",
//         minHeight: "100vh",
//         position: { xs: "relative", md: "static" },
//       }}
//     >
//       {/* Main content (scrollable) */}
//       <Box
//         sx={{
//           display: "flex",
//           justifyContent: "center",
//           flex: 1,
//           // pb: { xs: 0, sm: 3, md: 4 }
//           // Added extra padding bottom for mobile to prevent footer overlap
//           backgroundColor: themeConfig.colors.background.paper,
//         }}
//       >
//         <Box
//           sx={{
//              display: "flex",
//             flexDirection: { xs: "column", md: "row" },
//             width: "100%",
//             maxWidth: "none",
//             border: "none",
//             overflow: "hidden",
//               m: {xs: 2, md: 0},
//             minHeight: "auto",
//           }}
//         >
//           {/* Left Image Section */}
//           <Box
//             sx={{
//               display: { xs: "none", md: "flex" },
//               flex: 1,
//               minHeight: { md: "300px" },
//               backgroundImage: `url(${getHeroImageUrl()})`,
//               backgroundSize: "cover",
//               backgroundRepeat: "no-repeat",
//               backgroundPosition: "center",
//             }}
//           />

//           {/* Form Section Container */}
//           <Box
//             sx={{
//               flex: 1.2,
//               display: "flex",
//               alignItems: "center",
//               justifyContent: "center",
//                 padding: {xs: 1, sm: 2, md: 5}, // Padding around the form section only
//               minHeight: { xs: "100vh", md: "auto" },
//             }}
//           >
//             <Box
//               sx={{
//                   width: "80%",
//                 maxWidth: "none",
//                 overflow: "auto",
//                 maxHeight: "100%",
//                 padding: { xs: 2, sm: 3, md: 4 },
//                   borderRadius: "20px",
//                   backgroundColor: themeConfig?.colors?.primary?.lighter,
//                   border: {md: `2px solid ${themeConfig?.colors?.primary?.main}`},
//                 boxShadow: "none",
//                 // Custom scrollbar styling - only shows when content overflows
//                 "&::-webkit-scrollbar": {
//                   width: "8px",
//                 },
//                 "&::-webkit-scrollbar-track": {
//                   background: "transparent",
//                   borderRadius: "4px",
//                 },
//                 "&::-webkit-scrollbar-thumb": {
//                   background: themeConfig.colors.text.disabled,
//                   borderRadius: "4px",
//                   "&:hover": {
//                     background: themeConfig.colors.text.disabled,
//                   },
//                 },
//                 // Firefox scrollbar styling
//                 scrollbarWidth: "thin",
//                 scrollbarColor: `${themeConfig.colors.text.disabled} transparent`,
//               }}
//             >
//             {/* Render Header first */}
//               <>
//                   {(signUpTemplateData || defaultTemplateData).map((template, index) => {
//                   if (template?.type === "Header") {
//                     return renderFormComponent(template, index);
//                   }
//                   return null;
//                 })}

//                 {/* Dynamic form content based on template */}
//                 <form onSubmit={handleSubmit(onSubmit)}>
//                   <Grid container spacing={1.5}>
//                       {(signUpTemplateData || defaultTemplateData).map((template, index) => {
//                       if (template?.type === "Input") {
//                         return renderFormComponent(template, index);
//                       }
//                       return null;
//                     })}
//                   </Grid>

//                   {/* Render non-input components */}
//                     {(signUpTemplateData || defaultTemplateData).map((template, index) => {
//                     if (template?.type !== "Input" && template?.type !== "Header" && template?.type !== "links") {
//                       return renderFormComponent(template, index);
//                     }
//                     return null;
//                   })}

//                   {/* Terms Dialog */}
//                   <Dialog open={openModal} onClose={handleCloseModal} maxWidth="sm" fullWidth>
//                     <DialogTitle>Terms & Conditions</DialogTitle>
//                     <DialogContent dividers>
//                       <Typography paragraph>
//                         Welcome to {themeConfig.brandName}. Please read these Terms & Conditions ("Terms") carefully
//                         before using our service.
//                       </Typography>
//                       <Typography paragraph>
//                         1. <b>Acceptance of Terms.</b> By accessing and using {themeConfig.brandName}
//                         services, you accept and agree to be bound by the terms and provision of this agreement. If you do
//                         not agree to abide by the above, please do not use this service.
//                       </Typography>
//                       <Typography paragraph>
//                         2. <b>Use License.</b> Permission is granted to temporarily download one copy of the materials on{" "}
//                         {themeConfig.brandName} for personal, non-commercial transitory viewing only.
//                       </Typography>
//                     </DialogContent>
//                     <DialogActions>
//                       <Button
//                         onClick={handleCloseModal}
//                         sx={{
//                           color: themeConfig.colors.primary,
//                           backgroundColor: themeConfig.colors.primary,
//                           "&:hover": {
//                             backgroundColor: themeConfig.colors.primary,
//                             opacity: 0.9,
//                           },
//                         }}
//                         variant="contained"
//                         size="medium"
//                       >
//                         I UNDERSTAND
//                       </Button>
//                     </DialogActions>
//                   </Dialog>
//                 </form>

//                 {/* Render Links components after form */}
//                   {(signUpTemplateData || defaultTemplateData).map((template, index) => {
//                   if (template?.type === "links") {
//                     return renderFormComponent(template, index);
//                   }
//                   return null;
//                 })}
//               </>
//             </Box>
//           </Box>
//         </Box>
//       </Box>
//       <Box
//         sx={{
//           position: "sticky",
//           bottom: 0,
//           left: 0,
//           right: 0,
//           width: "100%",
//           backgroundColor: themeConfig.colors.background.paper,
//           zIndex: 1000,
//           boxShadow: themeConfig.custom.shadow.z1,
//         }}
//       >
//         <FooterVendor />
//       </Box>
//     </Box >
//   )
// }

// export default SignUp;
