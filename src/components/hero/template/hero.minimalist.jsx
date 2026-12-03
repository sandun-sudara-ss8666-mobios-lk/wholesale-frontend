import { useEffect, useMemo, useRef, useState } from "react";
import PropTypes from "prop-types";
import { Box, Container, Skeleton, Typography } from "@mui/material";
import DefaultProductImage from "../../../assets/img/ShopBuddyProduct.png";
import ProductCard from "../../hot-card/ProductCards/ProductCard/index.jsx";
import VendorService from "../../../service/vendor/VendorService.js";
import ProductsService from "../../../service/product/ProductsService.js";
import LoadingSpinner from "../../loading-animation/LoadingSpinner.jsx";
import { useCurrentVendorId } from "../../../utils/shopUtils.js";
import { useThemeConfig } from "../../../context/themeHooks.js";
import { DEFAULT_BANNER_IMAGE, resolveMediaUrl, toImageSrc } from "../../../utils/mediaUtils.js";
import { calculateDiscountedPrice, calculateStrikePrice } from "../../../utils/priceCalculations.js";
import { LUMIERE_SAMPLE_PRODUCTS } from "../../../legacy-pages/Customer/Home/minimalistProducts.js";
import { HeroTemplateProps } from "../hero.type.js";

const normalizeImage = (image, index = 0) => {
    if (!image) return null;
    if (typeof image === "string") {
        const resolved = resolveMediaUrl(image, "banner");
        return resolved ? { src: resolved, alt: `Hero Banner ${index + 1}` } : null;
    }

    const rawSrc =
        image?.img ??
        image?.src ??
        image?.url ??
        image?.image ??
        image?.banner_image ??
        null;

    if (!rawSrc) return null;
    const cleanRaw = typeof rawSrc === "object" && rawSrc?.src ? rawSrc.src : rawSrc;
    const src = resolveMediaUrl(cleanRaw, "banner") || cleanRaw;

    return {
        ...image,
        src,
        title: image?.title || null,
        subtitle: image?.subtitle || image?.subTitle || null,
        link: image?.link || null,
        alt: image?.alt || image?.title || `Hero Banner ${index + 1}`,
    };
};

