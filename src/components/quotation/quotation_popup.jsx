// import { Box, Grid, Typography, Button, IconButton, Tooltip } from "@mui/material";
// import ProductCard from "./CartProducts.jsx";
// import CartImage from "../../assets/cart/shopping-cart.png";
// import quotationIcon from "../../assets/quotation_icon.png";
// import { useNavigate } from "@/lib/router";
// import ProductsService from "../../service/product/ProductsService.js";
// import { useEffect, useState } from "react";
// import ProductImage from "../../assets/img/Product.png";
// import { useSelector } from "react-redux";
// import emptyCart from "../../assets/emptyCart.png";
// import calculateDiscountedPrice from "../../utils/discount.js";
// import LoadingSpinner from "../loading-animation/LoadingSpinner.jsx";
// import QuotationService from "../../service/quotation/QuotationService.js";
// import { useCart } from "../../utils/CartProvider.jsx";
// import Swal from "sweetalert2";
// import { ThemeContext, useTheme } from "@emotion/react";
// import { useThemeConfig } from "../../context/themeHooks.js";

// function QuatationPopUp({ onClose }) {
//   const navigate = useNavigate();
//   const [cartProducts, setCartProducts] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState(null);
//   const { user: userAllDetails } = useSelector((state) => state.user);
//   const currency = process.env.NEXT_PUBLIC_CURRENCY || "$";
//   const theme = useTheme();
//   const { themeConfig } = useThemeConfig();

//   const { setQuotationBadgeCount } = useCart();

//   // const handleViewCart = () => {
//   //   navigate("/view-quotation-cart");
//   //   onClose();
//   // };
//   // const showConfirmation = async (
//   //   title = "Are you sure?",
//   //   text = "You will redirect to B2B site to continue!"
//   // ) => {
//   //   const result = await Swal.fire({
//   //     title: title,
//   //     text: text,
//   //     icon: "question",
//   //     showCancelButton: true,
//   //     confirmButtonColor: theme.palette.success.main,
//   //     cancelButtonColor: theme.palette.error.main,
//   //     confirmButtonText: "Yes, confirm!",
//   //     cancelButtonText: "Cancel",
//   //     reverseButtons: true,
//   //     allowOutsideClick: false,
//   //     allowEscapeKey: true,
//   //   });

//   //   return result.isConfirmed;
//   // };


//   const handleViewCart = async () => {
//     onClose();
//     if (sessionStorage.getItem("vendorDetails")) {
//       //   const confirmed = await showConfirmation(
//       //     "Redirect to B2B quotations?",
//       //     "You will be redirected to the B2B site to continue!"
//       //   );

//       //   if (confirmed) {
//       sessionStorage.removeItem("vendorDetails");
//       window.name = "";
//       //storedVendorDetails = null;
//       //navigate("/view-quotation-cart");
//       window.location.href = "/view-quotation-cart";
//       // } else {
//       //   console.log(" cancelled");
//       // }
//     } else {
//       navigate("/view-quotation-cart");
//       onClose();
//     }
//   };

//   const fetchCartDetails = async () => {
//     try {
//       setLoading(true);
//       setError(null);

//       console.log("Fetching cart details for user:", userAllDetails?.id);

//       const response = await QuotationService.getCartList({
//         user_id: userAllDetails?.id,
//       });

//       const cartData = response.data[0]?.items;
//       if (!cartData) {
//         throw new Error("Invalid response format from API");
//       }

//       setCartProducts(cartData);
//       setQuotationBadgeCount(cartData.length);
//     } catch (err) {
//       console.error("Error fetching cart details:", err.message);
//       setError(err.message);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleRemoveProduct = async (productId) => {
//     try {
//       await QuotationService.removeProductFromCart({
//         user_id: userAllDetails?.id,
//         product_id: productId,
//       });
//       // Update the state by filtering out the removed product
//       setCartProducts((prev) =>
//         prev.filter((product) => product.id !== productId)
//       );
//       fetchCartDetails();
//     } catch (error) {
//       console.error("Error removing product from cart:", error.message);
//     }
//   };

//   useEffect(() => {
//     if (userAllDetails?.id) {
//       fetchCartDetails();
//     }
//   }, [userAllDetails?.id]);

//   const subtotal = cartProducts.reduce((total, cartItem) => {
//     const product = cartItem?.product;
//     const variation = cartItem?.productAttributeCombination;

//     if (product) {
//       const price = variation?.price ?? product.unit_price ?? 0;
//       const finalPrice = calculateDiscountedPrice(
//         price,
//         product.discount_type,
//         product.discount
//       );
//       // Multiply the final price by the quantity and add to the subtotal
//       return total + finalPrice * (cartItem?.quantity || 1);
//     }
//     return total;
//   }, 0);

//   const handleQuantityChange = (productId, newQuantity) => {
//     setCartProducts((prev) =>
//       prev.map((cartItem) =>
//         cartItem.id === productId
//           ? { ...cartItem, quantity: newQuantity }
//           : cartItem
//       )
//     );
//   };

//   return (
//     <Box
//       sx={{
//         borderRadius: "25px",
//         padding: 2,
//         height: "100%",
//         width: { xs: "20rem", sm: "25rem" },
//       }}
//     >

