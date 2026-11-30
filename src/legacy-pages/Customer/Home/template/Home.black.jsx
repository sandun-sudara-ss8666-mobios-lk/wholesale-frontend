import { Box, Container, Grid } from "@mui/material";

import { HomeTemplateProps } from "../home.type.js";
import ProductContainer from "../../../../components/container/ProductContainer/index.jsx";
import PromotionContainer from "../../../../components/container/PromotionContainer/index.jsx";
import { useCurrentShopSlug, useCurrentVendorId } from "../../../../utils/shopUtils.js";
import { useThemeConfig } from "../../../../context/themeHooks.js";
import FeatureContainer from "../../../../components/container/FeatureContainer/index.jsx";
import Hero from "../../../../components/hero/index.jsx";
import CategorySection from "../../../../components/categories/CategorySection.jsx";
import VideoContainer from "../../../../components/container/VideoContainer/index.jsx";
import { getProductSectionConfig, isCategorySection, isPromotionSection, isVideoSection } from "../homeSectionUtils.js";


const HomeBlack = ({
    bannerProps,
    sectionsProps,
    deliveryFeaturesProps,
    getPageLimit
}) => {

    const shopSlug = useCurrentShopSlug();
    const reduxVendorId = useCurrentVendorId();
    const { themeConfig } = useThemeConfig();
    const featurePosition = deliveryFeaturesProps?.props?.position || deliveryFeaturesProps?.settings?.position || "below_banner";


    return (
        <Box
            sx={{
                background: themeConfig.colors.background.default,
                color: themeConfig.colors.background.paper,
                minHeight: "100vh",
            }}
        >
            <Container maxWidth="xl" sx={{ my: { xs: 2, md: 3 }, px: { xs: 1.5, sm: 1 } }}>
                <Hero content={bannerProps} />
            </Container>

            {featurePosition !== "above_footer" && (
                <FeatureContainer
                    title={"Delivery Features"}
                    features={deliveryFeaturesProps?.props?.features}
                />
            )}


            <Grid container sx={{ mt: 0.5 }} spacing={2}>
                <Grid item xs={12}>
                    {/* Dynamic sections from API if available, otherwise use default */}
                    {sectionsProps?.sections && sectionsProps?.sections.length != 0 ? (
                        <>
                            {sectionsProps.sections.map((section, index) => {
                                if (isPromotionSection(section)) {
                                    return <PromotionContainer
                                        key={`${section.type}-${index}`}
                                        title={section.title}
                                        content={section}
                                    />;
                                }

                                if (isCategorySection(section)) {
                                    return <CategorySection
                                        key={`${section.type}-${index}`}
                                        title={section.title}
                                        limit={getPageLimit() || 12}
                                    />;
                                }

                                if (isVideoSection(section)) {
                                    return <VideoContainer
                                        key={`${section.type}-${index}`}
                                        title={section.title || "Videos"}
                                        content={section}
                                        limit={getPageLimit() || 4}
                                        viewAllLink={`/view-all/${(section.title || "VIDEOS").toUpperCase().replace(/\s+/g, '_')}`}
                                    />;
                                }

                                const productConfig = getProductSectionConfig(section);
                                return <ProductContainer
                                    key={`${section.type}-${index}`}
                                    title={section.title}
                                    type={productConfig.type}
                                    requestParams={productConfig.requestParams}
                                    viewAllLink={`/view-all/${section.title.toUpperCase().replace(/\s+/g, '_')}`}
                                    paginat={true}
                                    limit={getPageLimit()}
                                />;
                            })}
                        </>
                    ) : <ProductContainer
                        title={"New Arrivals"}
                        type={"NEW_ARRIVALS"}
                        viewAllLink={`/view-all/${"New Arrivals".toUpperCase().replace(/\s+/g, '_')}`}
                        paginat={true}
                        limit={getPageLimit()}
                    />}
                </Grid>
            </Grid>

            {featurePosition === "above_footer" && (
                <FeatureContainer
                    title={"Delivery Features"}
                    features={deliveryFeaturesProps?.props?.features}
                />
            )}

        </Box>
    );
};

HomeBlack.propTypes = HomeTemplateProps

export default HomeBlack;
