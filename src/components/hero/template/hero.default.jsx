import { HeroTemplateProps } from "../hero.type.js";
import { useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import { useThemeConfig } from "../../../context/themeHooks.js";
import { Box, Skeleton } from "@mui/material";
import { DEFAULT_BANNER_IMAGE, handleImageError, toImageSrc } from "../../../utils/mediaUtils.js";

const normalizeImage = (image) => {
    const directSrc = toImageSrc(image);
    if (directSrc) return { src: directSrc };

    const src = toImageSrc(
        image?.img ??
        image?.src ??
        image?.url ??
        image?.image ??
        image?.banner_image ??
        null
    );

    return src ? { src, height: Number(image?.height ?? image?.banner_height ?? image?.image_height) || null } : null;
};

const HeroDefault = ({ title, subTitle, subtitle, bannerImages = [], bannerSetting, loading }) => {
    const resolvedSubTitle = subTitle ?? subtitle;
    const normalizedImages = useMemo(() => {
        const list = bannerImages.map(normalizeImage).filter(Boolean);
        return list.length > 0 ? list : [{ src: DEFAULT_BANNER_IMAGE, alt: "Store Banner" }];
    }, [bannerImages]);

    const [currentSlide, setCurrentSlide] = useState(0);
    const [totalSlides, setTotalSlides] = useState(0);
    const [isPaused, setIsPaused] = useState(false);
    const { themeConfig } = useThemeConfig();

    const {
        height = null,
        responsiveHeight = null,
        autoPlay = true,
        borderRadius = 8,
        showIndicators = true,
        autoPlayInterval = 3000,
    } = bannerSetting || {};

    useEffect(() => {
        if (totalSlides <= 1 || isPaused || !autoPlay) return;
        const autoSlide = setInterval(() => {
            setCurrentSlide((prev) => (prev + 1) % totalSlides);
        }, autoPlayInterval);
        return () => clearInterval(autoSlide);
    }, [totalSlides, isPaused, autoPlay, autoPlayInterval]);

    useEffect(() => {
        setTotalSlides(normalizedImages.length);
        setCurrentSlide((prev) => (normalizedImages.length > 0 ? Math.min(prev, normalizedImages.length - 1) : 0));
    }, [normalizedImages.length]);

    const shouldShowBanner = bannerSetting?.showBanner ?? true;
    const responsiveBannerHeight = responsiveHeight
        ? {
            xs: `${responsiveHeight.mobile}px`,
            sm: `${responsiveHeight.tablet}px`,
            md: `${responsiveHeight.desktop}px`,
        }
        : height
        ? {
            xs: `clamp(${Math.max(160, Math.round(height * 0.55))}px, 60vw, ${height}px)`,
            sm: `clamp(${Math.max(200, Math.round(height * 0.75))}px, 45vw, ${height}px)`,
            md: `${height}px`,
        }
        : "auto";

    if (!shouldShowBanner) return null;

    return (
        loading ?
            <>
                <Skeleton
                    variant="rectangular"
                    width="100%"
                    sx={{ height: responsiveBannerHeight }}
                    className={"fade-out"}
                />
            </>
            :
            <>
                <Box
                    sx={{
                        position: "relative",
                        overflow: "hidden",
                        height: "auto",
                        width: "100%",
                        borderRadius: `${borderRadius}px`,
                    }}
                    onMouseEnter={() => setIsPaused(true)}
                    onMouseLeave={() => setIsPaused(false)}
                >
                    <Box
                        sx={{
                            display: "flex",
                            height: "100%",
                            transform: `translateX(-${currentSlide * 100}%)`,
                            transition: "transform 0.6s ease-in-out",
                        }}
                    >
                        {normalizedImages.map((image, index) => (
                            <ImageWithSkeleton
                                key={index}
                                image={image}
                                bannerHeight={responsiveBannerHeight}
                                borderRadius={borderRadius}
                            />
                        ))}
                    </Box>

                </Box>

                {/* Indicators */}
                {showIndicators && (
                    <Box
                        sx={{
                            display: "flex",
                            justifyContent: "center",
                            alignItems: "center",
                            gap: "8px",
                            mt: 1,
                        }}
                    >
                        {normalizedImages.map((_, index) => (
                            <Box
                                key={index}
                                onClick={() => setCurrentSlide(index)}
                                sx={{
                                    width: { xs: "8px", sm: "12px" },
                                    height: { xs: "8px", sm: "12px" },
                                    borderRadius: "50%",
                                    backgroundColor:
                                        currentSlide === index
                                            ? themeConfig?.colors?.primary?.main
                                            : themeConfig?.colors?.primary?.lighter,
                                    cursor: "pointer",
                                    transition: "background-color 0.3s ease",
                                }}
                            />
                        ))}
                    </Box>
                )}
            </>
    )
};

const ImageWithSkeleton = (props) => {
    const { image, bannerHeight, borderRadius } = props;
    const [loaded, setLoaded] = useState(false);

    return (
        <Box
            sx={{
                flex: "0 0 100%",
                width: "100%",
                height: bannerHeight !== "auto" ? bannerHeight : image.height ? `${image.height}px` : "auto",
                position: "relative",
            }}
        >
            {!loaded && (

                <Skeleton
                    variant="rectangular"
                    width="100%"
                    animation="wave"
                    sx={{
                        height: bannerHeight !== "auto" ? bannerHeight : image.height ? `${image.height}px` : "auto",
                        borderRadius: `${borderRadius}px`,
                    }}
                />
            )}

            <Box
                component="img"
                src={image.src}
                alt={image.alt ?? "Hero banner"}
                onLoad={() => setLoaded(true)}
                onError={(e) => {
                    setLoaded(true);
                    handleImageError(DEFAULT_BANNER_IMAGE)(e);
                }}
                sx={{
                    width: "100%",
                    height: bannerHeight !== "auto" ? bannerHeight : image.height ? `${image.height}px` : "auto",
                    objectFit: "cover",
                    objectPosition: "center",
                    display: "block",
                    borderRadius: `${borderRadius}px`,
                    opacity: loaded ? 1 : 0,
                    transition: "opacity 0.4s ease-in-out",
                }}
            />
        </Box>
    );
};

ImageWithSkeleton.propTypes = {
    image: PropTypes.shape({
        src: PropTypes.string,
        height: PropTypes.number,
        alt: PropTypes.string,
    }).isRequired,
    bannerHeight: PropTypes.oneOfType([
        PropTypes.string,
        PropTypes.object,
    ]),
    borderRadius: PropTypes.oneOfType([
        PropTypes.number,
        PropTypes.string,
    ]),
};

HeroDefault.propTypes = HeroTemplateProps;

export default HeroDefault;

