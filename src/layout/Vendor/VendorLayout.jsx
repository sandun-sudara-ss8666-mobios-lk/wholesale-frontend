// import React, {useEffect, useState} from "react";
// import {Outlet, useLocation} from "@/lib/router";
// import FooterVendor from "../../components/footer/Footer.jsx";
// import Header2 from "../../components/header/Header2.jsx";
// import useScrollTrigger from "@mui/material/useScrollTrigger";
// import {Box} from "@mui/material";
// import Fab from "@mui/material/Fab";
// import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
// import Fade from "@mui/material/Fade";
// import FooterCustomer from "../../components/footer/Footer-customer.jsx";
// import Header from "../../components/header/CustomerHeader/Header.jsx";
// import {useThemeConfig} from "../../context/themeHooks.js";

// // eslint-disable-next-line react/prop-types
// function ScrollTop({ children }) {
//     const trigger = useScrollTrigger({
//         target: window,
//         disableHysteresis: true,
//         threshold: 100,
//     });

//     const handleClick = () => {
//         window.scrollTo({ top: 0, behavior: "smooth" });
//     };

//     return (
//         <Fade in={trigger}>
//             <Box
//                 onClick={() => handleClick()}
//                 role="presentation"
//                 sx={{ position: "fixed", bottom: 16, right: 16 }}
//             >
//                 {children}
//             </Box>
//         </Fade>
//     );
// }

// const VendorLayout = () => {
//     const [showHeaderShadow, setShowHeaderShadow] = useState(false);
//     const { pathname } = useLocation();
//     const {themeConfig} = useThemeConfig();

//     useEffect(() => {
//         window.scrollTo(0, 0);
//     }, [pathname]);

//     const trigger = useScrollTrigger({
//         disableHysteresis: true,
//         threshold: 0,
//     });

//     React.useEffect(() => {
//         setShowHeaderShadow(trigger);
//     }, [trigger]);

//     // Check if the current route belongs to vendor
//     const isVendorRoute = pathname.startsWith("/vendors") || pathname.startsWith("/qutation");

//     return (
//         <div style={{ backgroundColor: themeConfig.colors.background.default }}>
//             <div
//                 style={{
//                     position: "sticky",
//                     top: 0,
//                     zIndex: 10,
//                     backgroundColor: themeConfig.colors.background.paper,
//                     boxShadow: showHeaderShadow ? themeConfig.custom.shadow.z8 : "none",
//                 }}
//             >
//                 <Header showBoxShadow={showHeaderShadow} />
//             </div>

//             {/* Adjust the Box to start below the MainHeader */}
//             <Box
//                 sx={{
//                     minHeight: "60vh",
//                     px: { xs: 2, sm: 4, md: 6, lg: 8 }, // Responsive padding
//                     mt:2
//                 }}
//             >
//                 <Outlet />
//             </Box>

//             <Box mt={5}>
//                 {isVendorRoute ? <FooterVendor /> : <FooterCustomer />}
//             </Box>

//             <ScrollTop>
//                 <Fab size="medium" aria-label="scroll back to top">
//                     <KeyboardArrowUpIcon />
//                 </Fab>
//             </ScrollTop>
//         </div>
//     );
// };

// export default VendorLayout;