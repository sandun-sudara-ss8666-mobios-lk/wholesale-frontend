/* eslint-disable react/prop-types */
import { useCallback, useState } from "react";
import {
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
import mountainHeroFallback from "../../../../assets/mountain_hero.jpg";
import { DEFAULT_BANNER_IMAGE, toImageSrc } from "../../../../utils/mediaUtils.js";

const SignUpClassic = ({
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
            {/* Centered White Card */}
            <Box
                sx={{
                    width: "100%",
                    maxWidth: "960px",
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
                        flex: 1.25,
                        p: { xs: 1, sm: 2, md: "16px 20px" },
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
                        <Dialog open={Boolean(openModal)} onClose={handleCloseModal} maxWidth="sm" fullWidth>
                            <DialogTitle sx={{ fontFamily: themeConfig?.fonts?.header1?.fontFamily || "'Playfair Display', Georgia, serif", color: themeConfig?.colors?.primary?.main || "#8A2803" }}>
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
                                    personal details in compliance with our data protection policy.
                                </Typography>
                            </DialogContent>
                            <DialogActions sx={{ justifyContent: "space-between", px: 3, pb: 2 }}>
                                <Button
                                    component={RouterLink}
                                    to="/terms-and-conditions"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    variant="text"
                                    size="small"
                                    sx={{
                                        color: themeConfig?.colors?.primary?.main || "#DC2626",
                                        textTransform: "none",
                                    }}
                                >
                                    Full Terms &amp; Conditions
                                </Button>
                                <Button
                                    onClick={handleCloseModal}
                                    variant="contained"
                                    sx={{
                                        backgroundColor: themeConfig?.colors?.primary?.main || "#DC2626",
                                        "&:hover": { backgroundColor: themeConfig?.colors?.primary?.dark || "#B91C1C" },
                                        borderRadius: themeConfig?.custom?.button?.borderRadius || "8px",
                                        textTransform: "none",
                                    }}
                                >
                                    I Understand
                                </Button>
                            </DialogActions>
                        </Dialog>
                    </Box>

                    {/* Links Component (outside form) */}
                    {templateComponents.map((template, index) => {
                        if (template?.type === "links") return renderFormComponent(template, index);
                        return null;
                    })}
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
                            alt="Sign Up Hero"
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

export default SignUpClassic;
