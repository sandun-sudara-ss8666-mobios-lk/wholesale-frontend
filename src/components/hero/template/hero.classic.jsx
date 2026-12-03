import { useEffect, useMemo, useState } from "react";
import { HeroTemplateProps } from "../hero.type.js";
import { Box, Skeleton, Typography } from "@mui/material";
import { DEFAULT_BANNER_IMAGE, handleImageError, toImageSrc } from "../../../utils/mediaUtils.js";

const normalizeImage = (image) => {
    if (!image) return null;
    const directSrc = toImageSrc(image);
    if (directSrc) return { src: directSrc, alt: "Hero Banner" };

    const src = toImageSrc(
        image?.img ??
        image?.src ??
        image?.url ??
        image?.image ??
        image?.banner_image ??
        null
    );

    if (!src) return null;

    return {
        ...image,
        src,
        title: image?.title || null,
        subtitle: image?.subtitle || image?.subTitle || null,
        link: image?.link || null,
        alt: image?.alt || image?.title || "Hero Banner",
    };
};

const HeroClassic = ({
    title,
    subTitle,
    subtitle,
    bannerImages = [],
    bannerSetting,
    loading = false,
}) => {
    const resolvedSubTitle = subTitle ?? subtitle;

    const {
        height = 0,
        autoPlay = false,
        borderRadius = 20,
        showIndicators = true,
        autoPlayInterval = 3000,
        showBanner = true,
        alignment = "center",
        position = "center",
    } = bannerSetting || {};

    const normalizedImages = useMemo(() => {
        const list = (bannerImages || []).map(normalizeImage).filter(Boolean);
        if (list.length > 0) return list;
        // Fallback to universal default banner asset if no banners configured/loaded
        return [
            {
                src: DEFAULT_BANNER_IMAGE,
                alt: "Classic Store Banner",
                title: title || null,
                subtitle: resolvedSubTitle || null,
            },
        ];
    }, [bannerImages, title, resolvedSubTitle]);

    const [currentSlide, setCurrentSlide] = useState(0);
    const [isPaused, setIsPaused] = useState(false);
    const totalSlides = normalizedImages.length;

    useEffect(() => {
        if (totalSlides <= 1 || isPaused || !autoPlay) return;

        const interval = setInterval(() => {
            setCurrentSlide((prev) => (prev + 1) % totalSlides);
        }, Number(autoPlayInterval) || 3000);

        return () => clearInterval(interval);
    }, [totalSlides, isPaused, autoPlay, autoPlayInterval]);

    useEffect(() => {
        setCurrentSlide((prev) => (totalSlides > 0 ? Math.min(prev, totalSlides - 1) : 0));
    }, [totalSlides]);

    if (!showBanner) return null;

    const numericHeight = Number(height) || 340;
    const responsiveHeight = bannerSetting?.responsiveHeight;
    const responsiveBannerHeight = responsiveHeight
        ? {
            xs: `${responsiveHeight.mobile}px`,
            sm: `${responsiveHeight.tablet}px`,
            md: `${responsiveHeight.desktop}px`,
        }
        : {
            xs: `clamp(170px, 45vw, ${Math.min(230, numericHeight)}px)`,
            sm: `clamp(220px, 38vw, ${Math.min(290, numericHeight)}px)`,
            md: `${numericHeight}px`,
        };

    if (loading) {
        return (
            <Skeleton
                variant="rectangular"
                width="100%"
                animation="wave"
                sx={{
                    height: responsiveBannerHeight,
                    borderRadius: `${borderRadius}px`,
                }}
            />
        );
    }

    const currentItem = normalizedImages[currentSlide] || normalizedImages[0];
    const displayTitle = currentItem?.title || title;
    const displaySubtitle = currentItem?.subtitle || resolvedSubTitle;

    return (
        <Box
            className="classic-banner-container"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            sx={{
                position: "relative",
                width: "100%",
                height: responsiveBannerHeight,
                borderRadius: `${borderRadius}px`,
                overflow: "hidden",
                bgcolor: "#0F172A",
                boxShadow: "0 6px 20px -4px rgba(15, 23, 42, 0.08)",
            }}
        >
            {/* Banner Slide Track */}
            <Box
                sx={{
                    display: "flex",
                    height: "100%",
                    width: "100%",
                    transform: `translateX(-${currentSlide * 100}%)`,
                    transition: "transform 0.6s cubic-bezier(0.25, 1, 0.5, 1)",
                }}
            >
                {normalizedImages.map((image, index) => (
                    <Box
                        key={index}
                        sx={{
                            flex: "0 0 100%",
                            width: "100%",
                            height: "100%",
                            position: "relative",
                            backgroundColor: "#F1F5F9",
                            cursor: image.link ? "pointer" : "default",
                        }}
                        onClick={() => {
                            if (image.link) {
                                window.open(image.link, "_blank");
                            }
                        }}
                    >
                        <Box
                            component="img"
                            src={image.src}
                            alt={image.alt || "Hero Banner"}
                            onError={handleImageError(DEFAULT_BANNER_IMAGE)}
                            sx={{
                                width: "100%",
                                height: "100%",
                                objectFit: "cover",
                                objectPosition: position || "center",
                                display: "block",
                            }}
                        />
                    </Box>

                ))}
            </Box>


            {/* Modern Carousel Pill Indicators (matching Admin EditableBanner) */}
            {showIndicators && totalSlides > 1 && (
                <Box
                    sx={{
                        position: "absolute",
                        bottom: 18,
                        left: "50%",
                        transform: "translateX(-50%)",
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        bgcolor: "rgba(15, 23, 42, 0.4)",
                        backdropFilter: "blur(8px)",
                        px: 1.6,
                        py: 0.8,
                        borderRadius: "50px",
                        border: "1px solid rgba(255, 255, 255, 0.15)",
                        zIndex: 3,
                    }}
                >
                    {normalizedImages.map((_, index) => (
                        <Box
                            key={index}
                            onClick={(e) => {
                                e.stopPropagation();
                                setCurrentSlide(index);
                            }}
                            sx={{
                                width: index === currentSlide ? 26 : 8,
                                height: 8,
                                borderRadius: "4px",
                                background:
                                    index === currentSlide
                                        ? "linear-gradient(90deg, #0EA5E9, #6366F1)"
                                        : "rgba(255, 255, 255, 0.55)",
                                boxShadow:
                                    index === currentSlide
                                        ? "0 0 10px rgba(14, 165, 233, 0.6)"
                                        : "none",
                                cursor: "pointer",
                                transition: "all 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
                            }}
                        />
                    ))}
                </Box>
            )}
        </Box>
    );
};

HeroClassic.propTypes = HeroTemplateProps;

export default HeroClassic;
