// import  {useEffect, useState,useRef} from "react";
// import {
//     Box,
//     Button,
//     Divider,
//     Drawer,
//     Grid,
//     IconButton,
//     InputAdornment,
//     List,
//     ListItem,
//     ListItemText,
//     Menu,
//     MenuItem,
//     Popover,
//     TextField,
//     Typography,
// } from "@mui/material";
// import {ArrowDropDown, ArrowDropUp, Menu as MenuIcon, Search as SearchIcon,} from "@mui/icons-material";
// import {Link, useNavigate} from "@/lib/router";
// import useMediaQuery from "@mui/material/useMediaQuery";
// import quotationIcon from "../../assets/quotation_icon.png";
// import cartIcon from "../../assets/cart_icon.png";
// import profileIcon from "../../assets/profile_icon.png";
// import SLFlag from "../../assets/flag_sri_lanka.png";
// import {useTheme} from "@emotion/react";
// import {useThemeConfig} from "../../context/themeHooks.js";
// import ProfilePopUp from "../popup2/profilePopup.jsx";
// import Shopping_cart from "../shopping_cart/Shopping_cart";
// import CountryPopUp from "../country_popup/popup1";
// import QuatationPopUp from "../quotation/quotation_popup";
// import {CATEGORY_DROPDOWN} from "../../utils/constants.js";
// import {CSSTransition, SwitchTransition} from "react-transition-group";
// import { useCurrentShopSlug } from "../../utils/shopUtils.js";

// const Header = () => {
//     const [menuAnchorEl, setMenuAnchorEl] = useState(null);
//     const [searchAnchorEl, setSearchAnchorEl] = useState(null);
//     const [drawerOpen, setDrawerOpen] = useState(false);
//     const [vendorAnchorEl, setVendorAnchorEl] = useState(null);
//     const [profileAnchorEl, setProfileAnchorEl] = useState(null);
//     const [cartAnchorEl, setCartAnchorEl] = useState(null);
//     const [quatationAnchorEl, setQuatationAnchorEl] = useState(null);
//     const [countryAnchorEl, setCountryAnchorEl] = useState(null);

//     const isMobile = useMediaQuery("(max-width:850px)");
//     const isMenuOpen = Boolean(menuAnchorEl);
//     const isSearchOpen = Boolean(searchAnchorEl);
//     const theme = useTheme();
//     const {themeConfig} = useThemeConfig();
//     const open = Boolean(vendorAnchorEl);
//     const openProfile = Boolean(profileAnchorEl);
//     const openCart = Boolean(cartAnchorEl);
//     const openQuatation = Boolean(quatationAnchorEl);
//     const openCountry = Boolean(countryAnchorEl);
//     const nodeRef = useRef(null);
//     const shopSlug = useCurrentShopSlug();

//     const handleOpenMenu = (event) => setMenuAnchorEl(event.currentTarget);
//     const handleCloseMenu = () => setMenuAnchorEl(null);

//     const toggleDrawer = (open) => () => setDrawerOpen(open);

//     const handleOpenSearch = (event) => setSearchAnchorEl(event.currentTarget);
//     const handleCloseSearch = () => setSearchAnchorEl(null);

//     const handleVendorClick = (event) => setVendorAnchorEl(event.currentTarget);
//     const handleVendorClose = () => setVendorAnchorEl(null);

//     const handleProfileClick = (event) => {
//         setProfileAnchorEl(event.currentTarget);
//     };
//     const handleProfileClose = () => setProfileAnchorEl(null);

//     const handleCartClick = (event) => {
//         setCartAnchorEl(event.currentTarget);
//     };

//     const handleCartClose = () => setCartAnchorEl(null);


//     const handleQuatationClick = (event)=>{
//         setQuatationAnchorEl(event.currentTarget);
//     }
//     const handleQuatationClose = () => setQuatationAnchorEl(null);


//     const handleCountryClick = (event)=>{
//         setCountryAnchorEl(event.currentTarget);
//     }
//     const handleCountryClose = () => setCountryAnchorEl(null);


//     const navigate = useNavigate();

//     const handleLoginClick = () => {
//         navigate('/login'); // Navigate to the login page
//     };
//     const handleSignUpnClick = () => {
//         navigate('/signup'); // Navigate to the login page
//     };

