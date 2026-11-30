// import { useRef } from "react";
// import SellerCard from "../seller-card/SellerCard";
// import { SELLER_CARD,LABEL_DETAILS } from "../../utils/constants.js";
// import { Grid } from "@mui/material";
// import ProductDescription from "../product-description/ProductDescription.jsx";
// import BottomLabel from "../about-label/BottomLabel.jsx";

// export default function Test() {
//   const containerRef = useRef(null);
//   const { scrollYProgress } = useScroll({ target: containerRef });

//   const x = useTransform(scrollYProgress, [0, 1], ["0%", "-55%"]);
//   return (
//     <>
//       <section style={{ position: "relative" }}>
//         <Box
//           sx={{
//             display: "flex",
//             justifyContent: "space-between",
//             alignItems: "center",
//             marginTop: 5,
//             marginBottom: 2,
//           }}
//         >
//           <Typography variant="h4">NEW ARRIVALS </Typography>

//           <Box sx={{ display: "flex", gap: 2 }}>
//             <Typography variant="subtitle1" sx={{ cursor: "pointer" }}>
//               View All
//             </Typography>
//           </Box>
//         </Box>
//         <Box
//           ref={containerRef}
//           sx={{
//             overflowX: "hidden",
//             scrollBehavior: "smooth",
//             "&::-webkit-scrollbar": {
//               display: "none", // Hide scrollbar for Chrome
//             },
//             msOverflowStyle: "none", // Hide scrollbar for IE and Edge
//             scrollbarWidth: "none", // Hide scrollbar for Firefox
//           }}
//         >
//           <Grid
//             container
//             sx={{
//               flexWrap: "nowrap",
//               width: "max-content",
//               paddingBottom: "10px",
//             }}
//             spacing={2}
//           >
//             {NEW_ARRIVAL_PRODUCTS.map((product) => (
//               <Grid
//                 orientation="horizontal"
//                 item
//                 sx={{ width: "234px" }}
//                 key={product.id}
//               >
//                 <ProductCard
//                   productImg={product.productImg}
//                   productTitle={product.productTitle}
//                   price={product.price}
//                   strikePrice={product.strikePrice}
//                   discount={product.discount}
//                 />
//               </Grid>
//             ))}
//           </Grid>
//         </Box>
//       </section>

//       {SELLER_CARD.map((seller) => (
//         <Grid>
//           <SellerCard
//             shopBannerImg={seller.shopBannerImg}
//             sellerProfImg={seller.sellerProfImg}
//             shopName={seller.shopName}
//             rating={seller.rating}
//             productsCount={seller.productsCount}
//           />
//         </Grid>
//       ))}

//       {LABEL_DETAILS.map((label)=>(
//          <Grid p={3} key={label.id}>
//          <BottomLabel
//             labelIcon={label.labelIcon}
//             labelTitle={label.labelTitle}
//             labelContent={label.labelContent}
//          />
//         </Grid>
//       ))}
//     </>
//   );
// }
