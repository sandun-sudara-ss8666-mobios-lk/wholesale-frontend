// import { useEffect, useState } from "react";
// import {
//   Box,
//   Card,
//   Grid,
//   IconButton,
//   Snackbar,
//   Typography,
// } from "@mui/material";
// import { Trash } from "lucide-react";
// import { useThemeConfig } from "../../context/themeHooks.js";
// //import ProductsService from "../../service/product/ProductsService.js";
// import QuotationService from "../../service/quotation/QuotationService.js";
// import { useSelector } from "react-redux";
// import { useCart } from "../../utils/CartProvider.jsx";

// const currency = process.env.NEXT_PUBLIC_CURRENCY || "$";

// function CartProducts({
//   productImg,
//   productTitle,
//   price,
//   onDelete,
//   initialQuantity = 1,
//   id,
//   variationId,
//   cartDetails,
//   isDeleted,
// }) {
//   const [quantity, setQuantity] = useState(initialQuantity);
//   const [totalPrice, setTotalPrice] = useState(price * initialQuantity);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState(null);
//   const [success, setSuccess] = useState(false);
//   const [isHovered, setIsHovered] = useState(false);
//   const { user: userAllDetails } = useSelector((state) => state.user);
//   const { themeConfig } = useThemeConfig();
//   const { setBadgeCount, fetchCartDetails } = useCart();

//   const handleMouseEnter = () => setIsHovered(true);
//   const handleMouseLeave = () => setIsHovered(false);

//   const imageStyle = {
//     transition: "transform 0.3s ease-in-out",
//     transform: isHovered ? "scale(1.1)" : "scale(1)",
//   };

//   const updateCartQuantity = async (newQuantity) => {
//     if (isDeleted) return;
//     try {
//       setLoading(true);
//       setError(null);

//       await QuotationService.updateCart({
//         user_id: userAllDetails?.id,
//         product_id: id,
//         variation_id: variationId,
//         qty: newQuantity,
//       });
//       cartDetails();

//       setSuccess(true); // Show success notification
//     } catch (err) {
//       console.error("Error updating cart quantity:", err.message);
//       setError("Failed to update cart quantity. Please try again.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleIncrement = () => {
//     const newQuantity = quantity + 1;
//     updateQuantity(newQuantity);
//   };

//   const handleDecrement = () => {
//     if (quantity > 1) {
//       const newQuantity = quantity - 1;
//       updateQuantity(newQuantity);
//     }
//   };

//   const handleInputChange = (e) => {
//     const value = e.target.value;
//     const parsedValue = parseInt(value, 10);

//     if (value === '') {
//       setQuantity('');
//     } else if (!isNaN(parsedValue) && parsedValue > 0) {
//       setQuantity(parsedValue);
//     }
//   };

//   const handleInputBlur = () => {
//     if (quantity === '' || quantity <= 0) {
//       updateQuantity(1);
//     } else {
//       updateQuantity(quantity);
//     }
//   };

//   const updateQuantity = async (newQuantity) => {
//     setQuantity(newQuantity);
//     await updateCartQuantity(newQuantity);
//   };


//   // Update total price whenever quantity changes
//   useEffect(() => {
//     setTotalPrice(price * quantity);
//   }, [price, quantity]);

//   // const handleDeleteClick = () => {
//   //     if (onDelete && id) {
//   //         onDelete(id);
//   //         fetchCartDetails(user.id);
//   //
//   //     }
//   const handleDeleteClick = () => {
//     if (onDelete && id) {
//       // setQuantity((prevQuantity) => Math.max(0, prevQuantity - 1)); // Decrement count
//       onDelete(id); // Trigger delete callback
//       fetchCartDetails(userAllDetails.id); // Refresh cart details
//     }
//   };
//   const truncatedTitel =
//     productTitle.length > 18
//       ? productTitle.substring(0, 18) + "...."
//       : productTitle;