const HeroMinimalist = ({
    title,
    subTitle,
    subtitle,
    bannerImages = [],
    bannerSetting,
    loading: bannerLoading = false,
    vendorId: propVendorId,
    scrollToCatalog,
}) => {
    const { themeConfig } = useThemeConfig();
    const palette = themeConfig?.palette || themeConfig?.selectedPalette;
    const primaryColor = palette?.primary || themeConfig?.colors?.primary?.main || "#C48464";

    const fallbackVendorId = useCurrentVendorId();
    const effectiveVendorId = propVendorId || fallbackVendorId;

    const resolvedTitle = title || "ELEGANCE &\nTIMELESS LUXURY";
    const resolvedSubTitle =
        subTitle ??
        subtitle ??
        "Discover exceptional craftsmanship, refined designs, and exclusive collections tailored for distinction.";

    const {
        responsiveHeight = null,
        autoPlay = false,
        showIndicators = true,
        autoPlayInterval = 4000,
        showBanner = true,
    } = bannerSetting || {};

    // -------------------------------------------------------------------------
    // 1. BANNER FETCHING & NORMALIZATION
    // -------------------------------------------------------------------------
    const [fetchedApiBanners, setFetchedApiBanners] = useState([]);
    const [isApiBannerLoading, setIsApiBannerLoading] = useState(
        !(Array.isArray(bannerImages) && bannerImages.length > 0) && Boolean(effectiveVendorId)
    );
    const fetchedVendorRef = useRef(null);

    // If bannerImages was not provided from parent, fetch vendor banners directly
    useEffect(() => {
        if (Array.isArray(bannerImages) && bannerImages.length > 0) {
            setIsApiBannerLoading(false);
            return;
        }
        if (!effectiveVendorId) return;
        if (String(fetchedVendorRef.current) === String(effectiveVendorId)) return;

        let isMounted = true;
        setIsApiBannerLoading(true);

        const fetchBanners = async () => {
            try {
                const response = await VendorService.getVendorBanner({ vendor_id: effectiveVendorId });
                if (!isMounted) return;

                const responseData = response?.data?.data || response?.data || [];
                const rawList = Array.isArray(responseData)
                    ? responseData
                    : Array.isArray(responseData?.data)
                    ? responseData.data
                    : [];

                const normalized = rawList.map(normalizeImage).filter(Boolean);
                if (isMounted && normalized.length > 0) {
                    setFetchedApiBanners(normalized);
                }
            } catch (err) {
                console.warn("[HeroMinimalist] Failed to fetch vendor banners:", err?.message || err);
            } finally {
                if (isMounted) {
                    fetchedVendorRef.current = String(effectiveVendorId);
                    setIsApiBannerLoading(false);
                }
            }
        };

        fetchBanners();

        return () => {
            isMounted = false;
        };
    }, [bannerImages, effectiveVendorId]);

    const normalizedImages = useMemo(() => {
        const sourceList =
            Array.isArray(bannerImages) && bannerImages.length > 0
                ? bannerImages
                : fetchedApiBanners;

        const list = (sourceList || []).map(normalizeImage).filter(Boolean);
        return list.length > 0
            ? list
            : [{ src: DEFAULT_BANNER_IMAGE, alt: "Storefront Banner" }];
    }, [bannerImages, fetchedApiBanners]);

    const [currentSlide, setCurrentSlide] = useState(0);
    const [isPaused, setIsPaused] = useState(false);
    const totalSlides = normalizedImages.length;

    useEffect(() => {
        if (!autoPlay || totalSlides <= 1 || isPaused) return;

        const timer = setInterval(() => {
            setCurrentSlide((prev) => (prev + 1) % totalSlides);
        }, autoPlayInterval);

        return () => clearInterval(timer);
    }, [autoPlay, totalSlides, isPaused, autoPlayInterval]);

    // -------------------------------------------------------------------------
    // 2. NEW ARRIVALS PRODUCTS FETCHING (2 PRODUCTS)
    // -------------------------------------------------------------------------
    const [newArrivals, setNewArrivals] = useState([]);
    const [isProductsLoading, setIsProductsLoading] = useState(false);
    const fetchedProductsVendorRef = useRef(null);

    useEffect(() => {
        let isMounted = true;
        if (String(fetchedProductsVendorRef.current) === String(effectiveVendorId)) return;

        const fetchNewArrivalProducts = async () => {
            try {
                setIsProductsLoading(true);
                const response = await ProductsService.getProductsList({
                    vendor_id: effectiveVendorId || null,
                    type: "NEW_ARRIVALS",
                    status: "ACTIVE",
                    is_approved: "APPROVED",
                    sort_by: "LATEST",
                    page: 1,
                    limit: 2,
                });

                if (!isMounted) return;

                const responseData = response?.data?.data || response?.data || [];
                const productList = Array.isArray(responseData)
                    ? responseData
                    : Array.isArray(responseData?.data)
                    ? responseData.data
                    : [];

                if (productList.length > 0) {
                    setNewArrivals(productList.slice(0, 2));
                }
            } catch (err) {
                console.warn("[HeroMinimalist] Failed to fetch new arrival products:", err?.message || err);
            } finally {
                if (isMounted) {
                    fetchedProductsVendorRef.current = String(effectiveVendorId);
                    setIsProductsLoading(false);
                }
            }
        };

        fetchNewArrivalProducts();

        return () => {
            isMounted = false;
        };
    }, [effectiveVendorId]);

    // Ensure exactly 2 products are displayed (API products with sample fallback)
    const displayProducts = useMemo(() => {
        const list = [...newArrivals];
        if (list.length >= 2) return list.slice(0, 2);
        const needed = 2 - list.length;
        return [...list, ...LUMIERE_SAMPLE_PRODUCTS.slice(0, needed)];
    }, [newArrivals]);

    // -------------------------------------------------------------------------
    // 3. SCROLL DOWN HANDLER
    // -------------------------------------------------------------------------
    const handleScrollDown = () => {
        if (typeof scrollToCatalog === "function") {
            scrollToCatalog();
            return;
        }
        const catalogEl = document.getElementById("product-catalog-section");
        if (catalogEl) {
            catalogEl.scrollIntoView({ behavior: "smooth" });
        }
    };

    const activeImage = normalizedImages[currentSlide] || normalizedImages[0];
    const [isImageLoaded, setIsImageLoaded] = useState(false);
    const [hasLoadedInitialBanner, setHasLoadedInitialBanner] = useState(false);
    const [resolvedActiveSrc, setResolvedActiveSrc] = useState(
        toImageSrc(activeImage?.src, DEFAULT_BANNER_IMAGE)
    );

    useEffect(() => {
        const targetSrc = toImageSrc(activeImage?.src, DEFAULT_BANNER_IMAGE);
        if (!targetSrc) {
            setResolvedActiveSrc(DEFAULT_BANNER_IMAGE);
            setIsImageLoaded(false);
            return;
        }

        let isMounted = true;
        setIsImageLoaded(false);
        setResolvedActiveSrc(targetSrc);

        const img = new Image();
        img.src = targetSrc;
        img.onload = () => {
            if (isMounted) {
                setIsImageLoaded(true);
                setHasLoadedInitialBanner(true);
            }
        };
        img.onerror = () => {
            if (isMounted) {
                setResolvedActiveSrc(DEFAULT_BANNER_IMAGE);
                setIsImageLoaded(true);
                setHasLoadedInitialBanner(true);
            }
        };

        return () => {
            isMounted = false;
        };
    }, [activeImage?.src]);

    const isBannerLoading = bannerLoading || isApiBannerLoading;
    const isBannerLoadingActive =
        isBannerLoading || (Boolean(activeImage?.src) && !hasLoadedInitialBanner);

    if (!showBanner) return null;

    if (isBannerLoadingActive) {
        return <LoadingSpinner />;
    }

    if (normalizedImages.length === 0) return null;

    return (
        <Box
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            sx={{
                position: "relative",
                minHeight: responsiveHeight
                    ? {
                        xs: `${responsiveHeight.mobile}px`,
                        sm: `${responsiveHeight.tablet}px`,
                        md: `${responsiveHeight.desktop}px`,
                    }
                    : "100vh",
                height: responsiveHeight ? "auto" : { md: "100vh" },
                width: "100%",
                display: "flex",
                flexDirection: "column",
                bgcolor: "#1A1715",
                backgroundImage: resolvedActiveSrc ? `url(${resolvedActiveSrc})` : "none",
                backgroundSize: "cover",
                backgroundPosition: "center 30%",
                backgroundRepeat: "no-repeat",
                "&::after": {
                    content: '""',
                    position: "absolute",
                    inset: 0,
                    background:
                        "linear-gradient(180deg, rgba(20, 16, 13, 0.35) 0%, rgba(20, 16, 13, 0.12) 35%, rgba(20, 16, 13, 0.5) 100%)",
                    zIndex: 1,
                },
            }}
        >
            <Container
                maxWidth="xl"
                sx={{
                    position: "relative",
                    zIndex: 10,
                    flex: 1,
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    px: { xs: 2.5, sm: 4, md: 6 },
                    pt: { xs: 13, sm: 15, md: 17 },
                    pb: { xs: 4, sm: 5, md: 5 },
                }}
            >
                {/* Headline & Subtitle */}
                <Box
                    sx={{
                        maxWidth: { xs: "100%", md: 740 },
                        mb: { xs: 2.5, sm: 3, md: 3.5 },
                    }}
                >
                    <Typography
                        variant="h1"
                        sx={{
                            fontFamily: "'Playfair Display', serif, sans-serif",
                            fontWeight: 700,
                            fontSize: { xs: "2.4rem", sm: "3.5rem", md: "4.2rem" },
                            lineHeight: 1.06,
                            color: "#FFFFFF",
                            letterSpacing: "-0.01em",
                            textTransform: "uppercase",
                            textShadow: "0 4px 24px rgba(0, 0, 0, 0.4)",
                            whiteSpace: "pre-line",
                            mb: 2,
                        }}
                    >
                        {activeImage?.title || resolvedTitle}
                    </Typography>

                    <Typography
                        variant="body1"
                        sx={{
                            color: "rgba(255, 255, 255, 0.95)",
                            fontSize: { xs: "0.92rem", sm: "1.02rem", md: "1.1rem" },
                            lineHeight: 1.55,
                            maxWidth: 580,
                            fontWeight: 300,
                            letterSpacing: "0.01em",
                            textShadow: "0 2px 12px rgba(0, 0, 0, 0.45)",
                        }}
                    >
                        {activeImage?.subtitle || resolvedSubTitle}
                    </Typography>
                </Box>

                {/* Cards & Scroll Indicator Row */}
                <Box
                    sx={{
                        display: "flex",
                        flexDirection: { xs: "column", md: "row" },
                        alignItems: { xs: "flex-start", md: "flex-end" },
                        justifyContent: "space-between",
                        gap: { xs: 3, md: 4 },
                    }}
                >
                    {/* Two Featured Hero Product Cards (New Arrivals) */}
                    <Box
                        sx={{
                            display: "flex",
                            flexDirection: { xs: "column", sm: "row" },
                            alignItems: "stretch",
                            gap: { xs: 2.5, sm: 3 },
                            width: { xs: "100%", sm: "auto" },
                        }}
                    >
                        {isProductsLoading && newArrivals.length === 0
                            ? Array.from(new Array(2)).map((_, idx) => (
                                  <Box
                                      key={`hero-skeleton-${idx}`}
                                      sx={{
                                          width: { xs: "100%", sm: 240, md: 260 },
                                          maxWidth: 280,
                                          p: 2,
                                          borderRadius: "26px",
                                          bgcolor: "rgba(255, 255, 255, 0.9)",
                                          backdropFilter: "blur(12px)",
                                          border: "1px solid rgba(255, 255, 255, 0.4)",
                                          height: 330,
                                          display: "flex",
                                          flexDirection: "column",
                                          justifyContent: "space-between",
                                      }}
                                  >
                                      <Skeleton
                                          variant="rounded"
                                          width="100%"
                                          height={170}
                                          sx={{ borderRadius: "18px" }}
                                      />
                                      <Skeleton width="80%" height={22} sx={{ mt: 1.5 }} />
                                      <Skeleton width="50%" height={18} />
                                      <Skeleton width="40%" height={28} sx={{ mt: 1 }} />
                                  </Box>
                              ))
                            : displayProducts.map((prod, index) => {
                                  const isSample =
                                      !prod.created_datetime &&
                                      !prod.unit_price &&
                                      prod.currentPrice !== undefined;

                                  const currentPrice = isSample
                                      ? prod.currentPrice
                                      : prod.discount
                                      ? calculateDiscountedPrice(
                                            Number(prod.unit_price),
                                            prod.discount_type || "",
                                            Number(prod.discount)
                                        )
                                      : Number(prod.unit_price);

                                  const strikePrice = isSample
                                      ? prod.strikePrice || null
                                      : prod.discount
                                      ? calculateStrikePrice(Number(prod.unit_price))
                                      : null;

                                  const defaultImgSrc =
                                      DefaultProductImage?.src || DefaultProductImage;

                                  const productImg = isSample
                                      ? prod.thumbnail?.src || prod.thumbnail || defaultImgSrc
                                      : prod.thumbnail
                                      ? resolveMediaUrl(prod.thumbnail, "brand")
                                      : prod.image
                                      ? resolveMediaUrl(prod.image, "brand")
                                      : defaultImgSrc;

                                  const hoverImage = isSample
                                      ? prod.image?.src || prod.image || productImg
                                      : prod.hoverImage
                                      ? resolveMediaUrl(prod.hoverImage, "brand")
                                      : productImg;

                                  return (
                                      <Box
                                          key={prod.id || index}
                                          sx={{
                                              width: { xs: "100%", sm: 240, md: 260 },
                                              maxWidth: 280,
                                              display: "flex",
                                              "& > *": {
                                                  width: "100%",
                                                  height: "100%",
                                              },
                                          }}
                                      >
                                          <ProductCard  source_pricing={prod.source_pricing}
                                              product={prod}
                                              id={prod.id}
                                              productTitle={prod.name}
                                              currentPrice={currentPrice}
                                              strikePrice={strikePrice}
                                              productImg={productImg}
                                              hoverImage={hoverImage}
                                              discount={prod.discount}
                                              discountType={prod.discount_type}
                                              isNewProduct={prod.is_new_product ?? true}
                                              templateId={5}
                                          />
                                      </Box>
                                  );
                              })}
                    </Box>

                    {/* Scroll Down Indicator */}
                    <Box
                        onClick={handleScrollDown}
                        role="button"
                        tabIndex={0}
                        sx={{
                            display: { xs: "none", md: "flex" },
                            flexDirection: "column",
                            alignItems: "center",
                            gap: 1.2,
                            cursor: "pointer",
                            color: "#FFFFFF",
                            mb: 1,
                            transition: "transform 0.2s ease, opacity 0.2s ease",
                            "&:hover": {
                                opacity: 0.85,
                                transform: "translateY(3px)",
                            },
                        }}
                    >
                        <Typography
                            variant="body2"
                            sx={{
                                fontSize: "1.05rem",
                                fontWeight: 400,
                                letterSpacing: "0.02em",
                                color: "rgba(255, 255, 255, 0.95)",
                                fontFamily: "'Inter', sans-serif",
                            }}
                        >
                            Explore Beauty Space
                        </Typography>

                        <Box
                            sx={{
                                position: "relative",
                                width: 2,
                                height: 38,
                                bgcolor: "rgba(255, 255, 255, 0.35)",
                                borderRadius: 1,
                                display: "flex",
                                justifyContent: "center",
                            }}
                        >
                            <Box
                                sx={{
                                    width: 6,
                                    height: 6,
                                    borderRadius: "50%",
                                    bgcolor: "#FFFFFF",
                                    position: "absolute",
                                    top: "30%",
                                    boxShadow: "0 0 8px #FFFFFF",
                                    animation: "pulseDot 2s infinite ease-in-out",
                                    "@keyframes pulseDot": {
                                        "0%": { top: "15%", opacity: 0.6 },
                                        "50%": { top: "70%", opacity: 1 },
                                        "100%": { top: "15%", opacity: 0.6 },
                                    },
                                }}
                            />
                        </Box>

                        <Typography
                            variant="caption"
                            sx={{
                                fontSize: "0.75rem",
                                letterSpacing: "0.08em",
                                color: "rgba(255, 255, 255, 0.8)",
                                textTransform: "capitalize",
                            }}
                        >
                            Scroll
                        </Typography>
                    </Box>
                </Box>
            </Container>

            {/* Slide Indicators (if multiple banners are present) */}
            {showIndicators && totalSlides > 1 && (
                <Box
                    sx={{
                        position: "absolute",
                        bottom: 24,
                        right: 32,
                        zIndex: 20,
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        px: 1.5,
                        py: 0.8,
                        borderRadius: "20px",
                        bgcolor: "rgba(0, 0, 0, 0.35)",
                        backdropFilter: "blur(8px)",
                    }}
                >
                    {normalizedImages.map((_, idx) => (
                        <Box
                            key={idx}
                            onClick={() => setCurrentSlide(idx)}
                            sx={{
                                width: currentSlide === idx ? 24 : 8,
                                height: 8,
                                borderRadius: "4px",
                                bgcolor: currentSlide === idx ? "#FFFFFF" : "rgba(255, 255, 255, 0.4)",
                                cursor: "pointer",
                                transition: "all 0.3s ease",
                            }}
                        />
                    ))}
                </Box>
            )}
        </Box>
    );
};

HeroMinimalist.displayName = "HeroMinimalist";
HeroMinimalist.propTypes = {
    ...HeroTemplateProps,
    vendorId: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
    scrollToCatalog: PropTypes.func,
};

export default HeroMinimalist;
