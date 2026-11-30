// import { useEffect, useState } from "react";
// import { alpha, Box, IconButton, Skeleton, Typography } from "@mui/material";
// import { ChevronLeft, ChevronRight } from "@mui/icons-material";
// import VendorService from "../../service/vendor/VendorService.js";
// import { useCurrentVendorId } from "../../utils/shopUtils.js";
// import Banner1 from "../../assets/Banner1.png";
// import Banner2 from "../../assets/Banner2.jpg";
// import Banner3 from "../../assets/Banner3.jpg";
// import AuthService from "../../service/auth/auth.js";
// import { useThemeConfig } from "../../context/themeHooks.js";

// const BannerCarousel = (bannerProps) => {
//     const currentVendorId = useCurrentVendorId();
//     const [currentSlide, setCurrentSlide] = useState(0);
//     const [images, setImages] = useState([]);
//     const [error, setError] = useState(null);
//     const [totalSlides, setTotalSlides] = useState(0);
//     const [loading, setLoading] = useState(true);
//     const [isPaused, setIsPaused] = useState(false);
//     const { themeConfig } = useThemeConfig();

//     const settings = bannerProps?.settings || {};
//     const {
//         height = 300,
//         autoPlay = true,
//         showBanner = true,
//         borderRadius = 8,
//         showIndicators = true,
//         autoPlayInterval = 3000,
//     } = settings;

//     const DefaultBanners = [
//         { img: Banner1, alt: "Promotion Banner 1" },
//         { img: Banner2, alt: "Promotion Banner 2" },
//         { img: Banner3, alt: "Promotion Banner 3" },
//     ];

//     const fetchVendorBanner = async () => {
//         try {
//             const response = await AuthService.getVendorBanner({});
//             if (!response?.data?.data) throw new Error("Invalid banner API response");

//             const admin_banner_image_arr = response.data.data.map(
//                 (item) =>
//                     `${process.env.NEXT_PUBLIC_BASE_URL}/media/${item.banner_image}?type=banner`
//             );

//             if (admin_banner_image_arr.length > 0) {
//                 const banners = admin_banner_image_arr.map((img, index) => ({
//                     img,
//                     alt: `Admin Banner ${index + 1}`,
//                 }));
//                 setImages(banners);
//                 setTotalSlides(banners.length);
//             } else {
//                 setImages(DefaultBanners);
//                 setTotalSlides(DefaultBanners.length);
//             }
//         } catch (err) {
//             console.error("Banner API error:", err.message);
//             setImages(DefaultBanners);
//             setTotalSlides(DefaultBanners.length);
//             setError(err.message);
//         } finally {
//             setLoading(false);
//         }
//     };

//     useEffect(() => {
//         fetchVendorBanner();
//     }, [currentVendorId]);

//     useEffect(() => {
//         if (totalSlides <= 1 || isPaused || !autoPlay) return;
//         const autoSlide = setInterval(() => {
//             setCurrentSlide((prev) => (prev + 1) % totalSlides);
//         }, autoPlayInterval);
//         return () => clearInterval(autoSlide);
//     }, [totalSlides, isPaused, autoPlay, autoPlayInterval]);

//     if (!showBanner) return null;

//     return (
//         <>
//             <Box
//                 sx={{
//                     position: "relative",
//                     overflow: "hidden",
//                     height:{xs: `${height * 0.3}px` , sm: `${height * 0.6}px` , md :`${height * 0.8}px`,lg: `${height}px`},
//                     width: "100%",
//                     borderRadius: borderRadius,
//                 }}
//                 onMouseEnter={() => setIsPaused(true)}
//                 onMouseLeave={() => setIsPaused(false)}
//             >
//                 <Box
//                     sx={{
//                         display: "flex",
//                         height: "100%",
//                         transform: `translateX(-${currentSlide * 100}%)`,
//                         transition: "transform 0.6s ease-in-out",
//                     }}
//                 >
//                     {images.map((image, index) => (
//                         <ImageWithSkeleton
//                             key={index}
//                             image={image}
//                             borderRadius={borderRadius}
//                         />
//                     ))}
//                 </Box>

//                 {/* Navigation buttons */}
//                 {totalSlides > 1 && (
//                     <>
//                         <IconButton
//                             onClick={() =>
//                                 setCurrentSlide(
//                                     (prev) => (prev - 1 + totalSlides) % totalSlides
//                                 )
//                             }
//                             sx={{
//                                 position: "absolute",
//                                 top: "50%",
//                                 left: "10px",
//                                 transform: "translateY(-50%)",
//                                 backgroundColor: alpha(themeConfig?.colors?.background?.paper, 0.7),
//                                 "&:hover": { backgroundColor: alpha(themeConfig?.colors?.background?.paper, 0.9) },
//                             }}
//                         >
//                             <ChevronLeft />
//                         </IconButton>

//                         <IconButton
//                             onClick={() => setCurrentSlide((prev) => (prev + 1) % totalSlides)}
//                             sx={{
//                                 position: "absolute",
//                                 top: "50%",
//                                 right: "10px",
//                                 transform: "translateY(-50%)",
//                                 backgroundColor: alpha(themeConfig?.colors?.background?.paper, 0.7),
//                                 "&:hover": { backgroundColor: alpha(themeConfig?.colors?.background?.paper, 0.9) },
//                             }}
//                         >
//                             <ChevronRight />
//                         </IconButton>
//                     </>
//                 )}
//             </Box>

//             {/* Indicators */}
//             {showIndicators && (
//                 <Box
//                     sx={{
//                         display: "flex",
//                         justifyContent: "center",
//                         alignItems: "center",
//                         gap: "8px",
//                         mt: 1,
//                     }}
//                 >
//                     {images.map((_, index) => (
//                         <Box
//                             key={index}
//                             onClick={() => setCurrentSlide(index)}
//                             sx={{
//                                 width: { xs: "8px", sm: "12px" },
//                                 height: { xs: "8px", sm: "12px" },
//                                 borderRadius: "50%",
//                                 backgroundColor:
//                                     currentSlide === index
//                                         ? themeConfig?.colors?.primary?.main
//                                         : themeConfig?.colors?.primary?.lighter,
//                                 cursor: "pointer",
//                                 transition: "background-color 0.3s ease",
//                             }}
//                         />
//                     ))}
//                 </Box>
//             )}
//         </>
//     );
// };

// // 👇 Separate small component for image skeleton handling
// const ImageWithSkeleton = ({ image, borderRadius }) => {
//     const [loaded, setLoaded] = useState(false);

//     return (
//         <Box
//             sx={{
//                 flex: "0 0 100%",
//                 width: "100%",
//                 height: "100%",
//                 position: "relative",
//             }}
//         >
//             {!loaded && (

//                     <Skeleton
//                         variant="rectangular"
//                         width="100%"
//                         height="100%"
//                         animation="wave"
//                         sx={{ borderRadius: `${borderRadius}px` }}
//                     />
//             )}

//             <Box
//                 component="img"
//                 src={image.img}
//                 alt={image.alt}
//                 onLoad={() => setLoaded(true)}
//                 onError={() => setLoaded(true)}
//                 sx={{
//                     width: "100%",
//                     height: "100%",
//                     objectFit: "cover",
//                     objectPosition: "center",
//                     borderRadius: `${borderRadius}px`,
//                     opacity: loaded ? 1 : 0,
//                     transition: "opacity 0.4s ease-in-out",
//                 }}
//             />
//         </Box>
//     );
// };

// export default BannerCarousel;
