import { Box, Container, Grid, Typography } from "@mui/material";
import { alpha } from "@mui/material/styles";
import {
    LocalShipping,
    Security,
    Support,
    Payment,
    Star,
    HeadsetMic,
    CreditCard,
    VerifiedUser,
    Spa,
    WorkspacePremium,
} from "@mui/icons-material";
import { useThemeConfig } from "../../../../context/themeHooks.js";
import { FeatureContainerTemplateProps } from "../FeatureContainer.type.js";

const iconMap = {
    LocalShipping,
    Security,
    Support,
    Payment,
    Star,
    HeadsetMic,
    CreditCard,
    VerifiedUser,
    Spa,
    Eco: Spa,
    WorkspacePremium,
};

const DEFAULT_MINIMALIST_FEATURES = [
    {
        title: "Botanical Purity",
        description: "100% pure formulations, free from harsh parabens and synthetic sulfates.",
        icon: "Spa",
    },
    {
        title: "Cold-Pressed Actives",
        description: "Nutrient-dense botanicals gently extracted to preserve bioactive potency.",
        icon: "Eco",
    },
    {
        title: "Conscious Delivery",
        description: "Carbon-neutral priority dispatch in 100% recyclable glass and paper.",
        icon: "LocalShipping",
    },
    {
        title: "Curated Guarantee",
        description: "Dermatologist-tested, cruelty-free, and crafted for sensitive skin types.",
        icon: "WorkspacePremium",
    },
];

const FeatureContainerMinimalist = ({ features = [] }) => {
    const { themeConfig } = useThemeConfig();
    const palette = themeConfig?.palette || themeConfig?.selectedPalette;
    const primaryColor = palette?.primary || themeConfig?.colors?.primary?.main || "#C48464";

    const safeFeatures =
        Array.isArray(features) && features.length > 0
            ? features
            : DEFAULT_MINIMALIST_FEATURES;

    const cols = Math.max(1, safeFeatures.length);
    const mdSpan = cols === 5 ? 2.4 : cols > 0 ? Math.max(1, 12 / cols) : 2.4;

    return (
        <Container
            maxWidth="xl"
            sx={{
                my: { xs: 2.5, md: 3.5 },
                px: { xs: 2, sm: 3, md: 3, lg: 4 },
            }}
        >
            <Box
                sx={{
                    bgcolor: "#FFFFFF",
                    borderRadius: { xs: "18px", md: "24px" },
                    border: "1px solid rgba(226, 218, 208, 0.45)",
                    boxShadow: "0 4px 20px -4px rgba(42, 33, 27, 0.03)",
                    py: { xs: 2, sm: 2.4, md: 2.8 },
                    px: { xs: 2, sm: 2.5, md: 2, lg: 3 },
                }}
            >
                <Grid container spacing={{ xs: 2.5, sm: 2, md: 1.5, lg: 2 }} alignItems="center">
                    {safeFeatures.map((feat, idx) => {
                        const Icon = iconMap[feat.icon] || iconMap.LocalShipping;
                        const isLast = idx === safeFeatures.length - 1;

                        return (
                            <Grid
                                item
                                xs={12}
                                sm={6}
                                md={mdSpan}
                                key={feat.key || feat.title || idx}
                                sx={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: { xs: 1.8, md: 1.25, lg: 1.8 },
                                    pr: { md: isLast ? 0 : 1.5, lg: isLast ? 0 : 2 },
                                    borderRight: {
                                        sm: idx % 2 === 0 && idx < safeFeatures.length - 1 ? "1px solid rgba(226, 218, 208, 0.35)" : "none",
                                        md: isLast ? "none" : "1px solid rgba(226, 218, 208, 0.35)",
                                    },
                                    transition: "transform 0.2s ease",
                                    "&:hover": {
                                        transform: "translateY(-1px)",
                                        "& .feature-icon-box": {
                                            bgcolor: alpha(primaryColor, 0.16),
                                            transform: "scale(1.04)",
                                        },
                                    },
                                }}
                            >
                                {/* Minimal Compact Icon Badge */}
                                <Box
                                    className="feature-icon-box"
                                    sx={{
                                        width: 42,
                                        height: 42,
                                        borderRadius: "12px",
                                        bgcolor: alpha(primaryColor, 0.09),
                                        color: primaryColor,
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        flexShrink: 0,
                                        transition: "all 0.25s ease",
                                    }}
                                >
                                    {feat.iconSrc ? (
                                        <Box
                                            component="img"
                                            src={feat.iconSrc}
                                            alt={feat.title}
                                            onError={(e) => {
                                                e.currentTarget.onerror = null;
                                                e.currentTarget.style.display = "none";
                                            }}
                                            sx={{ width: 22, height: 22, objectFit: "contain" }}
                                        />
                                    ) : (
                                        <Icon sx={{ fontSize: 21 }} />
                                    )}
                                </Box>

                                {/* Compact Text Lockup */}
                                <Box sx={{ minWidth: 0, flex: 1 }}>
                                    <Typography
                                        variant="subtitle2"
                                        sx={{
                                            fontWeight: 700,
                                            fontSize: "0.85rem",
                                            color: "#1A1512",
                                            lineHeight: 1.25,
                                            mb: 0.3,
                                            fontFamily: "'Inter', sans-serif",
                                        }}
                                    >
                                        {feat.title}
                                    </Typography>
                                    <Typography
                                        variant="caption"
                                        sx={{
                                            color: "rgba(26, 21, 18, 0.65)",
                                            fontSize: "0.76rem",
                                            lineHeight: 1.35,
                                            display: "-webkit-box",
                                            WebkitLineClamp: 2,
                                            WebkitBoxOrient: "vertical",
                                            overflow: "hidden",
                                        }}
                                    >
                                        {feat.description}
                                    </Typography>
                                </Box>
                            </Grid>
                        );
                    })}
                </Grid>
            </Box>
        </Container>
    );
};

FeatureContainerMinimalist.displayName = "FeatureContainerMinimalist";
FeatureContainerMinimalist.propTypes = FeatureContainerTemplateProps;

export default FeatureContainerMinimalist;
