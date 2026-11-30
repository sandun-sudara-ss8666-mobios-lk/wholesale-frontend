import { useEffect } from "react";
import { alpha, Box, Container } from "@mui/material";
import { useNavigate } from "@/lib/router";
import { useDispatch } from "react-redux";
import Swal from "sweetalert2";
import { HomeTemplateProps } from "../home.type.js";
import { useCurrentShopSlug } from "../../../../utils/shopUtils.js";
import { useThemeConfig } from "../../../../context/themeHooks.js";
import Hero from "../../../../components/hero/index.jsx";
import FeatureContainer from "../../../../components/container/FeatureContainer/index.jsx";
import ProductContainer from "../../../../components/container/ProductContainer/index.jsx";
import PromotionContainer from "../../../../components/container/PromotionContainer/index.jsx";
import CategorySection from "../../../../components/categories/CategorySection.jsx";
import VideoContainer from "../../../../components/container/VideoContainer/index.jsx";
import OrderService from "../../../../service/createOrder/OrderService.js";
import { clearBuyNowData } from "../../../../features/buyNowSlice.js";
import {
    getProductSectionConfig,
    isCategorySection,
    isPromotionSection,
    isVideoSection,
} from "../homeSectionUtils.js";

function HomeModern({
    headerProps,
    bannerProps,
    sectionsProps,
    deliveryFeaturesProps,
    loading: layoutLoading,
    getPageLimit,
}) {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const shopSlug = useCurrentShopSlug();
    const { themeConfig } = useThemeConfig();
    const palette = themeConfig?.palette || themeConfig?.selectedPalette;
    const primaryColor = palette?.primary || themeConfig?.colors?.primary?.main || "#0EA5E9";

    const bannerSettings = bannerProps?.settings || bannerProps || {};
    const showBanner = bannerSettings.showBanner !== false;
    const bannerBorderRadius = Number(bannerSettings.borderRadius ?? 24);
    const featurePosition = deliveryFeaturesProps?.props?.position || deliveryFeaturesProps?.settings?.position || "below_banner";

    // Payment gateway callback handling
    useEffect(() => {
        const id = localStorage.getItem("paymentID");
        const confirmationData = JSON.parse(localStorage.getItem("confirmationData"));
        if (id) {
            const getPaymentDetails = async () => {
                try {
                    const response = await OrderService.paymentDetails({ id });
                    if (response.data?.payment_status === "SUCCESS") {
                        navigate(`/confirmation`, { state: confirmationData, replace: true });
                        Swal.fire({
                            icon: "success",
                            title: "Card Payment Successful!",
                            toast: true,
                            position: "top-end",
                            showConfirmButton: false,
                            timer: 3000,
                        });
                    } else {
                        navigate(`/`);
                        Swal.fire({
                            icon: "error",
                            title: "Card Payment Failed",
                            toast: true,
                            position: "top-end",
                            showConfirmButton: false,
                            timer: 3000,
                        });
                    }
                    localStorage.removeItem("confirmationData");
                    localStorage.removeItem("paymentID");
                    dispatch(clearBuyNowData());
                } catch (error) {
                    console.error("Failed to fetch payment details", error);
                }
            };
            getPaymentDetails();
        }
    }, [dispatch, navigate, shopSlug]);

    // Clean up vendorDetails on mount
    useEffect(() => {
        sessionStorage.removeItem("vendorDetails");
        window.name = "";
    }, []);

    return (
        <Box
            sx={{
                minHeight: "100vh",
                bgcolor: "transparent",
                color: "#0F172A",
                pb: 6,
            }}
        >
            {/* 1. Modern Banner Stage */}
            {showBanner && (
                <Container maxWidth="xl" sx={{ pt: 3, pb: 1.5, px: { xs: 2, md: 3 } }}>
                    <Box
                        sx={{
                            borderRadius: `${bannerBorderRadius}px`,
                            overflow: "hidden",
                            border: `1.5px solid ${alpha(primaryColor, 0.25)}`,
                            boxShadow: `0 25px 50px -15px ${alpha(primaryColor, 0.15)}`,
                            background: "#FFFFFF",
                            position: "relative",
                        }}
                    >
                        <Hero content={bannerProps} />
                    </Box>
                </Container>
            )}

            {/* 2. Delivery Features Strip - Below Banner */}
            {featurePosition !== "above_footer" && (
                <Container maxWidth="xl" sx={{ mt: 2.5, mb: 2, px: { xs: 2, md: 3 } }}>
                    <FeatureContainer
                        title={"Delivery Features"}
                        features={deliveryFeaturesProps?.props?.features || []}
                    />
                </Container>
            )}

            {/* 3. Main Catalog & Dynamic Content Sections */}
            <Container maxWidth="xl" sx={{ py: 2, px: { xs: 2, md: 3 } }}>
                <Box
                    sx={{
                        p: { xs: 2, sm: 3.5 },
                        borderRadius: "28px",
                        background: "#FFFFFF",
                        border: "1px solid rgba(226, 232, 240, 0.8)",
                        boxShadow: "0 10px 30px -10px rgba(15, 23, 42, 0.04)",
                        display: "flex",
                        flexDirection: "column",
                        gap: 4,
                    }}
                >
                    {sectionsProps?.sections && sectionsProps.sections.length > 0 ? (
                        sectionsProps.sections.map((section, index) => {
                            if (isPromotionSection(section)) {
                                return (
                                    <PromotionContainer
                                        key={`${section.type}-${index}`}
                                        title={section.title}
                                        content={section}
                                    />
                                );
                            }

                            if (isCategorySection(section)) {
                                return (
                                    <CategorySection
                                        key={`${section.type}-${index}`}
                                        title={section.title}
                                        limit={getPageLimit ? getPageLimit() || 12 : 12}
                                    />
                                );
                            }

                            if (isVideoSection(section)) {
                                return (
                                    <VideoContainer
                                        key={`${section.type}-${index}`}
                                        title={section.title || "Videos"}
                                        content={section}
                                        limit={getPageLimit ? getPageLimit() || 4 : 4}
                                        viewAllLink={`/view-all/${(section.title || "VIDEOS").toUpperCase().replace(/\s+/g, "_")}`}
                                    />
                                );
                            }

                            const productConfig = getProductSectionConfig(section);
                            return (
                                <ProductContainer
                                    key={`${section.type}-${index}`}
                                    title={section.title}
                                    type={productConfig.type}
                                    requestParams={productConfig.requestParams}
                                    viewAllLink={`/view-all/${(section.title || "ALL").toUpperCase().replace(/\s+/g, "_")}`}
                                    paginat={true}
                                    limit={4}
                                    large={3}
                                    extraLarge={3}
                                />
                            );
                        })
                    ) : (
                        <>
                            <ProductContainer
                                title={"Stock Clearance"}
                                type={"STOCK_CLEARANCE"}
                                viewAllLink={`/view-all/STOCK_CLEARANCE`}
                                paginat={true}
                                limit={4}
                                large={3}
                                extraLarge={3}
                            />
                            <ProductContainer
                                title={"New Arrivals"}
                                type={"NEW_ARRIVALS"}
                                viewAllLink={`/view-all/NEW_ARRIVALS`}
                                paginat={true}
                                limit={4}
                                large={3}
                                extraLarge={3}
                            />
                        </>
                    )}
                </Box>
            </Container>

            {/* 4. Delivery Features Strip - Above Footer */}
            {featurePosition === "above_footer" && (
                <Container maxWidth="xl" sx={{ mt: 3, mb: 2, px: { xs: 2, md: 3 } }}>
                    <FeatureContainer
                        title={"Delivery Features"}
                        features={deliveryFeaturesProps?.props?.features || []}
                    />
                </Container>
            )}
        </Box>
    );
}

HomeModern.propTypes = HomeTemplateProps;

export default HomeModern;
