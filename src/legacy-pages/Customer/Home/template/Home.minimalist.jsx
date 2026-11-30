import { useEffect, useRef } from "react";
import {
    Box,
    Chip,
    Container,
    Grid,
    Typography,
} from "@mui/material";
import { AutoAwesome } from "@mui/icons-material";
import { useNavigate } from "@/lib/router";
import { useDispatch } from "react-redux";
import Swal from "sweetalert2";
import { HomeTemplateProps } from "../home.type.js";
import { useCurrentShopSlug } from "../../../../utils/shopUtils.js";
import { useThemeConfig } from "../../../../context/themeHooks.js";
import FeatureContainer from "../../../../components/container/FeatureContainer/index.jsx";
import ProductContainer from "../../../../components/container/ProductContainer/index.jsx";
import PromotionContainer from "../../../../components/container/PromotionContainer/index.jsx";
import CategorySection from "../../../../components/categories/CategorySection.jsx";
import VideoContainer from "../../../../components/container/VideoContainer/index.jsx";
import Hero from "../../../../components/hero/index.jsx";
import OrderService from "../../../../service/createOrder/OrderService.js";
import { clearBuyNowData } from "../../../../features/buyNowSlice.js";
import {
    getProductSectionConfig,
    isCategorySection,
    isPromotionSection,
    isVideoSection,
} from "../homeSectionUtils.js";

function HomeMinimalist({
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
    const primaryColor = palette?.primary || themeConfig?.colors?.primary?.main || "#C48464";

    const catalogRef = useRef(null);



    const featurePosition =
        deliveryFeaturesProps?.props?.position ||
        deliveryFeaturesProps?.settings?.position ||
        "below_banner";

    // Payment gateway callback handling
    useEffect(() => {
        const id = localStorage.getItem("paymentID");
        const confirmationData = JSON.parse(localStorage.getItem("confirmationData"));
        if (id) {
            const getPaymentDetails = async () => {
                try {
                    const response = await OrderService.paymentDetails({ id });
                    if (response.data.payment_status === "SUCCESS") {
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

    const scrollToCatalog = () => {
        if (catalogRef.current) {
            catalogRef.current.scrollIntoView({ behavior: "smooth" });
        }
    };

    return (
        <Box
            sx={{
                minHeight: "100vh",
                bgcolor: "#FAF7F2",
                color: "#1F1B18",
                position: "relative",
            }}
        >

            {/* 
              ========================================================================
              HERO SECTION: 100vh Screen with Background Banner & Editorial Cards
              ========================================================================
            */}
            <Hero
                content={bannerProps}
                templateId={5}
                scrollToCatalog={scrollToCatalog}
            />

            {/* 
              ========================================================================
              CATALOG SECTIONS BELOW THE HERO
              ========================================================================
            */}
            <Box ref={catalogRef} id="product-catalog-section" sx={{ pt: { xs: 4, md: 6 }, pb: 6 }}>
                {/* Delivery Features - When position !== "above_footer" */}
                {featurePosition !== "above_footer" && (
                    <Container maxWidth="xl" sx={{ mb: { xs: 3, md: 5 }, px: { xs: 2, sm: 3, md: 5 } }}>
                        <FeatureContainer
                            title="Delivery Features"
                            features={deliveryFeaturesProps?.props?.features}
                        />
                    </Container>
                )}

                {/* Dynamic Storefront Sections */}
                <Container maxWidth="xl" sx={{ px: { xs: 2, sm: 3, md: 5 } }}>
                    {sectionsProps?.sections && sectionsProps.sections.length > 0 ? (
                        sectionsProps.sections.map((section, index) => {
                            if (isPromotionSection(section)) {
                                return (
                                    <Box key={`${section.type}-${index}`} sx={{ mb: { xs: 4, md: 6 } }}>
                                        <PromotionContainer
                                            title={section.title}
                                            content={section}
                                        />
                                    </Box>
                                );
                            }

                            if (isCategorySection(section)) {
                                return (
                                    <Box key={`${section.type}-${index}`} sx={{ mb: { xs: 4, md: 6 } }}>
                                        <CategorySection
                                            title={section.title}
                                            limit={getPageLimit ? getPageLimit() || 12 : 12}
                                        />
                                    </Box>
                                );
                            }

                            if (isVideoSection(section)) {
                                return (
                                    <Box key={`${section.type}-${index}`} sx={{ mb: { xs: 4, md: 6 } }}>
                                        <VideoContainer
                                            title={section.title || "Videos"}
                                            content={section}
                                            limit={getPageLimit ? getPageLimit() || 4 : 4}
                                            viewAllLink={`/view-all/${(section.title || "VIDEOS").toUpperCase().replace(/\s+/g, "_")}`}
                                        />
                                    </Box>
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
                                    limit={getPageLimit ? getPageLimit() || 4 : 4}
                                />
                            );
                        })
                    ) : (
                        <ProductContainer
                            title="Curated Essentials"
                            type="NEW_ARRIVALS"
                            viewAllLink={`/view-all/NEW_ARRIVALS`}
                            paginat={true}
                            limit={getPageLimit ? getPageLimit() || 4 : 4}
                        />
                    )}
                </Container>

                {/* Delivery Features - When position === "above_footer" */}
                {featurePosition === "above_footer" && (
                    <Container maxWidth="xl" sx={{ mt: { xs: 3, md: 5 }, px: { xs: 2, sm: 3, md: 5 } }}>
                        <FeatureContainer
                            title="Delivery Features"
                            features={deliveryFeaturesProps?.props?.features}
                        />
                    </Container>
                )}
            </Box>
        </Box>
    );
}

HomeMinimalist.displayName = "HomeMinimalist";
HomeMinimalist.propTypes = HomeTemplateProps;

export default HomeMinimalist;
