import React, {useEffect, useState} from "react";
import {alpha, Box, IconButton} from "@mui/material";
import {ChevronLeft, ChevronRight} from "@mui/icons-material";
import {useParams} from "@/lib/router";
import VendorBanner from "../../service/vendor/VendorService.js";
import Imgg from "../../assets/img/Banner4.png";
import Imgg2 from "../../assets/Banner.png";
import { useThemeConfig } from "../../context/themeHooks.js";

const BannerCarousel = ({ banners = [] }) => {
  const { themeConfig } = useThemeConfig();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [images, setImages] = useState([]); // Dynamic image array
  const [error, setError] = useState(null);

  const { vendorId } = useParams();

  // Function to fetch banners
  // const fetchBanners = async () => {
  //   try {
  //     const response = await VendorBanner.getVendorBanner({ vendor_id: vendorId });
  //     console.log("Banner Response:", response.data);

  //     if (!response || !response.data) {
  //       throw new Error("Invalid response format from API");
  //     }

  //     // Check if the response has banners, otherwise use the default image
      // const bannerImageArr =
      //   response.data.length === 0
      //     ? [Imgg , Imgg2] // Wrap the static image in an array
      //     : response.data.map(
      //         (item) =>
      //           `${process.env.NEXT_PUBLIC_BASE_URL}/media/${item.banner_image}?type=banner`
      //       );

  //     console.log("Fetched banner image URLs:", bannerImageArr);

  //     // Update the images state
  //     setImages(bannerImageArr.map((img) => ({ img, alt: "Vendor Banner" })));
  //   } catch (err) {
  //     setError(err.message);
  //   }
  // };

  useEffect(() => {
    if (banners) {
      // Use banners from props
      // const bannerImageArr = banners.map((item) => `${process.env.NEXT_PUBLIC_BASE_URL}/media/${item.banner_image}?type=banner`)

      // console.log("Using banner images from props:", bannerImageArr)
      // Check if the response has banners, otherwise use the default image
      
          const bannerImageArr =
         banners.length === 0
          ? [Imgg , Imgg2] // Wrap the static image in an array
          : banners.map((item) => `${process.env.NEXT_PUBLIC_BASE_URL}/media/${item.banner_image}?type=banner`)


      console.log("Fetched banner image URLs:", bannerImageArr);
      setImages(bannerImageArr.map((img) => ({ img, alt: "Vendor Banner" })))
      console.log("Banners", images)
    } 
  }, [banners, vendorId])

  // Automatically switch slides
  // useEffect(() => {
  //   fetchBanners(); // Fetch banners on component mount
  // }, [vendorId]);

  useEffect(() => {
    if (images.length > 1) {
      const autoSlide = setInterval(() => {
        setCurrentSlide((prev) => (prev + 1) % images.length);
      }, 6000);

      return () => clearInterval(autoSlide);
    }
  }, [images]);

  const handleNext = () => {
    setCurrentSlide((prev) => (prev + 1) % images.length);
  };

  const handlePrev = () => {
    setCurrentSlide((prev) => (prev - 1 + images.length) % images.length);
  };

  return (
    <Box
      sx={{
        position: "relative",
        overflow: "hidden",
        height: { xs: "150px", sm: "250px", md: "350px" },
        width: "100%",
        borderRadius: "15px",
      }}
    >
      {/* Slides */}
      <Box
        sx={{
          display: "flex",
          height: "100%",
          transform: `translateX(-${currentSlide * 100}%)`,
          transition: "transform 0.5s ease-in-out",
        }}
      >
        {images.map((image, index) => (
          <Box
            key={index}
            component="img"
            src={image.img}
            alt={image.alt}
            sx={{
              flex: "0 0 100%",
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        ))}
      </Box>

      {/* Navigation Arrows */}
      {images.length > 1 && (
        <>
          <IconButton
            onClick={handlePrev}
            sx={{
              position: "absolute",
              top: "50%",
              left: { xs: "5px", sm: "15px" },
              transform: "translateY(-50%)",
              backgroundColor: "rgba(0, 0, 0, 0.5)",
              color: themeConfig?.colors?.background?.paper,
              zIndex: 2,
              "&:hover": { backgroundColor: "rgba(0, 0, 0, 0.7)" },
            }}
          >
            <ChevronLeft />
          </IconButton>
          <IconButton
            onClick={handleNext}
            sx={{
              position: "absolute",
              top: "50%",
              right: { xs: "5px", sm: "15px" },
              transform: "translateY(-50%)",
              backgroundColor: "rgba(0, 0, 0, 0.5)",
              color: themeConfig?.colors?.background?.paper,
              zIndex: 2,
              "&:hover": { backgroundColor: "rgba(0, 0, 0, 0.7)" },
            }}
          >
            <ChevronRight />
          </IconButton>
        </>
      )}

      {/* Dots Indicator */}
      {images.length > 1 && (
        <Box
          sx={{
            position: "absolute",
            bottom: { xs: "5px", sm: "15px" },
            left: "50%",
            transform: "translateX(-50%)",
            display: "flex",
            gap: "8px",
          }}
        >
          {images.map((_, index) => (
            <Box
              key={index}
              onClick={() => setCurrentSlide(index)}
              sx={{
                width: { xs: "6px", sm: "10px" },
                height: { xs: "6px", sm: "10px" },
                borderRadius: "50%",
                backgroundColor:
                  currentSlide === index ? themeConfig?.colors?.background?.paper : alpha(themeConfig?.colors?.background?.paper, 0.5),
                cursor: "pointer",
                transition: "background-color 0.3s ease",
              }}
            />
          ))}
        </Box>
      )}
    </Box>
  );
};

export default BannerCarousel;
