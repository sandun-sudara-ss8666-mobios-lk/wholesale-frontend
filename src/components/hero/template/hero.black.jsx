import { HeroTemplateProps } from "../hero.type.js";
import { useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import { alpha, Box, Grid, Skeleton, Typography } from "@mui/material";
import { useThemeConfig } from "../../../context/themeHooks.js";
import defaultBannerImg from "../../../assets/BannerBiz.png";

const normalizeImage = (image, index = 0) => {
    if (!image) return null;
    if (typeof image === "string") return { src: image, alt: `Hero banner ${index + 1}` };

    const src = (
        image?.img ?? image?.src ?? image?.url ?? image?.image ?? image?.banner_image ?? null
    );

    return src
        ? {
            ...image,
            src,
            alt: image?.alt ?? image?.title ?? `Hero banner ${index + 1}`,
            height: Number(image?.height ?? image?.banner_height ?? image?.image_height) || null,
        }
        : null;
};

const HeroBlack = ({
    title,
    subTitle,
    subtitle,
    bannerImages = [],
    bannerSetting,
    loading = false,
    ...rest
}) => {
    const { themeConfig } = useThemeConfig();

    const resolvedSettings = useMemo(
        () => ({
            ...(bannerSetting || {}),
            ...(rest?.content?.props || {}),
            ...(rest?.content?.settings || {}),
            ...(rest?.props || {}),
        }),
        [bannerSetting, rest]
    );

    const {
        height = 480,
        responsiveHeight = null,
        autoPlay = true,
        borderRadius = 18,
        showIndicators = true,
        autoPlayInterval = 4000,
        showBanner = true,
        showTextSection = true,
        textPosition = "left",
        layoutStyle = "split",
        layoutMode = "split",
        title: settingTitle,
        subtitle: settingSubtitle,
        subTitle: settingSubTitle,
    } = resolvedSettings;

    const resolvedSubTitle = subTitle ?? subtitle ?? settingSubtitle ?? settingSubTitle;
    const displayTitle = title || settingTitle || "ELEGANCE & TIMELESS LUXURY";
    const displaySubtitle =
        resolvedSubTitle ||
        "Discover exceptional craftsmanship, refined designs, and exclusive collections tailored for distinction.";

    const showText = showTextSection !== false && showTextSection !== "false";
    const isRight = textPosition === "right";
    const isOverlay = showText && (layoutStyle === "overlay" || layoutMode === "overlay");
    const primaryColor =
        themeConfig?.palette?.primary ||
        themeConfig?.colors?.primary?.main ||
        themeConfig?.primary_color ||
        "#C9A84C";
    const heroHeight = Number(height) || 480;
    const heroMinHeight = responsiveHeight
        ? {
            xs: `${responsiveHeight.mobile}px`,
            sm: `${responsiveHeight.tablet}px`,
            md: `${responsiveHeight.desktop}px`,
        }
        : { xs: 320, sm: 380, md: `${heroHeight}px` };
    const splitMinHeight = responsiveHeight
        ? heroMinHeight
        : { xs: 260, sm: 340, md: `${heroHeight}px` };

    const effectiveBannerImages = useMemo(() => {
        if (Array.isArray(bannerImages) && bannerImages.length > 0) {
            return bannerImages;
        }
        const fallbackList = [];
        if (resolvedSettings.bannerImage) {
            fallbackList.push(resolvedSettings.bannerImage);
        }
        if (Array.isArray(resolvedSettings.banners) && resolvedSettings.banners.length > 0) {
            resolvedSettings.banners.forEach((b) => {
                const url = b.image || b.url || b.img;
                if (url && !fallbackList.includes(url)) fallbackList.push(url);
            });
        }
        return fallbackList;
    }, [bannerImages, resolvedSettings.bannerImage, resolvedSettings.banners]);

    const normalizedImages = useMemo(() => {
        const list = (effectiveBannerImages || [])
            .map((img, idx) => normalizeImage(img, idx))
            .filter(Boolean);
        if (list.length > 0) return list;
        return [
            {
                src: defaultBannerImg,
                alt: "Hero banner",
            },
        ];
    }, [effectiveBannerImages]);

    const [currentSlide, setCurrentSlide] = useState(0);
    const [totalSlides, setTotalSlides] = useState(normalizedImages.length);
    const [isPaused, setIsPaused] = useState(false);

    useEffect(() => {
        setTotalSlides(normalizedImages.length);
        setCurrentSlide((prev) => (normalizedImages.length > 0 ? Math.min(prev, normalizedImages.length - 1) : 0));
    }, [normalizedImages.length]);

    useEffect(() => {
        if (totalSlides <= 1 || isPaused || !autoPlay) return;
        const autoSlide = setInterval(() => {
            setCurrentSlide((prev) => (prev + 1) % totalSlides);
        }, autoPlayInterval);
        return () => clearInterval(autoSlide);
    }, [totalSlides, isPaused, autoPlay, autoPlayInterval]);

    if (!showBanner) return null;

    return (
        <Box
            sx={{
                position: "relative",
                overflow: "hidden",
                borderRadius: `${borderRadius || 16}px`,
                backgroundColor: "#0A0A0A",
                border: "1px solid rgba(255, 255, 255, 0.08)",
                boxShadow: `0 24px 60px rgba(0, 0, 0, 0.8), 0 0 1px ${alpha(primaryColor, 0.25)}`,
                minHeight: responsiveHeight ? heroMinHeight : { xs: "auto", md: `${heroHeight}px` },
                display: "flex",
            }}
        >
            {isOverlay ? (
                /* ================= OVERLAY MODE ================= */
                <Box
                    sx={{
                        position: "relative",
                        width: "100%",
                        minHeight: heroMinHeight,
                        display: "flex",
                        alignItems: "center",
                        overflow: "hidden",
                    }}
                >
                    {/* Background Slides */}
                    <Box
                        sx={{
                            position: "absolute",
                            inset: 0,
                            width: "100%",
                            height: "100%",
                            zIndex: 0,
                        }}
                        onMouseEnter={() => setIsPaused(true)}
                        onMouseLeave={() => setIsPaused(false)}
                    >
                        {loading ? (
                            <Skeleton
                                variant="rectangular"
                                width="100%"
                                height="100%"
                                sx={{ bgcolor: "rgba(255,255,255,0.08)" }}
                            />
                        ) : (
                            <Box
                                sx={{
                                    display: "flex",
                                    width: "100%",
                                    height: "100%",
                                    transform: `translateX(-${currentSlide * 100}%)`,
                                    transition: "transform 0.6s cubic-bezier(0.2, 0.8, 0.2, 1)",
                                }}
                            >
                                {normalizedImages.map((img, idx) => (
                                    <ImageWithSkeleton
                                        key={idx}
                                        image={img}
                                        bannerHeight="100%"
                                    />
                                ))}
                            </Box>
                        )}
                    </Box>

                    {/* Directional Luxury Scrim Overlay */}
                    <Box
                        sx={{
                            position: "absolute",
                            inset: 0,
                            zIndex: 1,
                            pointerEvents: "none",
                            background: isRight
                                ? "linear-gradient(270deg, rgba(8, 8, 8, 0.95) 0%, rgba(8, 8, 8, 0.78) 40%, rgba(8, 8, 8, 0.2) 75%, transparent 100%)"
                                : "linear-gradient(90deg, rgba(8, 8, 8, 0.95) 0%, rgba(8, 8, 8, 0.78) 40%, rgba(8, 8, 8, 0.2) 75%, transparent 100%)",
                        }}
                    />

                    {/* Overlaid Editorial Text */}
                    <Box
                        sx={{
                            position: "relative",
                            zIndex: 2,
                            width: "100%",
                            p: { xs: 3, sm: 4.5, md: 3 },
                            display: "flex",
                            flexDirection: "column",
                            alignItems: isRight ? { xs: "center", md: "flex-end" } : { xs: "center", md: "flex-start" },
                            textAlign: isRight ? { xs: "center", md: "right" } : { xs: "center", md: "left" },
                        }}
                    >
                        <Box
                            sx={{
                                maxWidth: 620,
                                display: "flex",
                                flexDirection: "column",
                                gap: 1.5,
                                alignItems: isRight ? { xs: "center", md: "flex-end" } : { xs: "center", md: "flex-start" },
                            }}
                        >
                            <Box
                                sx={{
                                    width: 36,
                                    height: 2,
                                    bgcolor: primaryColor,
                                    borderRadius: 1,
                                    boxShadow: `0 0 10px ${alpha(primaryColor, 0.6)}`,
                                    mb: 0.5,
                                }}
                            />
                            <Typography
                                component="h1"
                                sx={{
                                    fontFamily: "'Cinzel', 'Playfair Display', Georgia, serif",
                                    fontWeight: 700,
                                    fontSize: { xs: "1.6rem", sm: "2.1rem", md: "2.35rem", lg: "2.7rem" },
                                    lineHeight: 1.15,
                                    letterSpacing: "0.02em",
                                    color: "#FFFFFF",
                                    textShadow: "0 2px 20px rgba(0, 0, 0, 0.9)",
                                    wordBreak: "break-word",
                                    whiteSpace: "pre-line",
                                }}
                            >
                                <Box
                                    component="span"
                                    sx={{
                                        color: primaryColor,
                                        textShadow: `0 0 25px ${alpha(primaryColor, 0.45)}`,
                                    }}
                                >
                                    {displayTitle}
                                </Box>
                            </Typography>
                            <Typography
                                variant="body1"
                                sx={{
                                    color: "rgba(255, 255, 255, 0.82)",
                                    fontSize: { xs: "0.92rem", sm: "1rem", md: "1.02rem" },
                                    lineHeight: 1.65,
                                    fontWeight: 300,
                                    textShadow: "0 1px 8px rgba(0, 0, 0, 0.9)",
                                    maxWidth: 480,
                                }}
                            >
                                {displaySubtitle}
                            </Typography>
                        </Box>
                    </Box>

                    {/* Slide Indicators */}
                    {showIndicators && totalSlides > 1 && (
                        <Box
                            sx={{
                                position: "absolute",
                                bottom: 14,
                                left: "50%",
                                transform: "translateX(-50%)",
                                display: "flex",
                                alignItems: "center",
                                gap: 0.8,
                                bgcolor: "rgba(0, 0, 0, 0.55)",
                                backdropFilter: "blur(8px)",
                                px: 1.4,
                                py: 0.6,
                                borderRadius: "20px",
                                border: "1px solid rgba(255, 255, 255, 0.12)",
                                zIndex: 3,
                            }}
                        >
                            {normalizedImages.map((_, idx) => (
                                <Box
                                    key={idx}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setCurrentSlide(idx);
                                    }}
                                    sx={{
                                        width: currentSlide === idx ? 22 : 6,
                                        height: 6,
                                        borderRadius: "3px",
                                        bgcolor: currentSlide === idx ? primaryColor : "rgba(255, 255, 255, 0.4)",
                                        boxShadow: currentSlide === idx ? `0 0 8px ${primaryColor}` : "none",
                                        cursor: "pointer",
                                        transition: "all 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
                                    }}
                                />
                            ))}
                        </Box>
                    )}
                </Box>
            ) : (
                /* ================= SPLIT / FULL MODE ================= */
                <Grid
                    container
                    sx={{ width: "100%", minHeight: showText ? { xs: "auto", md: splitMinHeight.md } : splitMinHeight }}
                    direction={
                        showText && isRight
                            ? { xs: "column-reverse", md: "row-reverse" }
                            : { xs: "column", md: "row" }
                    }
                    alignItems="stretch"
                >
                    {/* Side A: Text Content Section (Shown when showTextSection is true) */}
                    {showText && (
                        <Grid
                            item
                            xs={12}
                            md={5}
                            sx={{
                                display: "flex",
                                flexDirection: "column",
                                justifyContent: "center",
                                alignItems: isRight ? { xs: "center", md: "flex-end" } : { xs: "center", md: "flex-start" },
                                textAlign: isRight ? { xs: "center", md: "right" } : { xs: "center", md: "left" },
                                p: { xs: 3, sm: 4, md: 4.5 },
                                background: "linear-gradient(145deg, #121212 0%, #0A0A0A 100%)",
                                position: "relative",
                                borderRight: !isRight ? { md: "1px solid rgba(255, 255, 255, 0.07)" } : "none",
                                borderLeft: isRight ? { md: "1px solid rgba(255, 255, 255, 0.07)" } : "none",
                            }}
                        >
                            {/* Subtle luxury ambient glow */}
                            <Box
                                sx={{
                                    position: "absolute",
                                    top: 0,
                                    [isRight ? "right" : "left"]: 0,
                                    width: 200,
                                    height: 200,
                                    background: `radial-gradient(circle, ${alpha(primaryColor, 0.1)} 0%, transparent 70%)`,
                                    pointerEvents: "none",
                                }}
                            />

                            <Box
                                sx={{
                                    position: "relative",
                                    zIndex: 1,
                                    maxWidth: 440,
                                    width: "100%",
                                    display: "flex",
                                    flexDirection: "column",
                                    gap: 1.5,
                                    alignItems: isRight ? { xs: "center", md: "flex-end" } : { xs: "center", md: "flex-start" },
                                }}
                            >
                                {/* Minimal luxury accent bar */}
                                <Box
                                    sx={{
                                        width: 36,
                                        height: 2,
                                        bgcolor: primaryColor,
                                        borderRadius: 1,
                                        boxShadow: `0 0 8px ${alpha(primaryColor, 0.5)}`,
                                        mb: 0.5,
                                    }}
                                />

                                {/* Hero Title */}
                                <Typography
                                    component="h1"
                                    sx={{
                                        fontFamily: "'Cinzel', 'Playfair Display', Georgia, serif",
                                        fontWeight: 700,
                                        fontSize: {
                                            xs: "1.45rem",
                                            sm: "1.8rem",
                                            md: "1.95rem",
                                            lg: "2.25rem",
                                        },
                                        lineHeight: 1.16,
                                        letterSpacing: "0.02em",
                                        color: "#FFFFFF",
                                        textShadow: "0 2px 14px rgba(0, 0, 0, 0.6)",
                                        wordBreak: "break-word",
                                        whiteSpace: "pre-line",
                                    }}
                                >
                                    <Box
                                        component="span"
                                        sx={{
                                            color: primaryColor,
                                            display: "block",
                                            textShadow: `0 0 20px ${alpha(primaryColor, 0.35)}`,
                                        }}
                                    >
                                        {displayTitle}
                                    </Box>
                                </Typography>

                                {/* Hero Subtitle / Description */}
                                <Typography
                                    variant="body1"
                                    sx={{
                                        color: "rgba(255, 255, 255, 0.72)",
                                        fontSize: { xs: "0.88rem", sm: "0.94rem", md: "0.98rem" },
                                        lineHeight: 1.62,
                                        fontWeight: 300,
                                        letterSpacing: "0.015em",
                                        maxWidth: 420,
                                    }}
                                >
                                    {displaySubtitle}
                                </Typography>
                            </Box>
                        </Grid>
                    )}

                    {/* Side B: Banner Image Slider Section (md={7} if text shown, md={12} if text hidden) */}
                    <Grid
                        item
                        xs={12}
                        md={showText ? 7 : 12}
                        sx={{
                            display: "flex",
                            alignItems: "stretch",
                            alignSelf: "stretch",
                            width: "100%",
                            minHeight: splitMinHeight,
                            position: "relative",
                            bgcolor: "#000000",
                            overflow: "hidden",
                        }}
                    >
                        {loading ? (
                            <Skeleton
                                variant="rectangular"
                                width="100%"
                                height="100%"
                                sx={{ bgcolor: "rgba(255,255,255,0.08)" }}
                            />
                        ) : (
                            <Box
                                sx={{
                                    position: "absolute",
                                    inset: 0,
                                    width: "100%",
                                    height: "100%",
                                    overflow: "hidden",
                                }}
                                onMouseEnter={() => setIsPaused(true)}
                                onMouseLeave={() => setIsPaused(false)}
                            >
                                {/* Carousel Slides Container */}
                                <Box
                                    sx={{
                                        display: "flex",
                                        width: "100%",
                                        height: "100%",
                                        transform: `translateX(-${currentSlide * 100}%)`,
                                        transition: "transform 0.6s cubic-bezier(0.2, 0.8, 0.2, 1)",
                                    }}
                                >
                                    {normalizedImages.map((img, idx) => (
                                        <ImageWithSkeleton
                                            key={idx}
                                            image={img}
                                            bannerHeight="100%"
                                        />
                                    ))}
                                </Box>

                                {/* Slide Indicators */}
                                {showIndicators && totalSlides > 1 && (
                                    <Box
                                        sx={{
                                            position: "absolute",
                                            bottom: 14,
                                            left: "50%",
                                            transform: "translateX(-50%)",
                                            display: "flex",
                                            alignItems: "center",
                                            gap: 0.8,
                                            bgcolor: "rgba(0, 0, 0, 0.55)",
                                            backdropFilter: "blur(8px)",
                                            px: 1.4,
                                            py: 0.6,
                                            borderRadius: "20px",
                                            border: "1px solid rgba(255, 255, 255, 0.12)",
                                            zIndex: 3,
                                        }}
                                    >
                                        {normalizedImages.map((_, idx) => (
                                            <Box
                                                key={idx}
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setCurrentSlide(idx);
                                                }}
                                                sx={{
                                                    width: currentSlide === idx ? 22 : 6,
                                                    height: 6,
                                                    borderRadius: "3px",
                                                    bgcolor: currentSlide === idx ? primaryColor : "rgba(255, 255, 255, 0.4)",
                                                    boxShadow: currentSlide === idx ? `0 0 8px ${primaryColor}` : "none",
                                                    cursor: "pointer",
                                                    transition: "all 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
                                                }}
                                            />
                                        ))}
                                    </Box>
                                )}
                            </Box>
                        )}
                    </Grid>
                </Grid>
            )}
        </Box>
    );
};