//   return (
//     <Box sx={{ display: "flex", alignItems: "start" }}>
//       {/*<Checkbox/>*/}
//       <Card
//         sx={{
//           display: "flex",
//           gap: 2,
//           alignItems: "center",
//           backgroundColor: themeConfig.colors.background.paper,
//           boxShadow: "none",
//           width: "100%",
//           bgcolor: themeConfig.colors.background.neutral,
//           p: 1,
//         }}
//       >
//         {/* Product Image */}
//         <Box
//           sx={{
//             flexShrink: 0,
//             width: "70px",
//             height: "80px",
//             overflow: "hidden",
//             borderRadius: "8px",
//             display: "flex",
//             alignItems: "center",
//             justifyContent: "center",
//             backgroundColor: themeConfig.colors.background.neutral,
//             objectFit: "cover",
//           }}
//         >
//           <img
//             src={productImg}
//             alt="Product"
//             style={{ filter: isDeleted ? "grayscale(100%)" : "none" }}
//             onMouseEnter={handleMouseEnter}
//             onMouseLeave={handleMouseLeave}
//             width="100%"
//             height="100%"
//           />
//         </Box>
//         <Grid container>
//           <Grid item xs={12}>
//             <Box>
//               <Typography
//                 sx={{
//                   color: isDeleted ? themeConfig.colors.text.disabled : themeConfig.colors.text.primary, lineHeight: "17px",
//                   fontSize: "14px",
//                   fontWeight: "500",
//                 }}
//               >
//                 {truncatedTitel}
//               </Typography>

//               {/*<Chip*/}
//               {/*    label={variationName}*/}
//               {/*    size="small"/>*/}
//             </Box>
//           </Grid>

//           <Grid item xs={12}>
//             {/* Product Info */}

//             <Typography
//               sx={{
//                 marginTop: "12px",
//                 lineHeight: "17px",
//                 fontWeight: "500",
//                 color: isDeleted ? themeConfig.colors.text.disabled : themeConfig.colors.primary.dark,
//                 fontSize: "15px",
//               }}
//             >
//               {currency} {"."}
//               {new Intl.NumberFormat("en-US", {
//                 style: "decimal",
//                 maximumFractionDigits: 2,
//                 minimumFractionDigits: 2,
//               }).format(totalPrice)}
//               {/*{formatPrice(totalPrice)}*/}
//             </Typography>
//           </Grid>
//           <Grid item xs={12}>
//             {/* Quantity Selector and Remove Button */}
//             <Box
//               sx={{
//                 display: "flex",
//                 flexDirection: "row",
//                 alignItems: "center",
//                 gap: 1,
//               }}
//             >
//               {/* Quantity Selector */}
//               <Box
//                 sx={{
//                   backgroundColor: themeConfig.colors.background.neutral,
//                   color: themeConfig.colors.text.secondary,
//                   border: `solid 1.3px ${themeConfig.colors.border}`,
//                   display: "flex",
//                   alignItems: "center",
//                   justifyContent: "space-between",
//                   borderRadius: "4px",
//                   padding: "4px",
//                   gap: "4px",
//                 }}
//               >
//                 <Typography
//                   sx={{
//                      cursor: !isDeleted ? "pointer" : "auto",
//                     userSelect: "none",
//                     fontSize: "16px",
//                     padding: "0 8px",
//                   }}
//                   onClick={isDeleted ? undefined : handleDecrement}
//                 >
//                   -
//                 </Typography>
//                 <input
//                   type="number"
//                   value={quantity}
//                   onChange={handleInputChange}
//                   onBlur={handleInputBlur}
//                   style={{
//                     width: "40px",
//                     textAlign: "center",
//                     border: "none",
//                     backgroundColor: "transparent",
//                     fontSize: "12px",
//                     outline: "none",
//                   }}
//                   disabled={isDeleted || loading} // Disable input while loading
//                 />
//                 <Typography
//                   sx={{
//                     cursor: !isDeleted ? "pointer" : "auto",
//                     userSelect: "none",
//                     fontSize: "16px",
//                     padding: "0 8px",
//                   }}
//                  onClick={isDeleted  ? undefined : handleIncrement} 
//                 >
//                   +
//                 </Typography>
//               </Box>

//               {/* Remove Button */}
//               <IconButton
//                 onClick={handleDeleteClick}
//                 sx={{
//                   color: themeConfig.colors.error.main,
//                   "&:hover": {
//                     backgroundColor: themeConfig.colors.error.lighter,
//                   },
//                 }}
//               >
//                 <Trash size={20} />
//               </IconButton>
//             </Box>
//           </Grid>
//         </Grid>

//         {/* Loading Indicator */}
//         {/*{loading && <CircularProgress size={24} sx={{ marginLeft: 2 }} />}*/}
//       </Card>
//       {/* Snackbar for Error Handling */}
//       {error && (
//         <Snackbar
//           open={Boolean(error)}
//           autoHideDuration={3000}
//           onClose={() => setError(null)}
//           message={error}
//         />
//       )}

//       {/* Snackbar for Success Notification */}
//       {success && (
//         <Snackbar
//           open={success}
//           autoHideDuration={3000}
//           onClose={() => setSuccess(false)}
//           message="Cart updated successfully"
//         />
//       )}
//     </Box>
//   );
// }

// export default CartProducts;