//     const messages = [
//         "Welcome to Comfy Monkey 🥰",
//         "Free Delivery Available 🛻",
//         "24/7 Customer Support 📞",
//     ]; // Add more messages here

//     const [currentMessageIndex, setCurrentMessageIndex] = useState(0);

//     useEffect(() => {
//         const interval = setInterval(() => {
//             setCurrentMessageIndex((prevIndex) => (prevIndex + 1) % messages.length);
//         }, 5000); // Change message every 8 seconds

//         return () => clearInterval(interval); // Cleanup interval on component unmount
//     }, [messages.length]);

//     return (
//     <Box sx={{ width: "100%", height: "auto" }}>
//       {/* Top Blue Bar */}
//       {/*<Grid*/}
//       {/*  container*/}
//       {/*  sx={{*/}
//       {/*    backgroundColor: theme.palette.primary.darker,*/}
//       {/*    color: "white",*/}
//       {/*    //padding: "1rem",*/}
//       {/*    alignItems: "center",*/}
//       {/*    height: "40px",*/}
//       {/*  }}*/}
//       {/*/>*/}

//         <Box
//             sx={{
//                 width: "100%",
//                 height: "40px",
//                 bgcolor: themeConfig.colors.primary.main,
//                 display: "flex",
//                 justifyContent: "center",
//                 alignItems: "center",
//                 p: 1,
//                 overflow: "hidden", // Prevent overflow during animation
//             }}
//         >
//             <SwitchTransition>
//                 <CSSTransition
//                     key={currentMessageIndex}
//                     timeout={500}
//                     classNames="fade"
//                     nodeRef={nodeRef}
//                 >
//                     <Typography ref={nodeRef} variant="subtitle1" fontWeight={600} sx={{ color: themeConfig.colors.background.paper }}>
//                         {messages[currentMessageIndex]}
//                     </Typography>
//                 </CSSTransition>
//             </SwitchTransition>
//         </Box>
//             {/* Main Header */}
//             <Grid
//                 container
//                 sx={{
//                     backgroundColor: theme.palette.grey[200],
//                     paddingX: "4rem",
//                     alignItems: "center",
//                 }}
//                 spacing={3}
//             >
//                 {/* Mobile: Menu Button */}
//                 {isMobile && (
//                     <Grid item xs={1} spacing={10}>
//                         <IconButton onClick={toggleDrawer(true)}>
//                             <MenuIcon/>
//                         </IconButton>
//                     </Grid>
//                 )}

//                 {/* Logo */}
//                 <Grid item xs={isMobile ? 6 : 2}>
//                     <Typography variant="h6">Logo</Typography>
//                 </Grid>

//                 {/* Search Input */}
//                 {!isMobile && (
//                     <Grid
//                         item
//                         xs={5}
//                         sx={{display: "flex", alignItems: "center", gap: 1}}
//                     >
//                         <TextField
//                             placeholder="Search What You Need"
//                             sx={{
//                                 width: "80%",
//                                 "& .MuiOutlinedInput-root": {
//                                     borderRadius: "50px",
//                                     height: "40px",
//                                     backgroundColor: theme.palette.grey[300],
//                                 },
//                             }}
//                             InputProps={{
//                                 startAdornment: (
//                                     <InputAdornment position="start">
//                                         <SearchIcon/>
//                                     </InputAdornment>
//                                 ),
//                             }}
//                         />
//                         <Button
//                             variant="contained"
//                             sx={{height: "40px", borderRadius: "50px"}}
//                         >
//                             SEARCH
//                         </Button>
//                     </Grid>
//                 )}

