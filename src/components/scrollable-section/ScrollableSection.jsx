// // ScrollableSection.jsx
// import React, { useRef, useState, useEffect } from "react";
// import { Box, Grid } from "@mui/material";
// import ArrowForwardIosIcon from "@mui/icons-material/ArrowForwardIos";
// import ArrowBackIosNewIcon from "@mui/icons-material/ArrowBackIosNew";
// import { useThemeConfig } from "../../context/themeHooks.js";

// const ScrollableSection = ({ children, items }) => {
//   const { themeConfig } = useThemeConfig();

//   const buttonStyle = {
//     position: "absolute",
//     top: "50%",
//     transform: "translate(-50%, -50%)",
//     backgroundColor: themeConfig.colors.background.neutral,
//     border: "none",
//     borderRadius: "50%",
//     padding: "10px",
//     color: themeConfig.colors.text.secondary,
//     fontSize: "30px",
//     cursor: "pointer",
//     boxShadow: themeConfig.custom.shadow.z1,
//     transition: "all 0.3s ease",
//   };
//   const containerRef = useRef(null);
//   const [showLeftArrow, setShowLeftArrow] = useState(false);
//   const [showRightArrow, setShowRightArrow] = useState(true);

//   // Scroll to the next set of items
//   const scrollNext = () => {
//     const container = containerRef.current;
//     if (container) {
//       const scrollAmount = container.offsetWidth;
//       container.scrollLeft += scrollAmount;
//     }
//   };

//   // Scroll to the previous set of items
//   const scrollPrev = () => {
//     const container = containerRef.current;
//     if (container) {
//       const scrollAmount = container.offsetWidth;
//       container.scrollLeft -= scrollAmount;
//     }
//   };

//   // Update arrow visibility based on scroll position
//   const updateArrowVisibility = () => {
//     const container = containerRef.current;
//     if (container) {
//       const atStart = container.scrollLeft === 0;
//       const atEnd =
//         container.scrollLeft + container.offsetWidth >= container.scrollWidth;

//       setShowLeftArrow(!atStart);
//       setShowRightArrow(!atEnd);
//     }
//   };

//   useEffect(() => {
//     const container = containerRef.current;
//     if (container) {
//       container.addEventListener("scroll", updateArrowVisibility);
//       updateArrowVisibility();

//       return () => {
//         container.removeEventListener("scroll", updateArrowVisibility);
//       };
//     }
//   }, []);

//   return (
//     <Box sx={{ position: "relative",width:'100%' }}>
//       {/* Left Arrow */}
//       {showLeftArrow && (
//         <button style={{ ...buttonStyle, left: "-30px" }} onClick={scrollPrev}>
//           <ArrowBackIosNewIcon />
//         </button>
//       )}

//       {/* Scrollable Container */}
//       <Box
//         ref={containerRef}
//         sx={{
//           overflowX: "auto",
//           scrollBehavior: "smooth",
//           "&::-webkit-scrollbar": {
//             display: "none",
//           },
//           msOverflowStyle: "none",
//           scrollbarWidth: "none",
//           WebkitOverflowScrolling: "touch",
//         }}
//       >
//         <Grid
//           container
//           spacing={2}
//           sx={{
//             flexWrap: "nowrap",
//             width: "max-content",
//             paddingBottom: "10px",
//           }}
//         >
//           {items.map((item, index) => (
//             <Grid item  key={index}>
//               {children(item)} {/* Render the passed children component */}
//             </Grid>
//           ))}
//         </Grid>
//       </Box>

//       {/* Right Arrow */}
//       {showRightArrow && (
//         <button
//           style={{
//             ...buttonStyle,
//             right: "-30px",
//             transform: "translate(50%, -50%)",
//           }}
//           onClick={scrollNext}
//         >
//           <ArrowForwardIosIcon />
//         </button>
//       )}
//     </Box>
//   );
// };

// export default ScrollableSection;
