// import React, { useEffect, useState } from "react";
// import { Grid, Box, Button, Typography, IconButton, Menu } from "@mui/material";
// import { ArrowDropDown } from "@mui/icons-material";
// import { Link, useNavigate } from "@/lib/router";
// import quotationIcon from "../../../assets/quotation_icon.png";
// import cartIcon from "../../../assets/cart_icon.png";
// import SLFlag from "../../../assets/flag_sri_lanka.png";
// import profileIcon from "../../../assets/profile_icon.png";
// import { useTheme } from "@emotion/react";
// import {useThemeConfig} from "../../../context/themeHooks.js";
// import Shopping_cart from "../../shopping_cart/Shopping_cart";
// import CountryPopUp from "../../country_popup/popup1";
// import ProfilePopUp from "../../popup2/profilePopup.jsx";
// import QuatationPopUp from "../../quotation/quotation_popup";
// import TopBar from "../TopBar";
// import { useDispatch, useSelector } from "react-redux";
// import { CSSTransition, SwitchTransition } from "react-transition-group";
// import Logo from "../../../../public/Logo.png";
// import axios from "axios";
// import { useCurrentShopSlug } from "../../../utils/shopUtils.js";

// const DesktopView = ({ headerProps }) => {
//   const shopSlug = useCurrentShopSlug();
//   const [menuAnchorEl, setMenuAnchorEl] = useState(null);
//   const [searchAnchorEl, setSearchAnchorEl] = useState(null);
//   const [vendorAnchorEl, setVendorAnchorEl] = useState(null);
//   const [profileAnchorEl, setProfileAnchorEl] = useState(null);
//   const [cartAnchorEl, setCartAnchorEl] = useState(null);
//   const [quatationAnchorEl, setQuatationAnchorEl] = useState(null);
//   const [countryAnchorEl, setCountryAnchorEl] = useState(null);
//   const [messages, setMessages] = useState([]);
//   const [currentMessageIndex, setCurrentMessageIndex] = useState(0);
//   const { user: userAllDetails } = useSelector((state) => state.user);
//   const navigate = useNavigate();
//   const dispatch = useDispatch();
//   const isMenuOpen = Boolean(menuAnchorEl);
//   const theme = useTheme();
//   const {themeConfig} = useThemeConfig();
//   const openProfile = Boolean(profileAnchorEl);
//   const openCart = Boolean(cartAnchorEl);
//   const openQuatation = Boolean(quatationAnchorEl);
//   const openCountry = Boolean(countryAnchorEl);
//   const currency = process.env.NEXT_PUBLIC_CURRENCY || "$";

//   const handleMouseEnter = (event) => {
//     setProfileAnchorEl(event.currentTarget); // Open the menu
//   };

//   const handleMouseLeave = () => {
//     setProfileAnchorEl(null); // Close the menu
//   };

//   // const handleProfileClick = () => setProfileAnchorEl(event.currentTarget);
//   // const handleProfileClose = () => setProfileAnchorEl(null);

//   const handleCartClick = () => setCartAnchorEl(event.currentTarget);
//   const handleCartClose = () => setCartAnchorEl(null);

//   const handleQuatationClick = () => setQuatationAnchorEl(event.currentTarget);
//   const handleQuatationClose = () => setQuatationAnchorEl(null);

//   const handleCountryClick = () => setCountryAnchorEl(event.currentTarget);
//   const handleCountryClose = () => setCountryAnchorEl(null);

//   // const { accessToken, userDetails } = useSelector((state) => state.Auth);

//   // const theme=useTheme();
//   // const messages = [
//   //   // "Welcome to Comfy Monkey 🥰",
//   //   "Free Delivery Available ",
//   //   "24/7 Customer Support ",
//   // ]; // Add more messages here

//   useEffect(() => {
//     // Fetch announcements from the API
//     const fetchAnnouncements = async () => {
//       try {
//         const response = await axios.post(
//             `${process.env.NEXT_PUBLIC_BASE_URL}/announcement/view`
//         );
//         const { announcement, description } = response.data.data || []; // Adjust based on API response structure
//         setMessages([announcement, description]);
//         console.log("message", response);
//       } catch (error) {
//         console.error("Error fetching announcements:", error);
//         setMessages(["Welcome to Our Market Place 🥰"]); // Fallback message
//       }
//     };

//     fetchAnnouncements();
//   }, []);

//   useEffect(() => {
//     if (messages.length > 0) {
//       const interval = setInterval(() => {
//         setCurrentMessageIndex(
//             (prevIndex) => (prevIndex + 1) % messages.length
//         );
//       }, 5000); // Change message every 5 seconds

//       return () => clearInterval(interval); // Cleanup interval on component unmount
//     }
//   }, [messages]);

