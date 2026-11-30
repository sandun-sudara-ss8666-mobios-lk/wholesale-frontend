import React from "react";
import { alpha, Box, Grid, Skeleton, Typography } from "@mui/material";
import { PromotionContainerTemplateProps } from "../PromotionContainer.type.js";
import { useThemeConfig } from "../../../../context/themeHooks.js";

const PromotionContainerModern = ({ title, promotions = [] }) => {
    const { themeConfig } = useThemeConfig();
    const palette = themeConfig?.palette || themeConfig?.selectedPalette;
    const primaryColor = palette?.primary || themeConfig?.colors?.primary?.main || "#0EA5E9";
    const accentColor = palette?.accent || themeConfig?.colors?.accent?.main || "#0369A1";

    if (!promotions || promotions.length === 0) return null;

    return (
        <Box
            sx={{
                mb: { xs: 3.5, md: 5 },
                borderRadius: "24px",
                border: "1.5px solid rgba(226, 232, 240, 0.85)",
                boxShadow: "0 10px 30px -10px rgba(15, 23, 42, 0.05)",
                bgcolor: "#FFFFFF",
                p: { xs: 2, sm: 3 },
            }}
        >
            {title && (
                <Box
                    sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1.2,
                        mb: 2.5,
                        pb: 1.5,
                        borderBottom: "1.5px solid rgba(226, 232, 240, 0.7)",
                    }}
                >
                    <Box
                        sx={{
                            width: 6,
                            height: 24,
                            borderRadius: "4px",
                            background: `linear-gradient(180deg, ${primaryColor} 0%, ${accentColor} 100%)`,
                        }}
                    />
                    <Typography
                        variant="h5"
                        sx={{
                            fontWeight: 900,
                            letterSpacing: "-0.02em",
                            color: "#0F172A",
                            fontSize: { xs: "1.25rem", sm: "1.5rem" },
                        }}
                    >
                        {title}
                    </Typography>
                </Box>
            )}

            <Grid container spacing={{ xs: 2, sm: 2.5 }}>
                {promotions.length === 0
                    ? Array.from({ length: 3 }).map((_, index) => (
                        <Grid key={`promotion-skeleton-${index}`} item xs={12} sm={6} md={4}>
                            <Skeleton
                                variant="rectangular"
                                sx={{
                                    height: { xs: 200, sm: 260 },
                                    borderRadius: "16px",
                                    backgroundColor: "rgba(226, 232, 240, 0.6)",
                                }}
                            />
                        </Grid>
                    ))
                    : promotions.map((promotion, idx) => {
                        const image = promotion.image;
                        return (
                            <Grid key={promotion.id || idx} item xs={12} sm={6} md={promotions.length === 1 ? 12 : promotions.length === 2 ? 6 : 4}>
                                <Box
                                    sx={{
                                        width: "100%",
                                        borderRadius: "18px",
                                        overflow: "hidden",
                                        position: "relative",
                                        cursor: "pointer",
                                        border: "1px solid rgba(226, 232, 240, 0.8)",
                                        boxShadow: "0 4px 16px rgba(0, 0, 0, 0.05)",
                                        transition: "all 0.35s cubic-bezier(0.16, 1, 0.3, 1)",
                                        "&:hover": {
                                            transform: "translateY(-4px)",
                                            boxShadow: `0 16px 32px -8px ${alpha(primaryColor, 0.25)}`,
                                            borderColor: alpha(primaryColor, 0.4),
                                        },
                                    }}
                                >
                                    <Box
                                        component="img"
                                        src={
                                            image?.startsWith("http")
                                                ? image
                                                : `${process.env.NEXT_PUBLIC_BASE_URL}/media/${image}?type=promotion`
                                        }
                                        alt={promotion.title || "Promotion banner"}
                                        sx={{
                                            width: "100%",
                                            height: { xs: 200, sm: 260, md: 300 },
                                            objectFit: "cover",
                                            display: "block",
                                            transition: "transform 0.5s ease",
                                            "&:hover": {
                                                transform: "scale(1.04)",
                                            },
                                        }}
                                    />
                                </Box>
                            </Grid>
                        );
                    })}
            </Grid>
        </Box>
    );
};

PromotionContainerModern.propTypes = PromotionContainerTemplateProps;

export default PromotionContainerModern;