//         {/* Icons */}
//         <Grid
//           item
//           xs={isMobile ? 4 : 5}
//           sx={{
//             display: "flex",
//             justifyContent: isMobile ? "flex-end" : "flex-end",
//             alignItems: "center",
//             gap: 2,
//           }}
//         >
//           {isMobile && (
//             <Grid
//               item
//               xs={5}
//               sx={{ display: "flex", alignItems: "center", gap: 1 }}
//             >
//               <IconButton onClick={handleOpenSearch}>
//                 <SearchIcon />
//               </IconButton>
//               <Popover
//                 open={isSearchOpen}
//                 anchorEl={searchAnchorEl}
//                 onClose={handleCloseSearch}
//                 anchorOrigin={{
//                   vertical: "bottom",
//                   horizontal: "left",
//                 }}
//                 transformOrigin={{
//                   vertical: "top",
//                   horizontal: "left",
//                 }}
//               >
//                 <Grid container sx={{ padding: 2, gap: 1 }}>
//                   <TextField
//                     placeholder="Search What You Need"
//                     sx={{
//                       width: "100%",
//                       "& .MuiOutlinedInput-root": {
//                         borderRadius: "50px",
//                         height: "40px",
//                       },
//                     }}
//                     InputProps={{
//                       startAdornment: (
//                         <InputAdornment position="start">
//                           <SearchIcon />
//                         </InputAdornment>
//                       ),
//                     }}
//                   />
//                   <Button
//                     variant="contained"
//                     sx={{ height: "40px", borderRadius: "50px", width: "100%" }}
//                   >
//                     SEARCH
//                   </Button>
//                 </Grid>
//               </Popover>
//             </Grid>
//           )}
//           {!isMobile && (
//             <>
//               <Button
//                 sx={{
//                   color: themeConfig.colors.text.primary,
//                 }}
//                 onClick={handleCountryClick}
//               >
//                 <img
//                   src={SLFlag}
//                   alt="Sri Lanka Flag"
//                   width={50}
//                   height={30}
//                   style={{ marginRight: "4px" }}
//                 />
//                 EN
//                 <ArrowDropDown />
//               </Button>
//               <Menu
//                 open={openCountry}
//                 anchorEl={countryAnchorEl}
//                 onClose={handleCountryClose}
//                 anchorOrigin={{
//                   vertical: "top",
//                   horizontal: "left",
//                 }}
//                 transformOrigin={{
//                   vertical: "top",
//                   horizontal: "right",
//                 }}
//                 PaperProps={{
//                   elevation: 0,
//                   sx: {
//                     mt: 11,
//                     ml: "70%",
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
//               >
//                 <CountryPopUp />
//               </Menu>
//             </>
//           )}
//           <IconButton sx={{ backgroundColor: theme.palette.grey[300] }} onClick={handleQuatationClick}>
//             <img
//               src={quotationIcon}
//               alt="Quotation"
//               width={27}
//               height={25.68}
//             />
//           </IconButton>
//           {!isMobile && (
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
//                   mt: 11,
//                   overflow: "visible",
//                   filter: "drop-shadow(0px 2px 8px rgba(0,0,0,0.32))",
//                   "&::before": {
//                     content: '""',
//                     position: "absolute",
//                     top: 0,
//                     right: 300,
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
//           )}
//           <IconButton
//             sx={{ backgroundColor: theme.palette.grey[300] }}
//             onClick={handleCartClick}
//           >
//             <img src={cartIcon} alt="Cart" width={27} height={25.68} />
//           </IconButton>
//           {!isMobile && (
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
//                   mt: 11,
//                   overflow: "visible",
//                   filter: "drop-shadow(0px 2px 8px rgba(0,0,0,0.32))",
//                   "&::before": {
//                     content: '""',
//                     position: "absolute",
//                     top: 0,
//                     right: 250,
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
//           )}

//                     <IconButton
//                         sx={{backgroundColor: theme.palette.grey[300]}}
//                         onClick={handleProfileClick}
//                     >
//                         <img src={profileIcon} alt="Profile" width={27} height={25.68}/>
//                     </IconButton>
//                     {!isMobile && (
//                         <Menu
//                             open={openProfile}
//                             anchorEl={profileAnchorEl}
//                             onClose={handleProfileClose}
//                             anchorOrigin={{
//                                 vertical: "top",
//                                 horizontal: "right",
//                             }}
//                             transformOrigin={{
//                                 vertical: "top",
//                                 horizontal: "right",
//                             }}
//                             PaperProps={{
//                                 elevation: 0,
//                                 sx: {
//                                     mt: 11,
//                                     overflow: "visible",
//                                     filter: "drop-shadow(0px 2px 8px rgba(0,0,0,0.32))",
//                                     "&::before": {
//                                         content: '""',
//                                         position: "absolute",
//                                         top: 0,
//                                         right: 185,
//                                         width: 15,
//                                         height: 15,
//                                         bgcolor: "background.paper",
//                                         transform: "translateY(-50%) rotate(45deg)",
//                                         zIndex: 0,
//                                     },
//                                 },
//                             }}
//                         >
//                             <ProfilePopUp/>
//                         </Menu>
//                     )}

