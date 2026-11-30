// import React, { useState } from "react";
// import {
//   Grid,
//   Box,
//   Button,
//   Typography,
//   IconButton,
//   Menu,
// } from "@mui/material";
// import {
//   Menu as MenuIcon,
//   ArrowDropDown,
// } from "@mui/icons-material";
// import quotationIcon from "../../../assets/quotation_icon.png";
// import cartIcon from "../../../assets/cart_icon.png";
// import SLFlag from "../../../assets/flag_sri_lanka.png";
// import { useTheme } from "@emotion/react";
// import Shopping_cart from "../../shopping_cart/Shopping_cart";
// import CountryPopUp from "../../country_popup/popup1";
// import QuatationPopUp from "../../quotation/quotation_popup";
// import MainMenu from "../MainMenu";
// import TopBar from "../TopBar";
// import Logo from "../../../../public/Logo.png"
// import { Link } from "@/lib/router";


// const MobileView = () => {
//   const [menuAnchorEl, setMenuAnchorEl] = useState(null);
//   const [searchAnchorEl, setSearchAnchorEl] = useState(null);
//   const [drawerOpen, setDrawerOpen] = useState(false);
//   const [vendorAnchorEl, setVendorAnchorEl] = useState(null);
//   const [profileAnchorEl, setProfileAnchorEl] = useState(null);
//   const [cartAnchorEl, setCartAnchorEl] = useState(null);
//   const [quatationAnchorEl, setQuatationAnchorEl] = useState(null);
//   const [countryAnchorEl, setCountryAnchorEl] = useState(null);

//   const isMenuOpen = Boolean(menuAnchorEl);
//   const theme = useTheme();
//   const openCart = Boolean(cartAnchorEl);
//   const openQuatation = Boolean(quatationAnchorEl);
//   const openCountry = Boolean(countryAnchorEl);

//   const handleOpenMenu = (event) => setMenuAnchorEl(event.currentTarget);
//   const handleCloseMenu = () => setMenuAnchorEl(null);

//   const toggleDrawer = (open) => () => setDrawerOpen(open);

//   const handleCartClick = () => setCartAnchorEl(event.currentTarget);
//   const handleCartClose = () => setCartAnchorEl(null);

//   const handleQuatationClick = () => setQuatationAnchorEl(event.currentTarget);
//   const handleQuatationClose = () => setQuatationAnchorEl(null);

//   const handleCountryClick = () => setCountryAnchorEl(event.currentTarget);
//   const handleCountryClose = () => setCountryAnchorEl(null);

//   return (
//     <Box sx={{ width: "100%", height: "60px" }}>
//       {/* Top Blue Bar */}
//       <TopBar height="20px" />

//       {/* Main Header */}
//       <Grid
//         container
//         sx={{
//           backgroundColor: theme.palette.grey[200],
//           padding: "0.5rem",
//           paddingX: "1rem",
//           alignItems: "center",
//         }}
//       >

//         {/* Mobile: Menu Button */}
//         <Grid item xs={2} sx={{ alignItems: "left", }}>
//           <IconButton onClick={toggleDrawer(true)}>
//             <MenuIcon />
//           </IconButton>
//         </Grid>

//         {/* Logo */}
//         <Grid item xs={1} display="flex" justifyContent="center" alignItems="center">
//           <Link to="/">
//             <Box
//               component="img"
//               src={Logo}
//               alt="Logo"
//               sx={{
//                 width: 80,
//                 margin: '0 auto',
//                 objectFit: 'contain', // Ensures the image fits within the box
//                 borderRadius: 0, // Make sure it is square or rectangular, no rounding
//               }}
//             />  </Link>

//         </Grid>

