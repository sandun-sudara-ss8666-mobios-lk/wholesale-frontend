import { useEffect } from "react";
import {
    Box,
    Container,
} from "@mui/material";
import { useNavigate } from "@/lib/router";
import { useDispatch } from "react-redux";
import Swal from "sweetalert2";
import { HomeTemplateProps } from "../home.type.js";
import { useCurrentShopSlug } from "../../../../utils/shopUtils.js";
import Hero from "../../../../components/hero/index.jsx";
import FeatureContainer from "../../../../components/container/FeatureContainer/index.jsx";
import ProductContainer from "../../../../components/container/ProductContainer/index.jsx";
import PromotionContainer from "../../../../components/container/PromotionContainer/index.jsx";
import CategorySection from "../../../../components/categories/CategorySection.jsx";
import Categories from "../../../../components/categories/Categories.jsx";
import VideoContainer from "../../../../components/container/VideoContainer/index.jsx";
import OrderService from "../../../../service/createOrder/OrderService.js";
import { clearBuyNowData } from "../../../../features/buyNowSlice.js";
import {
    getProductSectionConfig,
    isCategorySection,
    isPromotionSection,
    isVideoSection,
} from "../homeSectionUtils.js";

function HomeClassic({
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

    // Header settings customization from Admin
    const headerSettings = headerProps?.settings || {};
    const categoryPosition = headerSettings?.categoryPosition === "right" ? "right" : "left";
    const isRight = categoryPosition === "right";
    const showCategorySidebar = headerSettings?.showCategorySidebar !== false;
    const categoryHeading = headerSettings?.allCategoriesText || "All Categories";
    const bannerSettings = bannerProps?.settings || bannerProps || {};
    const showBanner = bannerSettings.showBanner !== false;
    const bannerBorderRadius = Number(bannerSettings.borderRadius ?? 20);
    const featurePosition = deliveryFeaturesProps?.props?.position || deliveryFeaturesProps?.settings?.position || "below_banner";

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

    return (
        <Box
            sx={{
                minHeight: "100vh",
                bgcolor: "transparent",
                color: "#0F172A",
                pb: 6,
            }}
        >
            {/* 1. Full-Width Banner under Header */}
            {showBanner && (
                <Container maxWidth="xl" sx={{ my: 2, px: { xs: 1, sm: 2, md: 3 } }}>
                    <Box
                        sx={{
                            borderRadius: `${bannerBorderRadius}px`,
                            overflow: "hidden",
                            boxShadow: "0 4px 18px -2px rgba(15, 23, 42, 0.06)",
                        }}
                    >
                        <Hero content={bannerProps} />
                    </Box>
                </Container>
            )}

            {/* Delivery Features Strip - Displayed under banner if position !== 'above_footer' */}
            {featurePosition !== "above_footer" && (
                <Container maxWidth="xl" sx={{ mt: 2.5, mb: 1.5, px: { xs: 1.5, sm: 2.5, md: 3 } }}>
                    <FeatureContainer
                        title={"Delivery Features"}
                        features={deliveryFeaturesProps?.props?.features || []}
                    />
                </Container>
            )}

            {/* 2. Main Catalog Row: Sticky Category Section + Product Catalog Sections */}
            <Container maxWidth="xl" sx={{ mb: 4, px: { xs: 1, sm: 2, md: 3 } }}>
                <Box
                    sx={{
                        display: "flex",
                        flexDirection: {
                            xs: "column",
                            sm: isRight ? "row-reverse" : "row",
                        },
                        alignItems: "flex-start",
                        gap: { xs: 2, sm: 2.5, md: 3 },
                        width: "100%",
                    }}
                >
                    {/* Category Sidebar (Sticky on Left or Right) */}
                    {showCategorySidebar && (
                        <Box
                            sx={{
                                width: { xs: "100%", sm: "240px", md: "265px" },
                                minWidth: { sm: "220px", md: "250px" },
                                maxWidth: { sm: "265px", md: "280px" },
                                flexShrink: 0,
                                position: { xs: "relative", sm: "sticky" },
                                top: { xs: "auto", sm: "145px", md: "160px" },
                                maxHeight: { sm: "calc(100vh - 170px)", md: "calc(100vh - 185px)" },
                                alignSelf: "flex-start",
                                zIndex: 10,
                            }}
                        >
                            <Categories
                                headerTitle={categoryHeading}
                                isRight={isRight}
                            />
                        </Box>
                    )}

                    {/* Product Sections (Displayed Directly Next to Category Sidebar) */}
                    <Box
                        sx={{
                            flex: 1,
                            minWidth: 0,
                            width: "100%",
                            display: "flex",
                            flexDirection: "column",
                            gap: 3,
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
                </Box>
            </Container>

            {/* Delivery Features Strip - Displayed top of footer if position === 'above_footer' */}
            {featurePosition === "above_footer" && (
                <Container maxWidth="xl" sx={{ mt: 2.5, mb: 1.5, px: { xs: 1.5, sm: 2.5, md: 3 } }}>
                    <FeatureContainer
                        title={"Delivery Features"}
                        features={deliveryFeaturesProps?.props?.features || []}
                    />
                </Container>
            )}
        </Box>
    );
}

HomeClassic.propTypes = HomeTemplateProps;

export default HomeClassic;
