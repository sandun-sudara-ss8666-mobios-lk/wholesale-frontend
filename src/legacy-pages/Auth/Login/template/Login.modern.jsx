/* eslint-disable react/prop-types */
import { useCallback, useState } from "react";
import { alpha, Box, Typography } from "@mui/material";
import LoadingSpinner from "../../../../components/loading-animation/LoadingSpinner.jsx";
import loginImageFallback from "../../../../assets/loginImage.png";
import { DEFAULT_BANNER_IMAGE, toImageSrc } from "../../../../utils/mediaUtils.js";

const LoginModern = ({
    handleSubmit,
    templateComponents,
    templateLoading,
    templateError,
    onSubmit,
    themeConfig,
    renderFormComponent,
    getHeroImageUrl,
    heroComponent,
}) => {
    const [imageError, setImageError] = useState(false);

    const handleImageError = useCallback(() => {
        setImageError(true);
    }, []);

    if (templateLoading) {
        return <LoadingSpinner />;
    }

    const palette = themeConfig?.palette || themeConfig?.selectedPalette;
    const primaryColor = palette?.primary || themeConfig?.colors?.primary?.main || "#0EA5E9";
    const secondaryColor = palette?.secondary || themeConfig?.colors?.secondary?.main || "#38BDF8";

    const heroImageSrc = !imageError && getHeroImageUrl()
        ? toImageSrc(getHeroImageUrl(), DEFAULT_BANNER_IMAGE)
        : toImageSrc(loginImageFallback, DEFAULT_BANNER_IMAGE);
    const heroPosition = heroComponent?.props?.position || "left";

    return (
        <Box
            sx={{
                minHeight: "100vh",
                width: "100%",
                background: `radial-gradient(circle at 10% 20%, ${alpha(primaryColor, 0.08)} 0%, transparent 40%), radial-gradient(circle at 90% 80%, ${alpha(secondaryColor, 0.07)} 0%, transparent 40%), #F8FAFC`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                p: { xs: 2, sm: 3, md: 4 },
                boxSizing: "border-box",
            }}
        >
            {/* Centered Modern Glass Card */}
            <Box
                sx={{
                    width: "100%",
                    maxWidth: "920px",
                    backgroundColor: "#FFFFFF",
                    borderRadius: "28px",
                    border: `1.5px solid ${alpha(primaryColor, 0.25)}`,
                    boxShadow: `0 30px 60px -15px ${alpha(primaryColor, 0.15)}, 0 0 0 1px rgba(255, 255, 255, 0.8) inset`,
                    overflow: "hidden",
                    p: { xs: 2, sm: 2.5, md: 3 },
                    display: "flex",
                    flexDirection: heroPosition === "right"
                        ? { xs: "column-reverse", md: "row" }
                        : { xs: "column-reverse", md: "row-reverse" },
                    alignItems: "stretch",
                    gap: { xs: 2.5, md: 3 },
                }}
            >
                {/* Form Column */}
                <Box
                    sx={{
                        flex: 1.15,
                        p: { xs: 1.5, sm: 2.5, md: "24px 32px" },
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "center",
                    }}
                >
                    <Box
                        component="form"
                        onSubmit={handleSubmit(onSubmit)}
                        sx={{
                            width: "100%",
                            maxWidth: "400px",
                            mx: "auto",
                        }}
                    >
                        {templateError ? (
                            <Box mb={2}>
                                <Typography variant="body2" color="error.main" textAlign="center">
                                    {templateError}.
                                </Typography>
                            </Box>
                        ) : (
                            templateComponents.map((template, index) => renderFormComponent(template, index))
                        )}
                    </Box>
                </Box>

                {/* Hero Showcase Column */}
                <Box
                    sx={{
                        flex: 1,
                        display: { xs: "none", md: "flex" },
                        alignItems: "stretch",
                        justifyContent: "center",
                        position: "relative",
                    }}
                >
                    <Box
                        sx={{
                            width: "100%",
                            height: "100%",
                            minHeight: { xs: "340px", md: "520px" },
                            borderRadius: "24px",
                            overflow: "hidden",
                            position: "relative",
                            boxShadow: `0 14px 35px -8px ${alpha(primaryColor, 0.25)}`,
                            backgroundColor: "#F1F5F9",
                        }}
                    >
                        {/* Ambient Aurora Glow */}
                        <Box
                            sx={{
                                position: "absolute",
                                top: -50,
                                left: -50,
                                width: 180,
                                height: 180,
                                borderRadius: "50%",
                                background: `radial-gradient(circle, ${primaryColor} 0%, transparent 70%)`,
                                filter: "blur(45px)",
                                opacity: 0.6,
                                zIndex: 2,
                                pointerEvents: "none",
                            }}
                        />

                        <Box
                            component="img"
                            src={heroImageSrc}
                            alt="Login Hero"
                            onError={handleImageError}
                            sx={{
                                width: "100%",
                                height: "100%",
                                objectFit: "cover",
                                objectPosition: "center",
                                display: "block",
                                transition: "transform 0.5s ease",
                                "&:hover": { transform: "scale(1.03)" },
                            }}
                        />
                    </Box>
                </Box>
            </Box>
        </Box>
    );
};

export default LoginModern;
