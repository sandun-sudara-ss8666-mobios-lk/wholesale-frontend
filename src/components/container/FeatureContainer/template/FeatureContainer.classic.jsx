import React from "react";
import { Box, Container, Grid, Typography } from "@mui/material";
import {
    LocalShipping,
    Security,
    Support,
    Payment,
    Star,
    HeadsetMic,
    CreditCard,
    VerifiedUser,
} from "@mui/icons-material";
import { FeatureContainerTemplateProps } from "../FeatureContainer.type.js";
import { useThemeConfig } from "../../../../context/themeHooks.js";

const iconMap = {
    LocalShipping,
    Security,
    Support,
    Payment,
    Star,
    HeadsetMic,
    CreditCard,
    VerifiedUser,
};

const DEFAULT_FEATURES = [
    {
        title: "Fast Shipping",
        description: "Experience Lightning-Fast Shipping Of All Your Orders",
        icon: "LocalShipping",
    },
    {
        title: "Quality Products",
        description: "We Believe In Offering Nothing But The Best",
        icon: "Security",
    },
    {
        title: "Online Support",
        description: "24/7 Customer Support To Assist You",
        icon: "Support",
    },
    {
        title: "Secure Payment",
        description: "Safe With State-Of-The-Art Encryption As Well As Secure Payment",
        icon: "Payment",
    },
];

const FeatureContainerClassic = ({ features = [] }) => {
    const { themeConfig } = useThemeConfig();
    const palette = themeConfig?.palette || themeConfig?.selectedPalette;
    const primaryColor = palette?.primary || themeConfig?.colors?.primary?.main || "#C2410C";
    const secondaryColor = palette?.secondary || themeConfig?.colors?.secondary?.main || "#FFF7ED";

    const safeFeatures = Array.isArray(features) && features.length > 0 ? features : DEFAULT_FEATURES;
    const cols = safeFeatures.length;
    const mdSpan = cols === 5 ? 2.4 : cols > 0 ? Math.max(1, 12 / cols) : 2.4;

    return (
        <Box
            component="section"
            sx={{
                width: "100%",
                bgcolor: "#FFFFFF",
                border: "1px solid #E2E8F0",
                borderRadius: "14px",
                py: { xs: 2.5, md: 3 },
                px: { xs: 2, sm: 3, md: 2, lg: 3 },
                my: { xs: 2, md: 3 },
                boxShadow: "0 2px 12px rgba(15, 23, 42, 0.04)",
            }}
        >
            <Container maxWidth="xl" disableGutters>
                <Grid container spacing={{ xs: 2.5, sm: 2, md: 1.5, lg: 2 }} alignItems="center">
                    {safeFeatures.map((feature, index) => {
                        const IconComponent = iconMap[feature.icon] || iconMap.LocalShipping;

                        return (
                            <Grid
                                item
                                xs={12}
                                sm={6}
                                md={mdSpan}
                                key={feature.key || feature.title || index}
                                sx={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: { xs: 2, md: 1.5, lg: 2 },
                                    px: { xs: 1, sm: 2, md: 1.25, lg: 2 },
                                    borderRight: {
                                        sm: index % 2 === 0 && index < safeFeatures.length - 1 ? "1px solid #EEF2F6" : "none",
                                        md: index < safeFeatures.length - 1 ? "1px solid #EEF2F6" : "none",
                                    },
                                }}
                            >
                                <Box
                                    sx={{
                                        width: 52,
                                        height: 52,
                                        borderRadius: "10px",
                                        bgcolor: secondaryColor || `${primaryColor}14`,
                                        color: primaryColor,
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        flexShrink: 0,
                                        transition: "transform 0.2s ease, box-shadow 0.2s ease",
                                        "&:hover": {
                                            transform: "scale(1.05)",
                                        },
                                    }}
                                >
                                    {feature.iconSrc ? (
                                        <img
                                            src={feature.iconSrc}
                                            alt={feature.title}
                                            onError={(e) => {
                                                e.currentTarget.onerror = null;
                                                e.currentTarget.style.display = "none";
                                            }}
                                            style={{ width: 28, height: 28, objectFit: "contain" }}
                                        />
                                    ) : (
                                        <IconComponent sx={{ fontSize: 26, color: primaryColor }} />
                                    )}
                                </Box>

                                <Box sx={{ minWidth: 0, flex: 1 }}>
                                    <Typography
                                        variant="subtitle2"
                                        sx={{
                                            fontWeight: 800,
                                            color: "#0F172A",
                                            fontSize: "0.95rem",
                                            lineHeight: 1.25,
                                            mb: 0.3,
                                        }}
                                    >
                                        {feature.title}
                                    </Typography>
                                    <Typography
                                        variant="caption"
                                        sx={{
                                            color: "#64748B",
                                            fontSize: "0.78rem",
                                            lineHeight: 1.35,
                                            display: "block",
                                            maxWidth: "100%",
                                        }}
                                    >
                                        {feature.description}
                                    </Typography>
                                </Box>
                            </Grid>
                        );
                    })}
                </Grid>
            </Container>
        </Box>
    );
};

FeatureContainerClassic.propTypes = FeatureContainerTemplateProps;

export default FeatureContainerClassic;
