// import { Box, Card, Fab, Typography } from "@mui/material";
// import { Heart, ShoppingCart } from "lucide-react";
// import { useTheme } from "@mui/material/styles";
// import {useThemeConfig} from "../../context/themeHooks.js";
// import { useState } from "react";

// // eslint-disable-next-line react/prop-types
// function New_arrival({
//   discount,
//   productImg,
//   productTitle,
//   price,
//   strikePrice,
// }) {
//   const theme = useTheme();
//   const {themeConfig} = useThemeConfig();
//   const [isHovered, setIsHovered] = useState(false);
//   const handleMouseEnter = () => setIsHovered(true);
//   const handleMouseLeave = () => setIsHovered(false);
//   const imageStyle = {
//     transition: "transform 0.3s ease-in-out",
//     transform: isHovered
//       ? "scale(1.1) translateY(-10px)"
//       : "scale(1) translateY(0)",
//   };
//   return (
//     <>
//       <Card
//         width="100%"
//         sx={{
//           height: "379px",
//           position: "relative",
//           backgroundColor: themeConfig.colors.background.neutral,
//           borderRadius: "20px",
//           border: `1px solid ${themeConfig.colors.border}`,
//           cursor: "pointer",
//           boxShadow: "none",
//           overflow: "visible",
//           p: 1,
//         }}
//       >
//         <Box sx={{ display: "flex", justifyContent: "space-between" }}>
//           <Box
//             sx={{
//               backgroundColor: themeConfig.colors.error.main,
//               color: themeConfig.colors.background.paper,
//               p: 1,
//               borderRadius: "10px",
//               display: "flex",
//               justifyContent: "center",
//               alignItems: "center",
//             }}
//           >
//             <Typography variant="body1" fontWeight="bold">
//               {discount}
//             </Typography>
//           </Box>

//           <Fab
//             sx={{
//               boxShadow: "none",
//               width: "40px",
//               height: "40px",
//               backgroundColor: themeConfig.colors.background.paper,
//               "&:hover": { backgroundColor: themeConfig.colors.background.paper },
//             }}
//           >
//             <Heart size={20} style={{ color: themeConfig.colors.text.primary }} />
//           </Fab>
//         </Box>
//         <Box
//           sx={{
//             display: "flex",
//             justifyContent: "center",
//             alignItems: "center",
//             mt: 2,
//             flexDirection: "column",
//             height: "300px",
//           }}
//         >
//           <img
//             src={productImg}
//             alt="product Image"
//             style={imageStyle}
//             onMouseEnter={handleMouseEnter}
//             onMouseLeave={handleMouseLeave}
//             width={"150px"}
//           />
//           <Box
//             sx={{
//               display: "flex",
//               justifyContent: "end",
//               alignItems: "end",
//               width: "100%",
//               mt: "auto",
//             }}
//           >
//             <Fab
//               sx={{
//                 boxShadow: "none",
//                 width: "40px",
//                 height: "40px",
//                 backgroundColor: themeConfig.colors.background.paper,
//                 "&:hover": { backgroundColor: themeConfig.colors.background.paper },
//               }}
//             >
//               <ShoppingCart size={20} style={{ color: themeConfig.colors.text.primary }} />
//             </Fab>
//           </Box>
//           <Box
//             sx={{
//               display: "flex",
//               justifyContent: "start",
//               alignItems: "start",
//               width: "100%",
//               mt: "auto",
//             }}
//           >
//             <Typography
//               variant="body1"
//               fontWeight="500"
//               textAlign={"start"}
//               sx={{ mt: "auto" }}
//             >
//               {productTitle}
//             </Typography>
//           </Box>
//           <Box
//             sx={{
//               display: "flex",
//               justifyContent: "start",
//               alignItems: "start",
//               width: "100%",
//               gap: 2,
//               mt: "auto",
//             }}
//           >
//             <Typography
//               variant="body1"
//               fontWeight="500"
//               color={theme.palette.primary.main}
//             >
//               {price}
//             </Typography>

//             <Typography
//               variant="body1"
//               fontWeight="500"
//               color={themeConfig.colors.text.disabled}
//               sx={{ textDecoration: "line-through" }}
//             >
//               {strikePrice}
//             </Typography>
//           </Box>
//         </Box>
//       </Card>
//     </>
//   );
// }

// export default New_arrival;
