/* eslint-disable react/prop-types */
import { useCallback, useState } from "react";
import { Box, Typography } from "@mui/material";

import LoadingSpinner from "../../../../components/loading-animation/LoadingSpinner.jsx";
import mountainHeroFallback from "../../../../assets/mountain_hero.jpg";
import { DEFAULT_BANNER_IMAGE, toImageSrc } from "../../../../utils/mediaUtils.js";

const LoginClassic = ({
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

    const heroImageSrc = !imageError && getHeroImageUrl()
        ? toImageSrc(getHeroImageUrl(), DEFAULT_BANNER_IMAGE)
        : toImageSrc(mountainHeroFallback, DEFAULT_BANNER_IMAGE);
    const heroPosition = heroComponent?.props?.position || "right";

    return (
        <Box
            sx={{
                minHeight: "100vh",
                width: "100%",
                backgroundColor: "#1E1715",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                p: { xs: 2, sm: 3, md: 4 },
                boxSizing: "border-box",
            }}
        >
            {/* Centered White Card Container */}
            <Box
                sx={{
                    width: "100%",
                    maxWidth: "880px",
                    backgroundColor: themeConfig?.colors?.background?.paper || "#FFFFFF",
                    borderRadius: { xs: "24px", md: "32px" },
                    boxShadow: "0 25px 60px rgba(0, 0, 0, 0.55)",
                    overflow: "hidden",
                    p: { xs: 2, sm: 2.5, md: 3 },
                    display: "flex",
                    flexDirection: heroPosition === "left"
                        ? { xs: "column-reverse", md: "row-reverse" }
                        : { xs: "column", md: "row" },
                    alignItems: "stretch",
                    gap: { xs: 2.5, md: 3 },
                }}
            >
                {/* Form Column - Generated dynamically via renderFormComponent from API */}
                <Box
                    sx={{
                        flex: 1.1,
                        p: { xs: 1, sm: 2, md: "20px 24px" },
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
                            maxWidth: "380px",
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

                {/* Hero Image Column - Perfectly centered with symmetric padding */}
                <Box
                    sx={{
                        flex: 1,
                        display: { xs: "none", md: "flex" },
                        alignItems: "stretch",
                        justifyContent: "center",
                    }}
                >
                    <Box
                        sx={{
                            width: "100%",
                            height: "100%",
                            minHeight: { xs: "320px", md: "520px" },
                            borderRadius: "24px",
                            overflow: "hidden",
                            position: "relative",
                            boxShadow: "0 10px 30px rgba(0, 0, 0, 0.12)",
                            backgroundColor: "#F3F4F6",
                        }}
                    >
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
                            }}
                        />
                    </Box>
                </Box>
            </Box>
        </Box>
    );
};

export default LoginClassic;
