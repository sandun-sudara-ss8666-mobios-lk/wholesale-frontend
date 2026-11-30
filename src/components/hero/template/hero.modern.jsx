import { useEffect, useMemo, useState } from "react";
import { HeroTemplateProps } from "../hero.type.js";
import { alpha, Box, Container, Skeleton } from "@mui/material";
import { useThemeConfig } from "../../../context/themeHooks.js";
import defaultModernBanner from "../../../assets/BannerBiz.png";

const normalizeImage = (image) => {
  if (!image) return null;
  if (typeof image === "string") return { src: image, alt: "Hero Banner" };

  const src =
    image?.img ??
    image?.src ??
    image?.url ??
    image?.image ??
    image?.banner_image ??
    null;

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

const HeroModern = ({
  title,
  subTitle,
  subtitle,
  bannerImages = [],
  bannerSetting,
  loading = false,
}) => {
  const resolvedSubTitle = subTitle ?? subtitle;
  const { themeConfig } = useThemeConfig();
  const palette = themeConfig?.palette || themeConfig?.selectedPalette;
  const primaryColor = palette?.primary || themeConfig?.colors?.primary?.main || "#0EA5E9";
  const secondaryColor = palette?.secondary || "#38BDF8";
  const accentColor = palette?.accent || "#0F172A";

  const {
    height = 0,
    responsiveHeight = null,
    autoPlay = true,
    borderRadius = 24,
    showIndicators = true,
    autoPlayInterval = 4000,
    showBanner = true,
  } = bannerSetting || {};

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
    : { xs: 230, sm: 330, md: 420 };

  const normalizedImages = useMemo(() => {
    const list = (bannerImages || []).map(normalizeImage).filter(Boolean);
    if (list.length > 0) return list;
    return [
      {
        src: defaultModernBanner,
        alt: "Modern Storefront Banner",
        title: title || "ELEGANCE & TIMELESS LUXURY",
        subtitle:
          resolvedSubTitle ||
          "Discover exceptional craftsmanship, refined designs, and exclusive collections tailored for distinction.",
      },
    ];
  }, [bannerImages, title, resolvedSubTitle]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    if (!autoPlay || normalizedImages.length <= 1 || isHovered) return;

    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % normalizedImages.length);
    }, autoPlayInterval);

    return () => clearInterval(timer);
  }, [autoPlay, autoPlayInterval, normalizedImages.length, isHovered]);

  const handlePrev = (e) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev === 0 ? normalizedImages.length - 1 : prev - 1));
  };

  const handleNext = (e) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev + 1) % normalizedImages.length);
  };

  if (!showBanner) return null;

  if (loading) {
    return (
      <Container maxWidth="xl" sx={{ pt: 2, pb: 2, px: { xs: 1.5, sm: 2, md: 3 } }}>
        <Skeleton
          variant="rectangular"
          sx={{
            height: { xs: 220, sm: 320, md: 400 },
            borderRadius: `${borderRadius}px`,
            backgroundColor: "rgba(226, 232, 240, 0.7)",
          }}
        />
      </Container>
    );
  }

  const currentBanner = normalizedImages[currentIndex] || normalizedImages[0];
  const displayTitle = currentBanner?.title || title;
  const displaySubTitle = currentBanner?.subtitle || resolvedSubTitle;

  return (
    <Container maxWidth="xl" sx={{ pt: 2, pb: 1, px: { xs: 1.5, sm: 2, md: 3 } }}>
      <Box
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        sx={{
          borderRadius: `${borderRadius}px`,
          overflow: "hidden",
          border: `1.5px solid ${alpha(primaryColor, 0.25)}`,
          boxShadow: `0 25px 50px -15px ${alpha(primaryColor, 0.18)}, 0 10px 20px -5px rgba(0, 0, 0, 0.04)`,
          background: "#FFFFFF",
          position: "relative",
          height: responsiveBannerHeight,
          width: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {/* Banner Image */}
        {normalizedImages.map((banner, index) => {
          const isActive = index === currentIndex;
          return (
            <Box
              key={index}
              sx={{
                position: "absolute",
                inset: 0,
                opacity: isActive ? 1 : 0,
                transition: "opacity 0.6s cubic-bezier(0.4, 0, 0.2, 1), transform 0.8s ease",
                transform: isActive ? "scale(1)" : "scale(1.04)",
                pointerEvents: isActive ? "auto" : "none",
              }}
            >
              <Box
                component="img"
                src={banner.src}
                alt={banner.alt || "Banner image"}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = defaultModernBanner;
                }}
                sx={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  objectPosition: "center",
                }}
              />

              {/* Gradient Scrim for text readability */}
              <Box
                sx={{
                  position: "absolute",
                  inset: 0,
                  background:
                    "linear-gradient(90deg, rgba(15, 23, 42, 0.75) 0%, rgba(15, 23, 42, 0.4) 50%, rgba(15, 23, 42, 0.1) 100%)",
                }}
              />
            </Box>
          );
        })}
      </Box>

      {/* Indicators Under Banner */}
      {showIndicators && normalizedImages.length > 1 && (
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: 1,
            mt: 1,
            width: "100%",
          }}
        >
          {normalizedImages.map((_, index) => {
            const isSelected = index === currentIndex;
            return (
              <Box
                key={index}
                onClick={(e) => {
                  e.stopPropagation();
                  setCurrentIndex(index);
                }}
                sx={{
                  width: isSelected ? 24 : 8,
                  height: 8,
                  borderRadius: "50px",
                  bgcolor: isSelected ? primaryColor : alpha(primaryColor, 0.22),
                  cursor: "pointer",
                  transition: "all 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
                  boxShadow: isSelected ? `0 2px 8px ${alpha(primaryColor, 0.45)}` : "none",
                  "&:hover": {
                    bgcolor: isSelected ? primaryColor : alpha(primaryColor, 0.45),
                  },
                }}
              />
            );
          })}
        </Box>
      )}
    </Container>
  );
};

HeroModern.propTypes = HeroTemplateProps;

export default HeroModern;
