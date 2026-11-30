// import { useState, useEffect,useRef } from "react";
// import {Avatar, Box, Button, Grid, IconButton, InputAdornment, TextField, Typography} from "@mui/material";
// import { CSSTransition, SwitchTransition } from "react-transition-group";
// import "./TestHeader.css"; // Add custom CSS for animations
// import Logo from "../../../assets/test-logo.png"
// import {ArrowDropDown, ArrowDropUp, Search as SearchIcon} from "@mui/icons-material";
// import SLFlag from "../../../assets/flag_sri_lanka.png";
// import quotationIcon from "../../../assets/quotation_icon.png";
// import {useTheme} from "@mui/material/styles";
// import {useThemeConfig} from "../../../context/themeHooks.js";
// import cartIcon from "../../../assets/cart_icon.png";
// import profileIcon from "../../../assets/avatar.avif";

// function TestHeader() {
//     const theme=useTheme();
//     const {themeConfig} = useThemeConfig();
//     const messages = [
//         "Welcome to Comfy Monkey 🥰",
//         "Free Delivery Available 🛻",
//         "24/7 Customer Support 📞",
//     ]; // Add more messages here
//     const nodeRef = useRef(null);
//     const [currentMessageIndex, setCurrentMessageIndex] = useState(0);

//     useEffect(() => {
//         const interval = setInterval(() => {
//             setCurrentMessageIndex((prevIndex) => (prevIndex + 1) % messages.length);
//         }, 5000); // Change message every 8 seconds

//         return () => clearInterval(interval); // Cleanup interval on component unmount
//     }, [messages.length]);

//     return (
//         <>
//         {/*Notification Header */}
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
//             <Grid container sx={{ borderBottom: `1px solid ${themeConfig.colors.border}` }}>
//                 <Grid item >
//                 <img src={Logo} width={"90px"}/>
//             </Grid>
//             <Grid item md={4.5} sx={{display:'flex',justifyContent:'center',alignItems:'center',gap:3}}>
//                 <Box  sx={{p:1,backgroundColor:themeConfig.colors.background.neutral,borderRadius:'15px'}}>
//                     <Typography variant="subtitle1" fontWeight={500} sx={{cursor:'pointer'}}>Categories</Typography>

//                 </Box>
//                 <Typography variant="subtitle1" sx={{cursor:'pointer'}}>Home</Typography>
//                 <Typography variant="subtitle1" sx={{cursor:'pointer'}}>ALL VENDORS</Typography>
//                 <Typography variant="subtitle1" sx={{cursor:'pointer'}}>ABOUT US</Typography>
//                 <Typography variant="subtitle1" sx={{cursor:'pointer'}}>CONTACT US</Typography>


//             </Grid>
//                 <Grid item xs={12} md={2.5} sx={{display:'flex',justifyContent:'center',alignItems:'center'}}>
//                     <TextField
//                         placeholder="Search What You Need"
//                         fullWidth
//                         sx={{
//                             // width: "80%",
//                             "& .MuiOutlinedInput-root": {
//                                 borderRadius: "30px",
//                                 height: "40px",
//                                 // backgroundColor: theme.palette.grey[300],
//                             },
//                         }}
//                         InputProps={{
//                             endAdornment: (
//                                 <InputAdornment position="start">
//                                     <SearchIcon />
//                                 </InputAdornment>
//                             ),
//                         }}
//                     />
//                 </Grid>
//                 <Grid item md={1}  sx={{display:'flex',justifyContent:'center',alignItems:'center'}}>
//                 <Button
//                     sx={{
//                         color: "black",
//                         gap:1

//                     }}
//                     // onClick={handleCountryClick}
//                 >
//                     <Avatar src={SLFlag} sx={{width:'30px',height:'30px'}}/>

//                     SIN
//                     <ArrowDropDown />
//                 </Button>
//                 </Grid>
//                 <Grid item md={1} sx={{display:'flex',justifyContent:'center',alignItems:'center',gap:1}}>
//                     <IconButton sx={{ backgroundColor: theme.palette.grey[300] }}>
//                         <img
//                             src={quotationIcon}
//                             alt="Quotation"
//                             width={20}
//                             height={18}
//                         />
//                     </IconButton>
//                     <IconButton sx={{backgroundColor: theme.palette.grey[300]}}>
//                         <img src={cartIcon} alt="Cart" width={20} height={18}/>

//                     </IconButton>
//                 </Grid>
//                 <Grid item md={1.5}  sx={{display:'flex',justifyContent:'center',alignItems:'center'}}>
//                     <Button
//                         variant="text"
//                         sx={{textAlign: "end"}}
//                         endIcon={open ? <ArrowDropUp/> : <ArrowDropDown/>}
//                         // onClick={handleVendorClick}
//                     >
//                         <Typography variant="subtitle1">

//                         VENDOR ZONE
//                         </Typography>
//                     </Button>
//                 </Grid>
//                 <Grid item sx={{display:'flex',justifyContent:'center',alignItems:'center'}}>
//                     <Avatar src={profileIcon} sx={{width:'35px',height:'35px'}}/>

//                 </Grid>
//             </Grid>

//         </>
//     );
// }

// export default TestHeader;
