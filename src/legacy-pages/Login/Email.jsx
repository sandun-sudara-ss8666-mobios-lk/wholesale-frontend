// import {useEffect, useState} from "react";
// import {Box, Button, Link, Typography} from "@mui/material";
// import {useNavigate} from "@/lib/router";
// import {useDispatch, useSelector} from "react-redux";
// import TextField from "../../components/textfield/TextField.jsx";
// import {setEmailDetails} from "../../features/userSlice.js";
// import AuthService from "../../service/auth/AuthService.js";
// import Swal from "sweetalert2";

// import FooterVendor from "../../components/footer/Footer.jsx";
// import DynamicImage from "../../components/DynamicImage.jsx";
// import {useThemeConfig} from "../../context/themeHooks.js";
// import PageService from "../../service/mainServices/PageService.js";
// import LoadingSpinner from "../../components/loading-animation/LoadingSpinner.jsx";

// const defaultPageContent = {
//     title: "Enter Your Email",
//     emailTexFiledPlaceholder: "Enter Email or Phone Number",
//     btnText: "Send",
//     goBackText: "Go Back to Sign In"
// }

// const Email = () => {
//     const { shopSlug } = useSelector((state) => state.shop)
//   const [email, setEmail] = useState("");
//   const [error, setError] = useState("");
//   const navigate = useNavigate();
//   const dispatch = useDispatch();

//   const { themeConfig } = useThemeConfig();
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
//   const [pageContent, setPageContent] = useState(null);
//   const [pageLoading, setPageLoading] = useState(true);

//   const validateEmail = (email) => {
//     const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; // Basic email regex
//     return regex.test(email);
//   };

//   //   const handleSend = async(email,role) => {
//   //     navigate("/otp-verification");

//   //      try {
//   //       const response = await AuthService.forgotPassword(email, "user");
//   //       const user = response.data;

//   //     //   dispatch(setUser({ user }));
//   //     //   localStorage.setItem("userData", JSON.stringify(user));

//   //     //   Toast.fire({
//   //     //     icon: "success",
//   //     //     title: "Login successful!",
//   //     //   });

//   //     //   navigate("/");
//   //     } catch (error) {
//   //     //   Toast.fire({
//   //     //     icon: "error",
//   //     //     title:
//   //     //       error.response?.data?.message || "Login failed. Please try again.",
//   //     //   });
//   //     }

//   //   };

//   const handleSend = async () => {
//     if (!email) {
//       setError("Email is required.");
//       Toast.fire({
//         icon: "error",
//         title: error || "Email is required.",
//       });
//       return;
//     }

//     if (!validateEmail(email)) {
//       setError("Please enter a valid email address.");
//       Toast.fire({
//         icon: "error",
//         title: error || "Please enter a valid email address.",
//       });
//       console.error(error);
//       return;
//     }
//     try {
//       const response = await AuthService.forgotPassword({
//         emailOrPhone: email,
//         role: "user",
//       });

//       Toast.fire({
//         icon: "success",
//         title: "Login successful!",
//       });
//       Toast.fire({
//         icon: "success",
//         title: "OTP sent successfully!",
//       });

//       console.log("OTP sent successfully:", response.data);
//         navigate(`/${shopSlug}/otp-verification`); // Navigate only after successful API call
//       const userEmail = {
//         userEmail: email,
//         userRole: "user",
//       };

//       dispatch(setEmailDetails(userEmail));
//       //localStorage.setItem("userData", JSON.stringify(user));
//     } catch (error) {
//       console.error("OTP send errorrr:", error);
//       Toast.fire({
//         icon: "error",
//         title: error?.message || "Login failed. Please try again.",
//       });
//       // Optionally, show an error message to the user
//     }
//   };
//   const styles = {
//     container: {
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
//   };

//   const fetchPageContent = async () => {
//       try{
//           const response = await PageService.getPageContent({slug: "forgot-password"});
//           if (response.components) {
//               const email = response?.components?.find(c => c.type === 'Email');
//               setPageContent(email?.props);
//           } else {
//               setPageContent(defaultPageContent)
//           }

//       }catch(error){
//           setPageContent(defaultPageContent)
//       }finally {
//           setPageLoading(false)
//       }
//   }

//     useEffect(() => {
//         fetchPageContent();
//     }, []);

//   return (
//       pageLoading ? <LoadingSpinner/> :
//     <Box sx={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
//       <Box 
//         style={styles.container} 
//         sx={{ 
//           p: { xs: 2 },
//           flex: 1,
//           display: "flex",
//           justifyContent: "center",
//           alignItems: "center"
//         }}
//       >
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
//                 {pageContent.title}
//             </Typography>
//             {/*<Typography*/}
//             {/*  variant="body2"*/}
//             {/*  sx={{*/}
//             {/*    margin: "10px 0",*/}
//             {/*  }}*/}
//             {/*>*/}
//             {/*  Lorem lipsum lorem lorem lipsum lorem*/}
//             {/*</Typography>*/}
//           </Box>

//           <Box
//             sx={{
//               display: "flex",
//               justifyContent: "center",
//               gap: "10px",
//               marginBottom: "20px",
//             }}
//           >
//             <TextField
//               placeholder={pageContent.emailTexFiledPlaceholder}
//               onChange={(e) => setEmail(e.target.value)}
//             />
//           </Box>

//           <Button
//             fullWidth
//             variant="contained"
//             onClick={handleSend}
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
//             }}
//           >
//               {pageContent?.btnText}
//           </Button>

//           <Box
//             sx={{ display: "flex", justifyContent: "center", marginTop: "10px" }}
//             gap={1}
//           >
//               <Link href={`/${shopSlug}/login`} variant="body2" color="primary">{pageContent?.goBackText}</Link>
//           </Box>
//         </div>
//       </Box>
//       <FooterVendor />
//     </Box>
//   );
// };

// export default Email;
