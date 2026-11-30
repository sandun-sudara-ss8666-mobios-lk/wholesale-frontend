import {Box, Grid, Skeleton, Typography} from "@mui/material";
import {PromotionContainerTemplateProps} from "../PromotionContainer.type.js";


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
                                    src={`${process.env.NEXT_PUBLIC_BASE_URL}/media/${image}?type=promotion`}
                                    alt="Promotion banner"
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