/* eslint-disable react/prop-types */
import { useCallback, useState } from "react";
import {
    alpha,
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Grid,
    Typography,
} from "@mui/material";

import LoadingSpinner from "../../../../components/loading-animation/LoadingSpinner.jsx";
import { Link as RouterLink } from "@/lib/router";
import signUpImageFallback from "../../../../assets/SignupImage.png";
import { DEFAULT_BANNER_IMAGE, toImageSrc } from "../../../../utils/mediaUtils.js";

const SignUpModern = ({
    handleSubmit,
    onSubmit,
    templateLoading,
    templateComponents,
    renderFormComponent,
    getHeroImageUrl,
    openModal,
    handleCloseModal,
    themeConfig,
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
        : toImageSrc(signUpImageFallback, DEFAULT_BANNER_IMAGE);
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
            {/* Centered Modern Card */}
            <Box
                sx={{
                    width: "100%",
                    maxWidth: "980px",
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
                        flex: 1.25,
                        p: { xs: 1.5, sm: 2.5, md: "20px 28px" },
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "center",
                    }}
                >
                    {/* Header Component */}
                    {templateComponents.map((template, index) => {
                        if (template?.type === "Header") return renderFormComponent(template, index);
                        return null;
                    })}

                    {/* SignUp Form */}
                    <Box
                        component="form"
                        onSubmit={handleSubmit(onSubmit)}
                        sx={{
                            width: "100%",
                            maxWidth: "480px",
                            mx: "auto",
                        }}
                    >
                        {/* Dynamic Input Grid */}
                        <Grid container spacing={1.5}>
                            {templateComponents.map((template, index) => {
                                if (template?.type === "Input") return renderFormComponent(template, index);
                                return null;
                            })}
                        </Grid>

                        {/* Other Form Components (Captcha, Action, Button) */}
                        {templateComponents.map((template, index) => {
                            if (template?.type !== "Input" && template?.type !== "Header" && template?.type !== "links") {
                                return renderFormComponent(template, index);
                            }
                            return null;
                        })}

                        {/* Terms & Conditions Dialog Modal */}
                        <Dialog open={Boolean(openModal)} onClose={handleCloseModal} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: "20px" } }}>
                            <DialogTitle sx={{ fontWeight: 800, color: primaryColor }}>
                                Terms &amp; Conditions
                            </DialogTitle>
                            <DialogContent dividers>
                                <Typography paragraph fontSize="14px">
                                    Welcome to {themeConfig?.brandName || "our store"}. Please read these Terms &amp;
                                    Conditions carefully before using our service.
                                </Typography>
                                <Typography paragraph fontSize="14px">
                                    1. <b>Acceptance of Terms.</b> By creating an account and accessing our services, you accept and
                                    agree to be bound by the terms and provisions of this agreement.
                                </Typography>
                                <Typography paragraph fontSize="14px">
                                    2. <b>Privacy &amp; Security.</b> We are committed to safeguarding your account information and
                                    personal details in compliance with our modern data protection policy.
                                </Typography>
                            </DialogContent>
                            <DialogActions sx={{ justifyContent: "space-between", px: 3, pb: 2.5 }}>
                                <Button
                                    component={RouterLink}
                                    to="/terms-and-conditions"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    variant="text"
                                    size="small"
                                    sx={{
                                        color: primaryColor,
                                        fontWeight: 700,
                                        textTransform: "none",
                                    }}
                                >
                                    Complete Terms &amp; Conditions
                                </Button>
                                <Button
                                    onClick={handleCloseModal}
                                    variant="contained"
                                    sx={{
                                        borderRadius: "50px",
                                        px: 3,
                                        fontWeight: 700,
                                        textTransform: "none",
                                        background: `linear-gradient(135deg, ${primaryColor} 0%, ${secondaryColor} 100%)`,
                                    }}
                                >
                                    I Understand
                                </Button>
                            </DialogActions>
                        </Dialog>

                        {/* Links Component */}
                        {templateComponents.map((template, index) => {
                            if (template?.type === "links") return renderFormComponent(template, index);
                            return null;
                        })}
                    </Box>
                </Box>

                {/* Hero Showcase Column */}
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
                            alt="SignUp Hero"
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

export default SignUpModern;
