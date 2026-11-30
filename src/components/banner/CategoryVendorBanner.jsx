import React, { useState, useEffect, useCallback } from "react";
import { alpha, Box, IconButton, Skeleton } from "@mui/material";
import { ChevronLeft, ChevronRight } from "@mui/icons-material";
import Imgg from "../../assets/img/banner.png";
import CategoryService from "../../service/category/CategoryService.js";
import { useThemeConfig } from "../../context/themeHooks.js";
import {resolveShopBrandLogo} from "../../utils/shopBrandLogo.js";

const CategoryVendorBanner = ({ categoryId, type }) => {
    const { themeConfig } = useThemeConfig();
    const [currentSlide, setCurrentSlide] = useState(0);
    const [images, setImages] = useState([]);
    const [isShopDetailsLoading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const brandLogoSrc = resolveShopBrandLogo({themeLogo: themeConfig.logo});

    // Function to fetch category banners
    const fetchCategoryBanner = useCallback(async () => {
        try {
            const response = await CategoryService.getCategoryBanners({
                id: categoryId,
                type: type,
                is_active: true,
                page: 1,
                limit: 10,
            });

            if (!response || !response.data?.data || response.data.data.length === 0) {
                setImages([Imgg]); // Default static image if no banners
            } else {
                const fetchedImages = response.data.data.map(
                    (item) =>
                        `${process.env.NEXT_PUBLIC_BASE_URL}/media/${item.image}?type=category`
                );
                setImages(fetchedImages);
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [categoryId, type]);

    // Fetch category banners only once when the component mounts
    useEffect(() => {
        fetchCategoryBanner();
    }, [fetchCategoryBanner]); // Only re-run when categoryId or type changes

    // Automatically switch slides only when images are available
    useEffect(() => {
        if (images.length > 1) {
            const autoSlide = setInterval(() => {
                setCurrentSlide((prev) => (prev + 1) % images.length);
            }, 6000);
            return () => clearInterval(autoSlide);
        }
    }, [images]); // This ensures auto-slide works after images are set

    const handleNext = () => {
        setCurrentSlide((prev) => (prev + 1) % images.length);
    };

    const handlePrev = () => {
        setCurrentSlide((prev) => (prev - 1 + images.length) % images.length);
    };

    // Loading and error handling
    if (isShopDetailsLoading) {
        return (
            <Box sx={{ position: "relative", overflow: "hidden", width: "100%", borderRadius: "15px" }}>
                <Skeleton variant="rectangular" width="100%" sx={{ height: { xs: 200, md: 481 } }} />
                <Box sx={{
                    position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)",
                    animation: "blinking 1.5s infinite"
                }}>
                    <img
                        src={brandLogoSrc}
                        alt={`${themeConfig.brandName || "Shop"} logo`}
                        width="100px"
                        height="100px"
                        style={{
                            borderRadius: themeConfig?.logoRadius || undefined,
                            objectFit: "contain",
                        }}
                    />
                </Box>
            </Box>
        );
    }

    if (error) {
        return <Box>Error: {error}</Box>;
    }

    return (
        <Box sx={{ position: "relative", overflow: "hidden", height: {md:"400px"}, width: "100%", borderRadius: "15px" }}>
            {/* Slides */}
            <Box sx={{
                display: "flex",
                height: "100%",
                transform: `translateX(-${currentSlide * 100}%)`,
                transition: "transform 0.5s ease-in-out",
            }}>
                {images.map((img, index) => (
                    <Box key={index} component="img" src={img} alt={`Banner ${index + 1}`}
                         sx={{ flex: "0 0 100%", width: "100%", height: "100%", objectFit: "cover" }} />
                ))}
            </Box>

            {/* Navigation Arrows */}
            {images.length > 1 && (
                <>
                    <IconButton onClick={handlePrev} sx={{
                        position: "absolute", top: "50%", left: "20px", transform: "translateY(-50%)",
                        backgroundColor: "rgba(0, 0, 0, 0.5)", color: themeConfig?.colors?.background?.paper, zIndex: 2,
                        "&:hover": { backgroundColor: "rgba(0, 0, 0, 0.7)" },
                    }}>
                        <ChevronLeft />
                    </IconButton>
                    <IconButton onClick={handleNext} sx={{
                        position: "absolute", top: "50%", right: "20px", transform: "translateY(-50%)",
                        backgroundColor: "rgba(0, 0, 0, 0.5)", color: themeConfig?.colors?.background?.paper, zIndex: 2,
                        "&:hover": { backgroundColor: "rgba(0, 0, 0, 0.7)" },
                    }}>
                        <ChevronRight />
                    </IconButton>
                </>
            )}

            {/* Dots Indicator */}
            {images.length > 1 && (
                <Box sx={{
                    position: "absolute", bottom: "20px", left: "50%", transform: "translateX(-50%)",
                    display: "flex", gap: "8px",
                }}>
                    {images.map((_, index) => (
                        <Box key={index} onClick={() => setCurrentSlide(index)} sx={{
                            width: "12px", height: "12px", borderRadius: "50%",
                            backgroundColor: currentSlide === index ? themeConfig?.colors?.background?.paper : alpha(themeConfig?.colors?.background?.paper, 0.5),
                            cursor: "pointer", transition: "background-color 0.3s ease",
                        }} />
                    ))}
                </Box>
            )}
        </Box>
    );
};

export default CategoryVendorBanner;