//       <Box
//         sx={{
//           display: "flex",
//           justifyContent: "space-between",
//           flexDirection: "row",
//           alignItems: "center",
//         }}
//       >
//         <Typography
//           sx={{
//             color: themeConfig.colors.text.primary,
//             lineHeight: "27px",
//             fontSize: "18px",
//             fontWeight: "600",
//           }}
//         >
//           Quotation Cart
//         </Typography>
//         <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
//           <Tooltip title="How to request a Quotation?" placement="bottom">
//             <IconButton
//               size="small"
//               onClick={() => window.open('https://youtube.com', '_blank')}
//               sx={{
//                 color: themeConfig.colors.error.main,
//                 width: 20,
//                 height: 20 
//               }}
//             >
//               <Typography sx={{ fontSize: '25px', fontWeight: 'bold' }}>?</Typography>
//             </IconButton>
//           </Tooltip>
//           <img
//             src={quotationIcon}
//             alt="Shopping Cart"
//             height="28px"
//             width="28px"
//           />
//         </Box>
//       </Box>



//       <Box
//         sx={{
//           display: "flex",
//           gap: 2,
//           flexDirection: "column",
//           height: "40vh",
//           overflow: "hidden",
//           mt: 2,
//         }}
//       >
//         <Box
//           sx={{
//             display: "flex",
//             gap: 2,
//             flexDirection: "column",
//             overflow: "auto",
//             flex: 1,
//           }}
//         >
//           <Grid container spacing={2}>
//             {loading ? (
//               <Box
//                 sx={{
//                   display: "flex",
//                   justifyContent: "center",
//                   alignItems: "center",
//                   width: "100%",
//                   mt: 20,
//                   gap: 2,
//                 }}
//               >
//                 <LoadingSpinner />

//                 <Typography variant="p" color="primary">
//                   Loading...
//                 </Typography>
//               </Box>
//             ) : error ? (
//               <Box
//                 sx={{
//                   display: "flex",
//                   justifyContent: "center",
//                   mt: 5,
//                   width: { xs: "100%", sm: "25rem" },
//                   flexDirection: "column",
//                   alignItems: "center",
//                   height: "100%",
//                 }}
//               >
//                 <img src={emptyCart} width="70px" />
//                 <Typography variant="body2" color="textSecondary">
//                   Your quotation cart is empty
//                 </Typography>
//               </Box>
//             ) : cartProducts.length > 0 ? (
//               cartProducts.map((cartItem) => {
//                 const product = cartItem?.product;
//                 const variation = cartItem?.productAttributeCombination;

//                 const variationId = cartItem?.productAttributeCombination?.id;
//                 const variationName =
//                   cartItem?.productAttributeCombination?.variation || null;

//                 if (!product) {
//                   return null;
//                 }

//                 return (
//                   <Grid item xs={12} key={cartItem.id}>
//                     <ProductCard
//                       productImg={
//                         variation?.image
//                           ? `${process.env.NEXT_PUBLIC_BASE_URL}/media/${variation.image
//                           }?type=brand`
//                           : product.thumbnail
//                             ? `${process.env.NEXT_PUBLIC_BASE_URL}/media/${product.thumbnail
//                             }?type=brand`
//                             : ProductImage
//                       }
//                       productTitle={product.name || "No Title"}
//                       strikePrice={16}
//                       discount={product.discount || 0}
//                       discount_type={product.discount_type}
//                       price={(function () {
//                         const parsedPrice = parseFloat(
//                           variation?.price !== undefined &&
//                             variation?.price !== null
//                             ? variation.price
//                             : product.unit_price
//                         );
//                         const parsedDiscount = parseFloat(product.discount);

//                         if (isNaN(parsedPrice) || parsedPrice <= 0) return ""; // Invalid or zero price
//                         if (isNaN(parsedDiscount) || parsedDiscount <= 0)
//                           return parsedPrice; // No valid discount

//                         let discountedPrice = parsedPrice;

//                         if (product.discount_type === "PERCENT") {
//                           if (parsedDiscount > 100) return parsedPrice; // Invalid percentage
//                           discountedPrice =
//                             parsedPrice - (parsedPrice * parsedDiscount) / 100;
//                         } else if (product.discount_type === "FLAT") {
//                           discountedPrice = parsedPrice - parsedDiscount;
//                         }

//                         return Math.max(0, discountedPrice); // Ensure price doesn't go below 0
//                       })()}
//                       slug={product.slug}

//                       id={product.id}
//                       userId={userAllDetails?.id}
//                       initialQuantity={cartItem?.quantity}
//                       onDelete={handleRemoveProduct}
//                       onQuantityChange={(newQuantity) =>
//                         handleQuantityChange(product.id, newQuantity)
//                       }
//                       variationId={variationId}
//                       variationNAme={variationName}
//                       cartDetails={fetchCartDetails}
//                       isDeleted={product.is_deleted}
//                     />

//                   </Grid>
//                 );
//               })
//             ) : (
//               <Box
//                 sx={{
//                   display: "flex",
//                   justifyContent: "center",
//                   mt: 5,
//                   width: { xs: "100%", sm: "25rem" },
//                   flexDirection: "column",
//                   alignItems: "center",
//                   height: "100%",
//                 }}
//               >
//                 <img src={emptyCart} width="70px" />
//                 <Typography variant="body2" color="textSecondary">
//                   Your quotation cart is empty
//                 </Typography>
//               </Box>
//             )}
//           </Grid>
//         </Box>
//       </Box>

//       <Box
//         sx={{
//           display: "flex",
//           justifyContent: "center",
//           flexDirection: "column",
//           gap: 2,
//           mt: 3,
//         }}
//       >
//         <Button
//           variant="outlined"
//           fullWidth
//           color="primary"
//           onClick={handleViewCart}
//         >
//           VIEW QUOTATION
//         </Button>
//       </Box>
//     </Box>
//   );
// }

// export default QuatationPopUp;
