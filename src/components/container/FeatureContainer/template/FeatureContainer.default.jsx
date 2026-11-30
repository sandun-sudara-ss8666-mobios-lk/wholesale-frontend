import { Box, Grid, Typography } from "@mui/material";
import { FeatureContainerTemplateProps } from "../FeatureContainer.type.js";
import DeliveryIcon from "../../../delivary-icon/DeliveryIcon.jsx";
import { useThemeConfig } from "../../../../context/themeHooks.js";

const FeatureContainerDefault = ({ title, features = [] }) => {
    const { themeConfig } = useThemeConfig();

    if (!features || !features.length) {
        return null;
    }

    const cols = features.length;
    const mdSpan = cols === 5 ? 2.4 : cols > 0 ? Math.max(2, 12 / cols) : 2.4;

    return (
        <Box
            component="section"
            sx={{
                width: "100%",
                display: "flex",
                justifyContent: "center",
                py: { xs: 2.5, md: 3.5 },
                px: { xs: 2, sm: 3, md: 5 },
            }}
        >
            <Grid
                container
                spacing={{ xs: 2.5, md: 3 }}
                justifyContent="center"
                alignItems="flex-start"
                sx={{ maxWidth: "1400px" }}
            >
                {features.map((category, idx) => {
                    const { title, description, icon, iconSrc } = category;
                    return (
                        <Grid
                            item
                            xs={12}
                            sm={cols >= 4 ? 6 : 12}
                            md={mdSpan}
                            key={category.key || category.title || idx}
                            sx={{
                                display: "flex",
                                justifyContent: "center",
                                alignItems: "flex-start",
                            }}
                        >
                            <Box
                                sx={{
                                    display: "flex",
                                    flexDirection: "column",
                                    alignItems: "center",
                                    textAlign: "center",
                                    width: "100%",
                                    maxWidth: "200px",
                                }}
                            >
                                <Box
                                    sx={{
                                        width: { xs: "110px", md: "130px" },
                                        height: { xs: "110px", md: "130px" },
                                        borderRadius: "50%",
                                        bgcolor: themeConfig?.colors?.primary?.lighter || "rgba(0,0,0,0.04)",
                                        display: "flex",
                                        justifyContent: "center",
                                        alignItems: "center",
                                        mb: 1.5,
                                        flexShrink: 0,
                                    }}
                                >
                                    <DeliveryIcon
                                        iconType={icon}
                                        iconSrc={iconSrc}
                                        iconColor={themeConfig?.colors?.text?.secondary}
                                    />
                                </Box>

                                <Box sx={{ width: "100%", textAlign: "center" }}>
                                    <Typography
                                        color={themeConfig?.colors?.text?.secondary}
                                        sx={{
                                            fontWeight: 600,
                                            fontSize: "16px",
                                            lineHeight: 1.3,
                                            minHeight: "44px",
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            textAlign: "center",
                                            mb: 0.5,
                                            width: "100%",
                                        }}
                                    >
                                        {title}
                                    </Typography>
                                    <Typography
                                        variant="subtitle1"
                                        fontWeight={500}
                                        color={themeConfig?.colors?.text?.secondary}
                                        sx={{
                                            fontSize: "12px",
                                            lineHeight: 1.45,
                                            textAlign: "center",
                                            width: "100%",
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
    );
};

FeatureContainerDefault.propTypes = FeatureContainerTemplateProps;

export default FeatureContainerDefault;

