import React from "react";
import {Box, Button, Card, CardMedia, Grid, Typography,} from "@mui/material";
import {PromotionContainerTemplateProps} from "../PromotionContainer.type.js";
import {DEFAULT_PROMOTION_IMAGE, handleImageError, resolveMediaUrl} from "../../../../utils/mediaUtils.js";


/** Reusable Title (merged into same file) */
const SectionTitle = ({title, subtitle}) => {
    return (
        <Box sx={{textAlign: "center", mb: 4}}>
            <Typography sx={{fontSize: {xs: "16px", md: "24px", color: "goldenrod"}, fontWeight: "700" , textTransform: "capitalize",}}>{title}</Typography>


            {subtitle && (
                <Typography
                    sx={{
                        mt: 1,
                        fontSize: "0.85rem",
                        letterSpacing: 1,
                        color: "text.secondary",
                    }}
                >
                    {subtitle}
                </Typography>
            )}
        </Box>
    );
};

const GoldButton = ({children, ...props}) => {
    return (
        <Button
            {...props}
            variant="outlined"
            sx={{
                borderColor: "goldenrod",
                color: "goldenrod",
                fontSize: 10,
                px: 3,
                py: 0.8,
                "&:hover": {
                    borderColor: "goldenrod",
                    backgroundColor: "rgba(218,165,32,0.1)",
                },
            }}
        >
            {children}
        </Button>
    );
};

const PromotionContainerBlack = ({title, promotions}) => {


    return (
        <Box>
            <SectionTitle title={title}/>
            <Grid container spacing={2}>
                {promotions.map((promotion) => {
                    const image = promotion.image
                    return (
                        <Grid item xs={12} sm={6} md={4} lg={4} xl={4} key={promotion.title}>
                            <Card
                                sx={{
                                    position: "relative",
                                    overflow: "hidden",
                                    border: "1px solid",
                                    borderColor: "divider",
                                }}
                            >
                                <CardMedia
                                    component="img"
                                    height="260"
                                    image={resolveMediaUrl(image, "promotion") || DEFAULT_PROMOTION_IMAGE}
                                    alt={promotion.title}
                                    onError={handleImageError(DEFAULT_PROMOTION_IMAGE)}
                                    sx={{
                                        transition: "transform 0.7s ease",
                                        "&:hover": {transform: "scale(1.05)"},
                                    }}
                                />

                                {/* Gradient overlay */}
                                <Box
                                    sx={{
                                        position: "absolute",
                                        inset: 0,
                                        background:
                                            "linear-gradient(to top, rgba(0,0,0,0.85), rgba(0,0,0,0.3), transparent)",
                                    }}
                                />

                                {/*<CardContent*/}
                                {/*    sx={{*/}
                                {/*        position: "absolute",*/}
                                {/*        bottom: 0,*/}
                                {/*        color: "#fff",*/}
                                {/*        zIndex: 2,*/}
                                {/*        p: 3,*/}
                                {/*    }}*/}
                                {/*>*/}
                                {/*    <Typography*/}
                                {/*        variant="h6"*/}
                                {/*        sx={{fontFamily: "serif", mb: 2}}*/}
                                {/*    >*/}
                                {/*        {promotion.title}*/}
                                {/*    </Typography>*/}

                                {/*    <GoldButton>Read More</GoldButton>*/}
                                {/*</CardContent>*/}
                            </Card>
                        </Grid>
                    )
                })}
            </Grid>
        </Box>
    );
};

PromotionContainerBlack.propTypes = PromotionContainerTemplateProps;

export default PromotionContainerBlack;