//                     {!isMobile && (
//                         <Grid item direction="column">
//                             <Grid item>
//                                 <Typography
//                                     variant="body1"
//                                     sx={{fontWeight: "bold"}}
//                                     color={theme.palette.error.main}
//                                 >
//                                     Welcome
//                                 </Typography>
//                             </Grid>
//                             <Grid item>
//                 <span style={{color: themeConfig.colors.text.primary, cursor: "pointer"}}>
//                  <span onClick={handleLoginClick} style={{cursor: "pointer"}}> Login </span>/
//                     <span  style={{cursor: "pointer"}} onClick={{handleSignUpnClick}}>SignUp</span>
//                 </span>
//                             </Grid>
//                         </Grid>
//                     )}
//                 </Grid>
//             </Grid>

//             {/* Navbar */}
//             {!isMobile && (
//                 <Grid
//                     container
//                     sx={{
//                         backgroundColor: theme.palette.grey[200],
//                         padding: "16px",
//                         justifyContent: "space-between",
//                         boxShadow: themeConfig.custom.shadow.z1,
//                     }}
//                 >
//                     <Grid item sx={{width: "100%"}}>
//                         <Typography
//                             variant="body1"
//                             component="div"
//                             sx={{
//                                 display: "flex",
//                                 alignItems: "center",
//                                 gap: 1,
//                                 paddingX: "50px",
//                             }}
//                         >
//                             <Button
//                                 variant="outlined"
//                                 startIcon={<MenuIcon/>}
//                                 sx={{justifyContent: "flex-start", textTransform: "none"}}
//                                 onClick={handleOpenMenu}
//                                 endIcon={isMenuOpen ? <ArrowDropUp/> : <ArrowDropDown/>}
//                             >
//                                 Categories
//                             </Button>
//                             <Menu
//                                 anchorEl={menuAnchorEl}
//                                 open={isMenuOpen}
//                                 onClose={handleCloseMenu}
//                                 PaperProps={{
//                                     sx: {
//                                         width: "auto",
//                                         padding: "8px",
//                                         mt:2
//                                     },
//                                 }}
//                             >
//                                 {CATEGORY_DROPDOWN.map((category) => (
//                                     <Link key={category.id} to={`/categories/${category.categorySlug}/${category.id}`}
//                                           style={{textDecoration: 'none', color: 'inherit'}}>
//                                         <MenuItem  onClick={handleCloseMenu}>
//                                             {category.icon && (
//                                                 <img
//                                                     src={category.icon}
//                                                     alt={category.title}
//                                                     style={{marginRight: 8, width: 20, height: 20}}
//                                                 />
//                                             )}
//                                             {category.title}
//                                         </MenuItem>
//                                     </Link>
//                                 ))}
//                             </Menu>
//                             <Button component={Link} to={`/`} variant="text">HOME</Button>
//                             <Button component={Link} to="all-vendors" variant="text">ALL VENDORS</Button>
//                             <Button  component={Link} to="about-us" variant="text">ABOUT US</Button>
//                             <Button component={Link} to="contact-us" variant="text">CONTACT US</Button>
//                             <Box sx={{flexGrow: 1}}></Box>
//                             <Button
//                                 variant="text"
//                                 sx={{textAlign: "end"}}
//                                 endIcon={open ? <ArrowDropUp/> : <ArrowDropDown/>}
//                                 onClick={handleVendorClick}
//                             >
//                                 VENDOR ZONE
//                             </Button>
//                             <Menu
//                                 anchorEl={vendorAnchorEl}
//                                 open={open}
//                                 onClose={handleVendorClose}
//                                 anchorOrigin={{
//                                     vertical: "bottom",
//                                     horizontal: "right",
//                                 }}
//                                 transformOrigin={{
//                                     vertical: "top",
//                                     horizontal: "right",
//                                 }}
//                                 slotProps={{
//                                     paper: {
//                                         elevation: 0,
//                                         sx: {
//                                             mt: 1,
//                                             overflow: "visible",
//                                             filter: "drop-shadow(0px 2px 8px rgba(0,0,0,0.32))",
//                                             "&::before": {
//                                                 content: '""',
//                                                 position: "absolute",
//                                                 top: 0,
//                                                 right: 60,
//                                                 width: 15,
//                                                 height: 15,
//                                                 bgcolor: "background.paper",
//                                                 transform: "translateY(-50%) rotate(45deg)",
//                                                 zIndex: 0,
//                                             },
//                                         },
//                                     },
//                                 }}
//                             >
//                                 <ListItemText
//                                     primary={
//                                         <Box sx={{padding: 1}}>
//                                             <Typography variant="body1">Become a Vendor</Typography>
//                                             <Typography variant="body2">Vendor login</Typography>
//                                         </Box>
//                                     }
//                                 />
//                             </Menu>
//                         </Typography>
//                     </Grid>
//                 </Grid>
//             )}