const ImageWithSkeleton = ({ image, bannerHeight }) => {
    const [loaded, setLoaded] = useState(false);

    return (
        <Box
            sx={{
                flex: "0 0 100%",
                width: "100%",
                height: bannerHeight || "100%",
                position: "relative",
                overflow: "hidden",
                bgcolor: "#141414",
            }}
        >
            {!loaded && (
                <Skeleton
                    variant="rectangular"
                    width="100%"
                    height="100%"
                    sx={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        bgcolor: "rgba(255,255,255,0.08)",
                    }}
                    animation="wave"
                />
            )}

            <Box
                component="img"
                src={image.src}
                alt={image.alt ?? "Hero banner"}
                onLoad={() => setLoaded(true)}
                onError={(e) => {
                    setLoaded(true);
                    if (defaultBannerImg && e.target.src !== defaultBannerImg) {
                        e.target.src = defaultBannerImg;
                    }
                }}
                sx={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    objectPosition: "center",
                    display: "block",
                    opacity: loaded ? 1 : 0,
                    transition: "opacity 0.4s ease-in-out",
                }}
            />
        </Box>
    );
};

ImageWithSkeleton.propTypes = {
    image: PropTypes.oneOfType([PropTypes.string, PropTypes.object]),
    bannerHeight: PropTypes.oneOfType([PropTypes.string, PropTypes.object]),
};

HeroBlack.propTypes = HeroTemplateProps;

export default HeroBlack;
