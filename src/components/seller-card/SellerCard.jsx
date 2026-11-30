// // import React from 'react';
// // import { Star } from 'lucide-react';
// //
// // // eslint-disable-next-line react/prop-types
// // const SellerCard = ({ shopBannerImg, sellerProfImg, shopName, rating, productsCount }) => {
// //   return (
// //     <div className="seller-card">
// //       <div className="banner-container">
// //         <img
// //           src={shopBannerImg}
// //           alt="shop banner"
// //           className="banner-image"
// //         />
// //       </div>
// //
// //       <div className="content-container">
// //         <div className="profile-image-container">
// //           <img
// //             src={sellerProfImg}
// //             alt="seller profile"
// //             className="profile-image"
// //           />
// //         </div>
// //
// //         <div className="shop-info">
// //           <div className="shop-details">
// //             <span className="shop-name">{shopName}</span>
// //             <div className="rating-container">
// //               <span className="rating-text">{rating}</span>
// //               <Star className="star-icon" />
// //               <span className="rating-label">Rating</span>
// //             </div>
// //           </div>
// //         </div>
// //
// //         <div className="stats-container">
// //           <div className="stat-box">
// //             <span className="stat-value">{rating}</span>
// //             <span className="stat-label">Reviews</span>
// //           </div>
// //
// //           <div className="stat-box">
// //             <span className="stat-value">{productsCount}</span>
// //             <span className="stat-label">Products</span>
// //           </div>
// //         </div>
// //       </div>
// //
// //       <style jsx>{`
// //         .seller-card {
// //           position: relative;
// //           width: auto;
// //           minheight: 350px;
// //           background-color: #F3F3F3;
// //           border: 1px solid #F3F3F3;
// //           border-radius: 20px;
// //           cursor: pointer;
// //           overflow: visible;
// //           margin-left: 8px;
// //         }
// //
// //         .banner-container {
// //           height: 104px;
// //           width: 100%;
// //         }
// //
// //         .banner-image {
// //           width: 100%;
// //           height: 100%;
// //           border-top-left-radius: 20px;
// //           border-top-right-radius: 20px;
// //           object-fit: cover;
// //         }
// //
// //         .content-container {
// //           display: flex;
// //           flex-direction: column;
// //         }
// //
// //         .profile-image-container {
// //           position: absolute;
// //           top: 65px;
// //           left: 12px;
// //         }
// //
// //         .profile-image {
// //           width: 80px;
// //           height: 80px;
// //           border-radius: 50%;
// //           border: 3px solid #FFFFFF;
// //         }
// //
// //         .shop-info {
// //           margin-top: 4px;
// //           display: flex;
// //           justify-content: center;
// //         }
// //
// //         .shop-details {
// //           display: flex;
// //           flex-direction: column;
// //           width: 78px;
// //         }
// //
// //         .shop-name {
// //           font-weight: 600;
// //           margin-bottom: -5px;
// //         }
// //
// //         .rating-container {
// //           display: flex;
// //           gap: 2px;
// //         }
// //
// //         .rating-text {
// //           color: #757575;
// //           font-size: 12px;
// //           font-weight: 500;
// //         }
// //
// //         .star-icon {
// //           width: 12px;
// //           height: 12px;
// //           color: #757575;
// //           margin-top: 3px;
// //         }
// //
// //         .rating-label {
// //           color: #757575;
// //           font-size: 12px;
// //           font-weight: 500;
// //         }
// //
// //         .stats-container {
// //           padding: 17px;
// //           display: flex;
// //           flex-direction: row;
// //           justify-content: space-between;
// //         }
// //
// //         .stat-box {
// //           width: 125px;
// //           height: 35px;
// //           background-color: #FFFFFF;
// //           border-radius: 5px;
// //           display: flex;
// //           align-items: center;
// //           padding: 8px;
// //           gap: 16px;
// //         }
// //
// //         .stat-value {
// //           font-size: 16px;
// //           color: #1976d2;
// //         }
// //
// //         .stat-label {
// //           font-size: 16px;
// //           color: #000000;
// //         }
// //       `}</style>
// //     </div>
// //   );
// // };
// //
// // export default SellerCard;

// import React from "react";
// import { Box, Typography } from "@mui/material";
// import { Star, StarBorder, Verified } from '@mui/icons-material';
// import { useTheme } from "@emotion/react";
// import {useThemeConfig} from "../../context/themeHooks.js";

// // eslint-disable-next-line react/prop-types
// const SellerCard = ({ shopBannerImg, sellerProfImg, shopName, rating, productsCount, verified }) => {

//   // Format rating to 1 decimal point, handle undefined/null cases
//   const numericRating = rating === undefined || rating === null ? 0 : Number(rating);
//   const formattedRating = Number.isNaN(numericRating) ? "0.0" : numericRating.toFixed(1);
//   const theme = useTheme();
//   const {themeConfig} = useThemeConfig();
//   // Get integer rating for stars
//   const intRating = Math.floor(numericRating);