//             {/* Mobile: Drawer */}
//             <Drawer anchor="left" open={drawerOpen} onClose={toggleDrawer(false)}>
//                 <Box sx={{width: 250, padding: 2}}>
//                     <List>
//                         <ListItem>
//                             <ListItemText
//                                 primary={
//                                     <Link
//                                         to="/"
//                                         style={{textDecoration: "none", color: "inherit"}}
//                                     >
//                                         Login / Sign Up
//                                     </Link>
//                                 }
//                             />
//                         </ListItem>
//                         <Divider/>
//                         <ListItem>
//                             <Button
//                                 variant="outlined"
//                                 startIcon={<MenuIcon/>}
//                                 sx={{justifyContent: "flex-start", textTransform: "none"}}
//                                 onClick={handleOpenMenu}
//                                 endIcon={isMenuOpen ? <ArrowDropUp/> : <ArrowDropDown/>}
//                             >
//                                 Categories
//                             </Button>
//                             <Menu
//                                 anchorEl={menuAnchorEl}
//                                 open={isMenuOpen}
//                                 onClose={handleCloseMenu}
//                                 PaperProps={{
//                                     sx: {
//                                         width: "250px",
//                                         padding: "8px",
//                                     },
//                                 }}
//                             >
//                                 {CATEGORY_DROPDOWN.map((category) => (
//                                     <MenuItem key={category.id} onClick={handleCloseMenu}>
//                                         {category.icon && (
//                                             <img
//                                                 src={category.icon}
//                                                 alt={category.title}
//                                                 style={{marginRight: 8, width: 20, height: 20}}
//                                             />
//                                         )}
//                                         {category.title}
//                                     </MenuItem>
//                                 ))}
//                             </Menu>
//                         </ListItem>
//                         <Divider/>
//                         <ListItem>
//                             <ListItemText
//                                 primary={
//                                     <Link
//                                         to="/"
//                                         style={{textDecoration: "none", color: "inherit"}}
//                                     >
//                                         HOME
//                                     </Link>
//                                 }
//                             />
//                         </ListItem>
//                         <ListItem>
//                             <ListItemText
//                                 primary={
//                                     <Link
//                                         to="/"
//                                         style={{textDecoration: "none", color: "inherit"}}
//                                     >
//                                         ALL VENDORS
//                                     </Link>
//                                 }
//                             />
//                         </ListItem>
//                         <ListItem>
//                             <ListItemText
//                                 primary={
//                                     <Link
//                                         to="/"
//                                         style={{textDecoration: "none", color: "inherit"}}
//                                     >
//                                         ABOUT US
//                                     </Link>
//                                 }
//                             />
//                         </ListItem>
//                         <ListItem>
//                             <ListItemText
//                                 primary={
//                                     <Link
//                                         to="/"
//                                         style={{textDecoration: "none", color: "inherit"}}
//                                     >
//                                         CONTACT US
//                                     </Link>
//                                 }
//                             />
//                         </ListItem>
//                         <Divider/>
//                         <ListItem>
//                             <ListItemText
//                                 primary={
//                                     <Link
//                                         to="/"
//                                         style={{textDecoration: "none", color: "inherit"}}
//                                     >
//                                         VENDOR ZONE
//                                     </Link>
//                                 }
//                             />
//                         </ListItem>
//                     </List>
//                 </Box>
//             </Drawer>
//         </Box>
//     );
// };

// export default Header;
