import { Box, Grid, Skeleton, Typography } from "@mui/material";
import { PromotionContainerTemplateProps } from "../PromotionContainer.type.js";
import { DEFAULT_PROMOTION_IMAGE, handleImageError, resolveMediaUrl } from "../../../../utils/mediaUtils.js";


const PromotionContainerDefault = ({title, promotions}) => {


    console.log('sasa',promotions)
    return (
        <>
            <Box sx={{display: "flex", justifyContent: "center", alignItems: "center", marginBottom: 2.5}}>
                <Typography sx={{fontSize: {xs: "16px", md: "24px"}, fontWeight: "700"}}>{title}</Typography>
            </Box>

            <Grid
                container
                spacing={2}
            >
                {promotions.length === 0 ? Array.from({length: 3}).map((_, index) => (
                    <Grid key={`promotion-skeleton-${index}`} item xs={12} sm={6} md={4} lg={4} xl={4}>
                        <Skeleton height={"300px"}/>
                    </Grid>
                )) : (promotions.map((promotion) => {
                    const image = promotion.image
                    return (
                        <Grid
                            key={promotion}
                            item xs={12} sm={6} md={4} lg={4} xl={4}
                        >
                            <Box
                                sx={{
                                    width: "100%",
                                    borderRadius: "10px",
                                    overflow: "hidden",
                                    cursor: "pointer",
                                    transition: "transform 0.3s ease",
                                    "&:hover": {
                                        transform: "scale(1.02)",
                                    }
                                }}
                            >
                                <img
                                    src={resolveMediaUrl(image, "promotion") || DEFAULT_PROMOTION_IMAGE}
                                    alt="Promotion banner"
                                    onError={handleImageError(DEFAULT_PROMOTION_IMAGE)}
                                    style={{
                                        width: "100%",
                                        height: "250px",
                                        objectFit: "cover",
                                        borderRadius: "10px"
                                    }}
                                />
                            </Box>
                        </Grid>
                    )
                }))}
            </Grid>
        </>
    );
};

PromotionContainerDefault.propTypes = PromotionContainerTemplateProps

export default PromotionContainerDefault;