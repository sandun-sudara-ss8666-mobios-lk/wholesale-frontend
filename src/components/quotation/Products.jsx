// import React, { useState } from "react";
// import { Box, Card, Fab, Typography, IconButton, Select, MenuItem } from "@mui/material";
// import { DeleteIcon, ShoppingCart, Trash } from "lucide-react";
// import { useTheme } from "@emotion/react";
// import { Delete } from "@mui/icons-material";
// import { useThemeConfig } from "../../context/themeHooks.js";

// function Products({productImg,productTitle,price,}) {
//     const theme = useTheme();
//     const { themeConfig } = useThemeConfig();
//     const [isHovered, setIsHovered] = useState(false);
//     const [quantity, setQuantity] = useState(1);

//     const handleMouseEnter = () => setIsHovered(true);
//     const handleMouseLeave = () => setIsHovered(false);

//     const handleQuantityChange = (event) => {
//         setQuantity(event.target.value);
//     };

//     const imageStyle = {
//         transition: "transform 0.3s ease-in-out",
//         transform: isHovered ? "scale(1.1)" : "scale(1)",
//     };

//     return (
//         <Card
//             sx={{
//                 display: "flex",
//                 gap: 2,
//                 alignItems: "center",
//                 backgroundColor: themeConfig.colors.background.paper,
//                 boxShadow: "none",
//                 width: "100%",
                
                
//             }}
//         >
//             {/* Product Image */}
//             <Box
//                 sx={{
//                     flexShrink: 0,
//                     width: "100px",
//                     height: "100px",
//                     overflow: "hidden",
//                     //borderRadius: "8px",
//                     display: "flex",
//                     alignItems: "center",
//                     justifyContent: "center",
                    
//                 }}
//             >
//                 <img
//                     src={productImg}
//                     alt="Product"
//                     style={{
//                         width: "100%",
//                         height: "100%",
//                         objectFit: "cover", // Ensures the image covers the box while maintaining its aspect ratio
//                         borderRadius: "10px",
//                     }}
//                     onMouseEnter={handleMouseEnter}
//                     onMouseLeave={handleMouseLeave}
//                 />
//             </Box>

//             {/* Product Info */}
//             <Box sx={{ flexGrow: 1  }}>
//                 <Typography
//                     //variant="subtitle1"
//                     //fontWeight="600"
//                     sx={{ color: themeConfig.colors.text.primary, lineHeight: "17px", fontSize:"14px",fontWeight:"500" }}
//                 >
//                     {productTitle}
//                 </Typography>
                
//                 <Box sx={{ display: "flex", flexDirection: "row", alignItems: "center", gap: 2 }}>
                    
//                     <Typography
//                     //variant="h8"
//                     sx={{ marginTop: "12px",lineHeight: "17px", fontWeight: "500", color: theme.palette.primary.darker , fontSize:"14px" }}
//                      >
//                      {price}
//                     </Typography>
//                 </Box>
                
//             </Box>

//             {/* Quantity Selector and Remove Button */}
//             <Box sx={{ display: "flex", flexDirection: "row", alignItems: "center", gap: 1 }}>
//                 {/* Quantity Selector */}
                
//                 <Select
//                     value={quantity}
//                     onChange={handleQuantityChange}
//                     size="small"
//                     sx={{
//                         minWidth: "10px",
//                         fontSize: "10px",
//                         "& .MuiSelect-select": { padding: "4px 8px" },
//                     }}
//                 >
//                     {[...Array(10)].map((_, index) => (
//                         <MenuItem key={index + 1} value={index + 1}>
//                             {index + 1}
//                         </MenuItem>
//                     ))}
//                 </Select>

//                 {/* Remove Button */}
//                 <IconButton
//                     sx={{
//                         "&:hover": {
//                             backgroundColor: theme.palette.grey[300],
//                         },
//                     }}
//                 >
//                     <Delete size={20} />
//                 </IconButton>
//             </Box>
//         </Card>
//     );
// }

// export default Products