//   return (
//       <Box sx={{ width: "100%", height: "auto" }}>
//         {/* Top Blue Bar */}
//         {/*<TopBar height="40px" />*/}
//         {/*Notification Header */}
//         <Box
//             sx={{
//               width: "100%",
//               height: "10%",
//               bgcolor: theme.palette.primary.main,
//               display: "flex",
//               justifyContent: "center",
//               alignItems: "center",
//               p: 1,
//               overflow: "hidden", // Prevent overflow during animation
//             }}
//         >
//           <SwitchTransition>
//             <CSSTransition
//                 key={currentMessageIndex}
//                 timeout={500}
//                 classNames="fade"
//             >
//               <Typography
//                   variant="subtitle1"
//                   fontWeight={600}
//                   sx={{ color: themeConfig.colors.background.paper }}
//               >
//                 {messages[currentMessageIndex]}
//               </Typography>
//             </CSSTransition>
//           </SwitchTransition>
//         </Box>

//         {/* Main Header */}
//         <Grid
//             container
//             sx={{
//               backgroundColor: theme.palette.grey[200],
//               padding: "0.5rem",
//               paddingX: "2rem",
//               alignItems: "center",
//             }}
//         >
//           {/* Logo */}
//           <Grid
//               item
//               xs={0}
//               display="flex"
//               justifyContent="center"
//               alignItems="center"
//           >
//             <Link to="/">
//               <Box
//                   component="img"
//                   src={Logo}
//                   alt="Logo"
//                   sx={{
//                     width: 70,
//                     margin: "0 auto",
//                     objectFit: "contain", // Ensures the image fits within the box
//                     borderRadius: 0, // Make sure it is square or rectangular, no rounding
//                   }}
//               />{" "}
//             </Link>
//           </Grid>

//           <Grid item sx={{ width: "100%" }} xs={5}>
//             <Typography
//                 variant="body1"
//                 component="div"
//                 sx={{
//                   display: "flex",
//                   alignItems: "center",
//                   gap: 2,
//                   paddingX: "30px",
//                 }}
//             >
//               <Button component={Link} to="/" variant="text">
//                 HOME
//               </Button>
//               <Button variant="text">ABOUT US</Button>
//               <Button variant="text">CONTACT US</Button>
//             </Typography>
//           </Grid>

//           {/* Icons */}
//           <Grid
//               item
//               xs={6}
//               sx={{
//                 display: "flex",
//                 justifyContent: "flex-end",
//                 alignItems: "center",
//                 gap: 3,
//               }}
//           >
//             <Button
//                 sx={{
//                   color: "black",
//                 }}
//                 onClick={handleCountryClick}
//             >
//               <img
//                   src={SLFlag}
//                   alt="Sri Lanka Flag"
//                   width={50}
//                   height={30}
//                   style={{ marginRight: "4px" }}
//               />
//               {currency}
//               <ArrowDropDown />
//             </Button>
//             <Menu
//                 open={openCountry}
//                 anchorEl={countryAnchorEl}
//                 onClose={handleCountryClose}
//                 anchorOrigin={{
//                   vertical: "top",
//                   horizontal: "center",
//                 }}
//                 transformOrigin={{
//                   vertical: "top",
//                   horizontal: "left",
//                 }}
//                 PaperProps={{
//                   elevation: 3,
//                   sx: {
//                     mt: 12,
//                     overflow: "visible",
//                     filter: "drop-shadow(0px 2px 8px rgba(0,0,0,0.32))",
//                     "&::before": {
//                       content: '""',
//                       position: "absolute",
//                       top: 0,
//                       left: "50%",
//                       transform: "translate(-50%, -50%) rotate(45deg)",
//                       width: 10,
//                       height: 10,
//                       bgcolor: "background.paper",
//                       zIndex: 0,
//                     },
//                   },
//                 }}
//             >
//               <CountryPopUp />
//             </Menu>

//             <IconButton
//                 sx={{ backgroundColor: theme.palette.grey[300] }}
//                 onClick={handleQuatationClick}
//             >
//               <img
//                   src={quotationIcon}
//                   alt="Quotation"
//                   width={27}
//                   height={25.68}
//               />
//             </IconButton>
//             <Menu
//                 open={openQuatation}
//                 anchorEl={quatationAnchorEl}
//                 onClose={handleQuatationClose}
//                 anchorOrigin={{
//                   vertical: "top",
//                   horizontal: "center",
//                 }}
//                 transformOrigin={{
//                   vertical: "top",
//                   horizontal: "center",
//                 }}
//                 PaperProps={{
//                   elevation: 0,
//                   sx: {
//                     mt: 6,
//                     overflow: "visible",
//                     filter: "drop-shadow(0px 2px 8px rgba(0,0,0,0.32))",
//                     "&::before": {
//                       content: '""',
//                       position: "absolute",
//                       top: 0,
//                       right: "48%",
//                       width: 15,
//                       height: 15,
//                       bgcolor: "background.paper",
//                       transform: "translateY(-50%) rotate(45deg)",
//                       zIndex: 0,
//                     },
//                   },
//                 }}
//             >
//               <QuatationPopUp />
//             </Menu>