//   // Create array of 5 stars
//   const stars = Array(5).fill(0).map((_, index) => {
//     if (numericRating === 0) {
//       // If no rating, show empty star
//       return <StarBorder
//         key={index}
//         style={{
//           width: 15,
//           height: 15,
//           color: themeConfig.colors.text.secondary
//         }}
//       />;
//     } else {
//       // If has rating, show filled star in gray for rated stars
//       return index < intRating ? (
//         <Star
//           key={index}
//           style={{
//             width: 15,
//             height: 15,
//             color: themeConfig.colors.text.secondary
//           }}
//         />
//       ) : (
//         <StarBorder
//           key={index}
//           style={{
//             width: 15,
//             height: 15,
//             color: themeConfig.colors.text.secondary
//           }}
//         />
//       );
//     }
//   });

//   return (
//     <Box
//       sx={{
//         position: "relative",
//         width: "auto",
//         minHeight: "100%",
//         backgroundColor: themeConfig.colors.background.neutral,
//         border: `1px solid ${themeConfig.colors.background.neutral}`,
//         borderRadius: "20px",
//         cursor: "pointer",
//         overflow: "visible",
//         marginLeft: "8px",
//       }}
//     >
//       {/* Banner Container */}
//       <Box
//         sx={{
//           height: "104px",
//           width: "100%",
//         }}
//       >
//         <img
//           src={shopBannerImg}
//           alt="shop banner"
//           style={{
//             width: "100%",
//             height: "100%",
//             aspectRatio: "16/9",
//             borderTopLeftRadius: "20px",
//             borderTopRightRadius: "20px",
//             objectFit: "cover",
//           }}
//         />
//       </Box>

//       {/* Content Container */}
//       <Box sx={{ display: "flex", flexDirection: "column" }}>
//         {/* Profile Image */}
//         <Box
//           sx={{
//             position: "absolute",
//             top: "65px",
//             left: "12px",
//           }}
//         >
//           <img
//             src={sellerProfImg}
//             alt="seller profile"
//             style={{
//               width: "70px",
//               height: "70px",
//               aspectRatio: "1/1",
//               borderRadius: "50%",
//               border: `3px solid ${themeConfig.colors.background.paper}`,
//             }}
//           />
//         </Box>

//         {/* Shop Info */}
//         <Box sx={{ marginTop: "4px", display: "flex", justifyContent: "center" }}>
//           <Box sx={{ display: "flex", flexDirection: "column", width: "100%", justifyContent: 'end', alignItems: 'end', px: 2 }}>
//             <Typography
//               sx={{
//                 fontWeight: 600,
//                 marginBottom: "-5px",
//                 color: "inherit"
//               }}
//             >
//               {shopName}
//             </Typography>
//             {/* <Box
//               sx={{
//                 display: "flex",
//                 gap: 1,
//                 mt:0.5
//               }}
//             >
//               <Box style={{ display: 'flex', alignItems: 'center', gap: 2}}>
//                 {stars}
//                 <Typography
//                   sx={{
//                     fontSize: "14px",
//                     color: "#757575",
//                   }}
//                 >
//                   {formattedRating}
//                 </Typography>
//               </Box>
//             </Box> */}
//           </Box>
//         </Box>

//         {/* Stats Container */}
//         <Box
//           sx={{
//             padding: "17px",
//             display: "flex",
//             flexDirection: "row",
//             justifyContent: "space-between",
//           }}
//         >
//           {/* <Box
//             sx={{
//               width: 120,
//               height: 30,
//               backgroundColor: "#FFFFFF",
//               borderRadius: 1,
//               display: "flex",
//               alignItems: "center",
//               padding: 2,
//               gap: 1,
//             }}
//           >
//             <Typography
//               sx={{
//                 fontSize: "16px",
//                 color: "#1976d2",
//               }}
//             >
//               {formattedRating}
//             </Typography>
//             <Typography
//               sx={{
//                 fontSize: "16px",
//                 color: "#000000",
//               }}
//             >
//               Rating
//             </Typography>
//           </Box> */}
//           {verified && (
//             <Box
//               sx={{
//                 backgroundColor: theme.palette.primary.main,
//                 color: themeConfig.colors.background.paper,
//                 px: 1,
//                 borderRadius: "5px",
//                 fontSize: "12px",
//                 fontWeight: 500,
//                 display: "flex", // Align text and icon
//                 alignItems: "center",
//                 gap: "4px", // Small gap between text and icon
//               }}
//             >
//               Verified <Verified sx={{ fontSize: 16 }} />
//             </Box>
//           )}


//           <Box
//             sx={{
//               width: 120,
//               height: 5,
//               backgroundColor: themeConfig.colors.background.paper,
//               borderRadius: 1,
//               display: "flex",
//               alignItems: "center",
//               padding: 2,
//               gap: 1,
//             }}
//           >
//             <Typography
//               sx={{
//                 fontSize: "16px",
//                 color: themeConfig.colors.primary.main,
//               }}
//             >
//               {productsCount}
//             </Typography>
//             <Typography
//               sx={{
//                 fontSize: "16px",
//                 color: themeConfig.colors.text.primary,