//         {/* Icons */}
//         <Grid
//           item
//           xs={8}
//           sx={{
//             display: "flex",
//             justifyContent: "flex-end",
//             alignItems: "center",
//             gap: 2,
//           }}
//         >
//           <Grid item sx={{ display: "flex", alignItems: "center", gap: 1 }}>
//             <Button
//               sx={{
//                 color: "black",
//                 fontSize: "10px"
//               }}
//               onClick={handleCountryClick}
//             >
//               <img
//                 src={SLFlag}
//                 alt="Sri Lanka Flag"
//                 width={25}
//                 height={20}
//                 style={{ marginRight: "4px" }}
//               />
//               EN
//               <ArrowDropDown />
//             </Button>
//             <Menu
//               open={openCountry}
//               anchorEl={countryAnchorEl}
//               onClose={handleCountryClose}
//               anchorOrigin={{
//                 vertical: "top",
//                 horizontal: "center",
//               }}
//               transformOrigin={{
//                 vertical: "top",
//                 horizontal: "right",
//               }}
//               PaperProps={{
//                 elevation: 0,
//                 sx: {
//                   mt: 7,
//                   ml: "20%",
//                   overflow: "visible",
//                   filter: "drop-shadow(0px 2px 8px rgba(0,0,0,0.32))",
//                   "&::before": {
//                     content: '""',
//                     position: "absolute",
//                     top: 0,
//                     left: 170,
//                     width: 15,
//                     height: 15,
//                     bgcolor: "background.paper",
//                     transform: "translateY(-50%) rotate(45deg)",
//                     zIndex: 0,
//                   },
//                 },
//               }}
//             >
//               <CountryPopUp />
//             </Menu>

//             <IconButton
//               sx={{ backgroundColor: theme.palette.grey[300] }}
//               onClick={handleQuatationClick}
//             >
//               <img
//                 src={quotationIcon}
//                 alt="Quotation"
//                 width={20}
//                 height={20}
//               />
//             </IconButton>
//             <Menu
//               open={openQuatation}
//               anchorEl={quatationAnchorEl}
//               onClose={handleQuatationClose}
//               anchorOrigin={{
//                 vertical: "top",
//                 horizontal: "right",
//               }}
//               transformOrigin={{
//                 vertical: "top",
//                 horizontal: "right",
//               }}
//               PaperProps={{
//                 elevation: 0,
//                 sx: {
//                   mt: 7,
//                   overflow: "visible",
//                   filter: "drop-shadow(0px 2px 8px rgba(0,0,0,0.32))",
//                   "&::before": {
//                     content: '""',
//                     position: "absolute",
//                     top: 0,
//                     right: 60,
//                     width: 15,
//                     height: 15,
//                     bgcolor: "background.paper",
//                     transform: "translateY(-50%) rotate(45deg)",
//                     zIndex: 0,
//                   },
//                 },
//               }}
//             >
//               <QuatationPopUp />
//             </Menu>

//             <IconButton
//               sx={{ backgroundColor: theme.palette.grey[300] }}
//               onClick={handleCartClick}
//             >
//               <img src={cartIcon} alt="Cart" width={20} height={20} />
//             </IconButton>
//             <Menu
//               open={openCart}
//               anchorEl={cartAnchorEl}
//               onClose={handleCartClose}
//               anchorOrigin={{
//                 vertical: "top",
//                 horizontal: "right",
//               }}
//               transformOrigin={{
//                 vertical: "top",
//                 horizontal: "right",
//               }}
//               PaperProps={{
//                 elevation: 0,
//                 sx: {
//                   mt: 7,
//                   overflow: "visible",
//                   filter: "drop-shadow(0px 2px 8px rgba(0,0,0,0.32))",
//                   "&::before": {
//                     content: '""',
//                     position: "absolute",
//                     top: 0,
//                     right: 15,
//                     width: 15,
//                     height: 15,
//                     bgcolor: "background.paper",
//                     transform: "translateY(-50%) rotate(45deg)",
//                     zIndex: 0,
//                   },
//                 },
//               }}
//             >
//               <Shopping_cart />
//             </Menu>
//           </Grid>
//         </Grid>
//       </Grid>

//       {/* Mobile: Drawer */}
//       <MainMenu
//         drawerOpen={drawerOpen}
//         toggleDrawer={toggleDrawer}
//         menuAnchorEl={menuAnchorEl}
//         isMenuOpen={isMenuOpen}
//         handleOpenMenu={handleOpenMenu}
//         handleCloseMenu={handleCloseMenu}
//       />
//     </Box>
//   );
// };

// export default MobileView;