//             <IconButton
//                 sx={{ backgroundColor: theme.palette.grey[300] }}
//                 onClick={handleCartClick}
//             >
//               <img src={cartIcon} alt="Cart" width={27} height={25.68} />
//             </IconButton>
//             <Menu
//                 open={openCart}
//                 anchorEl={cartAnchorEl}
//                 onClose={handleCartClose}
//                 anchorOrigin={{
//                   vertical: "top",
//                   horizontal: "right",
//                 }}
//                 transformOrigin={{
//                   vertical: "top",
//                   horizontal: "right",
//                 }}
//                 PaperProps={{
//                   elevation: 0,
//                   sx: {
//                     mt: 12,
//                     overflow: "visible",
//                     filter: "drop-shadow(0px 2px 8px rgba(0,0,0,0.32))",
//                     "&::before": {
//                       content: '""',
//                       position: "absolute",
//                       top: 0,
//                       right: 250,
//                       width: 15,
//                       height: 15,
//                       bgcolor: "background.paper",
//                       transform: "translateY(-50%) rotate(45deg)",
//                       zIndex: 0,
//                     },
//                   },
//                 }}
//             >
//               <Shopping_cart />
//             </Menu>

//             <IconButton
//                 sx={{ backgroundColor: theme.palette.grey[300] }}
//                 onMouseEnter={handleMouseEnter}
//                 onClick={handleMouseEnter}
//             >
//               <img src={profileIcon} alt="Profile" width={27} height={25.68} />
//             </IconButton>
//             <Menu
//                 open={openProfile}
//                 anchorEl={profileAnchorEl}
//                 onClose={handleMouseLeave}
//                 anchorOrigin={{
//                   vertical: "bottom",
//                   horizontal: "right",
//                 }}
//                 transformOrigin={{
//                   vertical: "top",
//                   horizontal: "right",
//                 }}
//                 PaperProps={{
//                   elevation: 0,
//                   sx: {
//                     mt: 1,
//                     overflow: "visible",
//                     // filter: "drop-shadow(0px 2px 8px rgba(0,0,0,0.32))",
//                     "&::before": {
//                       content: '""',
//                       position: "absolute",
//                       top: 0,
//                       right: 14,
//                       width: 10,
//                       height: 10,
//                       // bgcolor: "background.paper",
//                       transform: "translateY(-50%) rotate(45deg)",
//                       zIndex: 0,
//                     },
//                   },
//                 }}
//                 MenuListProps={{
//                   onMouseLeave: handleMouseLeave,
//                 }}
//             >
//               <ProfilePopUp />
//             </Menu>

//             <Grid item direction="column">
//               <Grid item>
//                 <Typography
//                     variant="subtitle1"
//                     sx={{ fontWeight: "bold" }}
//                     color={theme.palette.error.main}
//                 >
//                   Welcome
//                 </Typography>
//                 {userAllDetails?.name ? (
//                     <>
//                       <Typography variant="subtitle1" sx={{ fontWeight: "bold" }}>
//                         {userAllDetails.name}
//                       </Typography>
//                       {/*<Typography*/}
//                       {/*    onClick={handleLogout}*/}
//                       {/*    sx={{*/}
//                       {/*        color: theme.palette.primary.main,*/}
//                       {/*        cursor: "pointer",*/}
//                       {/*        textDecoration: "underline",*/}
//                       {/*    }}*/}
//                       {/*>*/}
//                       {/*    Logout*/}
//                       {/*</Typography>*/}
//                     </>
//                 ) : (
//                     <Grid container flexDirection={"row"} alignItems="center">
//                       <Typography
//                           sx={{
//                             color: "inherit",
//                             cursor: "pointer",
//                             textDecoration: "none",
//                             marginRight: 1, // Adds spacing between Login and Signup
//                           }}
//                           onClick={() => navigate(`/login`)}
//                       >
//                         Login /
//                       </Typography>
//                       <Typography
//                           sx={{
//                             color: "inherit",
//                             cursor: "pointer",
//                             textDecoration: "none",
//                           }}
//                           onClick={() => navigate(`/signup`)} // Navigate to signup page
//                       >
//                         Signup
//                       </Typography>
//                     </Grid>
//                 )}
//               </Grid>
//               <Grid item>
//                 {/*{accessToken ? (*/}
//                 {/*    <span style={{ color: "black", cursor: "pointer" }}>*/}
//                 {/*    {userDetails?.lastName || "User"}*/}
//                 {/*  </span>*/}
//                 {/*) : (*/}
//                 {/*    <span style={{ color: "black", cursor: "pointer" }}>*/}
//                 {/*    Login / SignUp*/}
//                 {/*  </span>*/}
//                 {/*)}*/}
//               </Grid>
//             </Grid>
//           </Grid>
//         </Grid>
//       </Box>
//   );
// };

// export default DesktopView;
