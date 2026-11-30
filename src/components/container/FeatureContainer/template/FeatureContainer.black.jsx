import { Box, Grid, Typography } from "@mui/material";
import { FeatureContainerTemplateProps } from "../FeatureContainer.type.js";
import DeliveryIcon from "../../../delivary-icon/DeliveryIcon.jsx";

const FeatureContainerBlack = ({ features = [] }) => {
    if (!features.length) {
        return null;
    }

    const cols = features.length;
    const mdSpan = cols === 5 ? 2.4 : cols > 0 ? Math.max(1, 12 / cols) : 2.4;

    return (
        <Box
            component="section"
            sx={{
                borderTop: "1px solid",
                borderBottom: "1px solid",
                borderColor: "#D4AF37",
                backgroundColor: "action.hover",
                marginTop: "2rem",
            }}
        >
            <Box sx={{ width: "100%" }}>
                <Grid container>
                    {features.map((feature, index) => {
                        const { title, description, icon, iconSrc } = feature;
                        return (
                            <Grid
                                item
                                xs={12}
                                md={mdSpan}
                                key={feature.key || feature.title || index}
                                sx={{
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    borderRight: {
                                        md:
                                            index !== features.length - 1
                                                ? "1px solid"
                                                : "none",
                                    },
                                    borderBottom: {
                                        xs:
                                            index !== features.length - 1
                                                ? "1px solid"
                                                : "none",
                                        md: "none",
                                    },
                                    borderColor: "#D4AF37",
                                }}
                            >
                                <Box
                                    sx={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: { xs: 2, md: 1.5, lg: 2 },
                                        py: { xs: 2.5, md: 3 },
                                        px: { xs: 2, sm: 3, md: 1.5, lg: 2.5 },
                                        justifyContent: {
                                            xs: "center",
                                        },
                                        width: "100%",
                                    }}
                                >
                                    <Box
                                        sx={{
                                            color: "goldenrod",
                                            display: "flex",
                                            alignItems: "center",
                                            flexShrink: 0,
                                        }}
                                    >
                                        <DeliveryIcon
                                            iconType={icon}
                                            iconSrc={iconSrc}
                                            iconColor="#dfb76c"
                                        />
                                    </Box>

                                    <Box sx={{ minWidth: 0 }}>
                                        <Typography
                                            sx={{
                                                fontSize: "0.95rem",
                                                fontWeight: 600,
                                                letterSpacing: 0.5,
                                                color: "#dfb76c",
                                                mb: 0.3,
                                            }}
                                        >
                                            {title}
                                        </Typography>

                                        <Typography
                                            sx={{
                                                fontSize: "0.8rem",
                                                color: "rgba(255, 255, 255, 0.7)",
                                                lineHeight: 1.4,
                                            }}
                                        >
                                            {description}
                                        </Typography>
                                    </Box>
                                </Box>
                            </Grid>
                        );
                    })}
                </Grid>
            </Box>
        </Box>
    );
};

FeatureContainerBlack.propTypes = FeatureContainerTemplateProps;

export default FeatureContainerBlack;
