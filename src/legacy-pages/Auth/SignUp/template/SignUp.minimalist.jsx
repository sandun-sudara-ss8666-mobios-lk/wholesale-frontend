/* eslint-disable react/prop-types */
import { useCallback, useState } from "react";
import { useNavigate, Link as RouterLink } from "@/lib/router";
import {
    alpha,
    Box,
    Button,
    Chip,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Grid,
    IconButton,
    Paper,
    Typography,
} from "@mui/material";
import {
    EmailOutlined,
    LockOutlined,
    PersonOutline,
    PhoneOutlined,
    SpaOutlined,
    Visibility,
    VisibilityOff,
} from "@mui/icons-material";
import LoadingSpinner from "../../../../components/loading-animation/LoadingSpinner.jsx";
import defaultMinimalistBanner from "../../../../assets/BannerMinimalist.jpg";
import CaptchaComponent from "../../components/Captcha.jsx";
import { buildTypographySxFromSettings } from "../../../../utils/typographySettings.js";

const SignUpMinimalist = ({
    register,
    handleSubmit,
    errors,
    formRef,
    resetCaptcha,
    isSubmitting,
    showPassword,
    showConfirmPassword,
    togglePasswordVisibility,
    toggleConfirmPasswordVisibility,

    templateLoading,
    headerComponent,
    heroComponent,
    actionComponent,
    buttonComponent,
    linksComponent,
    inputsByName,

    title,
    subtitle,
    termsLabel,
    buttonText,
    loginTextLabel,
    backHomeLabel,
    themeConfig,
    titleTypographySx,
    subtitleTypographySx,
    brandName,

    loginUrl,
    homeUrl,
    openModal,
    handleCloseModal,
    onSubmit,
    getHeroImageUrl,
}) => {
    const [imageError, setImageError] = useState(false);
    const navigate = useNavigate();

    const palette = themeConfig?.palette || themeConfig?.selectedPalette || {};

    const primaryColor =
        palette?.primary ||
        themeConfig?.colors?.primary?.main ||
        "#C48464";

    const secondaryColor =
        palette?.secondary ||
        themeConfig?.colors?.secondary?.main ||
        themeConfig?.colors?.primary?.lighter ||
        "#F6EFE9";

    const accentColor =
        palette?.accent ||
        themeConfig?.colors?.accent?.main ||
        themeConfig?.colors?.text?.primary ||
        "#2A211B";

    const pageBg =
        palette?.background ||
        themeConfig?.colors?.background?.default ||
        "#FAF7F2";

    const cardBg =
        themeConfig?.custom?.card?.bg ||
        palette?.cardBg ||
        "#FAF7F2";

    const textPrimary =
        palette?.accent ||
        themeConfig?.colors?.text?.primary ||
        "#1F1B18";

    const textSecondary =
        palette?.textSecondary ||
        themeConfig?.colors?.text?.secondary ||
        "#7A6C62";

    const borderColor =
        palette?.border ||
        themeConfig?.colors?.border ||
        themeConfig?.custom?.card?.border ||
        "rgba(226, 218, 208, 0.7)";

    const buttonBg =
        themeConfig?.custom?.button?.primaryBg ||
        themeConfig?.mainButtonColor?.background ||
        "#1A1512";

    const buttonTextColor =
        themeConfig?.custom?.button?.primaryText ||
        themeConfig?.mainButtonColor?.color ||
        "#FFFFFF";

    const buttonRadius =
        themeConfig?.custom?.button?.borderRadius ||
        "28px";

    const primaryFont =
        themeConfig?.fonts?.primary ||
        "'Inter', sans-serif";

    const headingFont =
        themeConfig?.fonts?.heading ||
        "'Playfair Display', serif";

    const header1Setting = themeConfig?.fontSettings?.header1 || themeConfig?.fonts?.header1;
    const header2Setting = themeConfig?.fontSettings?.header2 || themeConfig?.fonts?.header2;
    const header3Setting = themeConfig?.fontSettings?.header3 || themeConfig?.fonts?.header3;

    const computedTitleSx = buildTypographySxFromSettings(header1Setting, {
        fallbackColor: textPrimary,
        fallbackSize: "2.1rem",
        fallbackWeight: 600,
        extra: {
            fontFamily: headingFont,
            letterSpacing: "-0.01em",
            mb: 1,
            ...(titleTypographySx || {}),
        },
    });

    const header2Sx = buildTypographySxFromSettings(header2Setting, {
        fallbackColor: "#3A2E27",
        fallbackSize: "0.78rem",
        fallbackWeight: 600,
        extra: {
            fontFamily: primaryFont,
            letterSpacing: "0.06em",
            textTransform: "uppercase",
            display: "block",
            mb: 0.6,
        },
    });

    const computedSubtitleSx = buildTypographySxFromSettings(header3Setting, {
        fallbackColor: textSecondary,
        fallbackSize: "0.92rem",
        fallbackWeight: 400,
        extra: {
            fontFamily: primaryFont,
            lineHeight: 1.6,
            ...(subtitleTypographySx || {}),
        },
    });

    const handleImageError = useCallback(() => {
        setImageError(true);
    }, []);

    if (templateLoading) {
        return <LoadingSpinner />;
    }

    const heroImageSrc = !imageError && getHeroImageUrl ? getHeroImageUrl() : defaultMinimalistBanner;
    // const heroPosition = heroComponent?.props?.position || "left";

    return (
        <Box
            sx={{
                minHeight: "100vh",
                width: "100%",
                backgroundColor: pageBg,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                p: { xs: 2, sm: 3, md: 4 },
                boxSizing: "border-box",
            }}
        >
            <Paper
                elevation={0}
                sx={{
                    width: "100%",
                    maxWidth: "1140px",
                    position: "relative",
                    overflow: "hidden",
                    borderRadius: "32px",
                    border: `1px solid ${borderColor}`,
                    boxShadow: "0 25px 60px -15px rgba(42, 33, 27, 0.12)",
                    bgcolor: cardBg,
                }}
            >
                <Grid container sx={{ minHeight: { xs: "auto", md: "720px" } }}>
                    {/* Hero Column */}
                    <Grid
                        item
                        xs={12}
                        md={5}
                        sx={{
                            display: { xs: "none", md: "flex" },
                            flexDirection: "column",
                            justifyContent: "space-between",
                            p: 5,
                            position: "relative",
                            overflow: "hidden",
                            backgroundImage: `linear-gradient(180deg, rgba(26, 21, 18, 0.3) 0%, rgba(26, 21, 18, 0.75) 100%), url(${JSON.stringify(heroImageSrc)})`,
                            backgroundSize: "cover",
                            backgroundPosition: "center 25%",
                            borderRadius: { md: "30px 0 0 30px" },
                            color: "#FFFFFF",
                            order: 1,
                        }}
                    >
                    </Grid>

                    {/* Form Column */}
                    <Grid
                        item
                        xs={12}
                        md={7}
                        sx={{
                            p: { xs: 3.5, sm: 5, md: 6 },
                            display: "flex",
                            flexDirection: "column",
                            justifyContent: "center",
                            bgcolor: cardBg,
                            order: 2,
                        }}
                    >
                        <Box sx={{ maxWidth: 520, mx: "auto", width: "100%" }}>
                            {/* Header Titles */}
                            <Box sx={{ mb: 3, textAlign: "left" }}>
                                <Typography
                                    variant="h4"
                                    sx={{
                                        fontFamily: headingFont,
                                        fontWeight: 600,
                                        fontSize: { xs: "1.75rem", sm: "2.1rem" },
                                        color: textPrimary,
                                        letterSpacing: "-0.01em",
                                        mb: 0.8,
                                        ...computedTitleSx,
                                    }}
                                >
                                    {title || headerComponent?.props?.title || "Create Your Account"}
                                </Typography>

                                <Typography
                                    variant="body2"
                                    sx={{
                                        color: textSecondary,
                                        fontSize: "0.92rem",
                                        lineHeight: 1.5,
                                        fontFamily: primaryFont,
                                        ...computedSubtitleSx,
                                    }}
                                >
                                    {subtitle || headerComponent?.props?.subTitle || "Enter your information below to register your store on the platform."}
                                </Typography>
                            </Box>

                            {/* Form */}
                            <form onSubmit={handleSubmit(onSubmit)}>
                                {/* Name Fields (First Name & Last Name) */}
                                <Box sx={{ mb: 1.8 }}>
                                    <Grid container spacing={1.5}>
                                        <Grid item xs={12} sm={6}>
                                            <Typography
                                                variant="caption"
                                                sx={header2Sx}
                                            >
                                                {inputsByName?.firstName?.props?.label || "First Name"}
                                            </Typography>
                                            <Box
                                                sx={{
                                                    display: "flex",
                                                    alignItems: "center",
                                                    background: "#FFFFFF",
                                                    borderRadius: "16px",
                                                    border: `1.5px solid ${(errors?.f_name || errors?.firstName) ? "#EF4444" : borderColor}`,
                                                    px: 2,
                                                    py: 0.6,
                                                    transition: "all 0.25s ease",
                                                    "&:focus-within": {
                                                        borderColor: primaryColor,
                                                        boxShadow: `0 0 0 4px ${alpha(primaryColor, 0.12)}`,
                                                    },
                                                }}
                                            >
                                                <PersonOutline sx={{ color: "#9E8E84", mr: 1.2, fontSize: 20 }} />
                                                <input
                                                    placeholder={inputsByName?.firstName?.props?.placeholder || "First Name"}
                                                    type="text"
                                                    {...register("f_name")}
                                                    style={{
                                                        width: "100%",
                                                        border: "none",
                                                        outline: "none",
                                                        background: "transparent",
                                                        fontSize: "0.92rem",
                                                        color: textPrimary,
                                                        padding: "8px 0",
                                                        fontFamily: "inherit",
                                                    }}
                                                />
                                            </Box>
                                            {(errors?.f_name || errors?.firstName) && (
                                                <Typography variant="caption" sx={{ color: "#EF4444", fontSize: "0.74rem", fontWeight: 500, mt: 0.5, display: "block" }}>
                                                    {(errors.f_name || errors.firstName).message}
                                                </Typography>
                                            )}
                                        </Grid>

                                        <Grid item xs={12} sm={6}>
                                            <Typography
                                                variant="caption"
                                                sx={header2Sx}
                                            >
                                                {inputsByName?.lastName?.props?.label || "Last Name"}
                                            </Typography>
                                            <Box
                                                sx={{
                                                    display: "flex",
                                                    alignItems: "center",
                                                    background: "#FFFFFF",
                                                    borderRadius: "16px",
                                                    border: `1.5px solid ${(errors?.l_name || errors?.lastName) ? "#EF4444" : borderColor}`,
                                                    px: 2,
                                                    py: 0.6,
                                                    transition: "all 0.25s ease",
                                                    "&:focus-within": {
                                                        borderColor: primaryColor,
                                                        boxShadow: `0 0 0 4px ${alpha(primaryColor, 0.12)}`,
                                                    },
                                                }}
                                            >
                                                <PersonOutline sx={{ color: "#9E8E84", mr: 1.2, fontSize: 20 }} />
                                                <input
                                                    placeholder={inputsByName?.lastName?.props?.placeholder || "Last Name"}
                                                    type="text"
                                                    {...register("l_name")}
                                                    style={{
                                                        width: "100%",
                                                        border: "none",
                                                        outline: "none",
                                                        background: "transparent",
                                                        fontSize: "0.92rem",
                                                        color: textPrimary,
                                                        padding: "8px 0",
                                                        fontFamily: "inherit",
                                                    }}
                                                />
                                            </Box>
                                            {(errors?.l_name || errors?.lastName) && (
                                                <Typography variant="caption" sx={{ color: "#EF4444", fontSize: "0.74rem", fontWeight: 500, mt: 0.5, display: "block" }}>
                                                    {(errors.l_name || errors.lastName).message}
                                                </Typography>
                                            )}
                                        </Grid>
                                    </Grid>
                                </Box>

                                {/* Contact Fields (Email & Phone) */}
                                <Box sx={{ mb: 1.8 }}>
                                    <Grid container spacing={1.5}>
                                        <Grid item xs={12} sm={6}>
                                            <Typography
                                                variant="caption"
                                                sx={header2Sx}
                                            >
                                                {inputsByName?.email?.props?.label || "Email Address"}
                                            </Typography>
                                            <Box
                                                sx={{
                                                    display: "flex",
                                                    alignItems: "center",
                                                    background: "#FFFFFF",
                                                    borderRadius: "16px",
                                                    border: `1.5px solid ${errors?.email ? "#EF4444" : borderColor}`,
                                                    px: 2,
                                                    py: 0.6,
                                                    transition: "all 0.25s ease",
                                                    "&:focus-within": {
                                                        borderColor: primaryColor,
                                                        boxShadow: `0 0 0 4px ${alpha(primaryColor, 0.12)}`,
                                                    },
                                                }}
                                            >
                                                <EmailOutlined sx={{ color: "#9E8E84", mr: 1.2, fontSize: 20 }} />
                                                <input
                                                    placeholder={inputsByName?.email?.props?.placeholder || "your.email@domain.com"}
                                                    type="email"
                                                    {...register("email")}
                                                    style={{
                                                        width: "100%",
                                                        border: "none",
                                                        outline: "none",
                                                        background: "transparent",
                                                        fontSize: "0.92rem",
                                                        color: textPrimary,
                                                        padding: "8px 0",
                                                        fontFamily: "inherit",
                                                    }}
                                                />
                                            </Box>
                                            {errors?.email && (
                                                <Typography variant="caption" sx={{ color: "#EF4444", fontSize: "0.74rem", fontWeight: 500, mt: 0.5, display: "block" }}>
                                                    {errors.email.message}
                                                </Typography>
                                            )}
                                        </Grid>

                                        <Grid item xs={12} sm={6}>
                                            <Typography
                                                variant="caption"
                                                sx={header2Sx}
                                            >
                                                {inputsByName?.phone?.props?.label || "Phone Number"}
                                            </Typography>
                                            <Box
                                                sx={{
                                                    display: "flex",
                                                    alignItems: "center",
                                                    background: "#FFFFFF",
                                                    borderRadius: "16px",
                                                    border: `1.5px solid ${errors?.phone ? "#EF4444" : borderColor}`,
                                                    px: 2,
                                                    py: 0.6,
                                                    transition: "all 0.25s ease",
                                                    "&:focus-within": {
                                                        borderColor: primaryColor,
                                                        boxShadow: `0 0 0 4px ${alpha(primaryColor, 0.12)}`,
                                                    },
                                                }}
                                            >
                                                <PhoneOutlined sx={{ color: "#9E8E84", mr: 1.2, fontSize: 20 }} />
                                                <input
                                                    placeholder={inputsByName?.phone?.props?.placeholder || "Enter phone number"}
                                                    type="tel"
                                                    {...register("phone")}
                                                    style={{
                                                        width: "100%",
                                                        border: "none",
                                                        outline: "none",
                                                        background: "transparent",
                                                        fontSize: "0.92rem",
                                                        color: textPrimary,
                                                        padding: "8px 0",
                                                        fontFamily: "inherit",
                                                    }}
                                                />
                                            </Box>
                                            {errors?.phone && (
                                                <Typography variant="caption" sx={{ color: "#EF4444", fontSize: "0.74rem", fontWeight: 500, mt: 0.5, display: "block" }}>
                                                    {errors.phone.message}
                                                </Typography>
                                            )}
                                        </Grid>
                                    </Grid>
                                </Box>

                                {/* Password & Confirm Password */}
                                <Box sx={{ mb: 1.8 }}>
                                    <Grid container spacing={1.5}>
                                        <Grid item xs={12} sm={6}>
                                            <Typography
                                                variant="caption"
                                                sx={header2Sx}
                                            >
                                                {inputsByName?.password?.props?.label || "Password"}
                                            </Typography>
                                            <Box
                                                sx={{
                                                    display: "flex",
                                                    alignItems: "center",
                                                    background: "#FFFFFF",
                                                    borderRadius: "16px",
                                                    border: `1.5px solid ${errors?.password ? "#EF4444" : borderColor}`,
                                                    px: 2,
                                                    py: 0.6,
                                                    transition: "all 0.25s ease",
                                                    "&:focus-within": {
                                                        borderColor: primaryColor,
                                                        boxShadow: `0 0 0 4px ${alpha(primaryColor, 0.12)}`,
                                                    },
                                                }}
                                            >
                                                <LockOutlined sx={{ color: "#9E8E84", mr: 1.2, fontSize: 20 }} />
                                                <input
                                                    placeholder={inputsByName?.password?.props?.placeholder || "••••••••"}
                                                    type={showPassword ? "text" : "password"}
                                                    {...register("password")}
                                                    style={{
                                                        width: "100%",
                                                        border: "none",
                                                        outline: "none",
                                                        background: "transparent",
                                                        fontSize: "0.92rem",
                                                        color: textPrimary,
                                                        padding: "8px 0",
                                                        fontFamily: "inherit",
                                                    }}
                                                />
                                                <IconButton size="small" onClick={togglePasswordVisibility} sx={{ color: "#9E8E84" }}>
                                                    {showPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                                                </IconButton>
                                            </Box>
                                            {errors?.password && (
                                                <Typography variant="caption" sx={{ color: "#EF4444", fontSize: "0.74rem", fontWeight: 500, mt: 0.5, display: "block" }}>
                                                    {errors.password.message}
                                                </Typography>
                                            )}
                                        </Grid>

                                        <Grid item xs={12} sm={6}>
                                            <Typography
                                                variant="caption"
                                                sx={header2Sx}
                                            >
                                                {inputsByName?.confirmPassword?.props?.label || "Confirm Password"}
                                            </Typography>
                                            <Box
                                                sx={{
                                                    display: "flex",
                                                    alignItems: "center",
                                                    background: "#FFFFFF",
                                                    borderRadius: "16px",
                                                    border: `1.5px solid ${errors?.confirmPassword ? "#EF4444" : borderColor}`,
                                                    px: 2,
                                                    py: 0.6,
                                                    transition: "all 0.25s ease",
                                                    "&:focus-within": {
                                                        borderColor: primaryColor,
                                                        boxShadow: `0 0 0 4px ${alpha(primaryColor, 0.12)}`,
                                                    },
                                                }}
                                            >
                                                <LockOutlined sx={{ color: "#9E8E84", mr: 1.2, fontSize: 20 }} />
                                                <input
                                                    placeholder={inputsByName?.confirmPassword?.props?.placeholder || "Repeat password"}
                                                    type={showConfirmPassword ? "text" : "password"}
                                                    {...register("confirmPassword")}
                                                    style={{
                                                        width: "100%",
                                                        border: "none",
                                                        outline: "none",
                                                        background: "transparent",
                                                        fontSize: "0.92rem",
                                                        color: textPrimary,
                                                        padding: "8px 0",
                                                        fontFamily: "inherit",
                                                    }}
                                                />
                                                <IconButton size="small" onClick={toggleConfirmPasswordVisibility} sx={{ color: "#9E8E84" }}>
                                                    {showConfirmPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                                                </IconButton>
                                            </Box>
                                            {errors?.confirmPassword && (
                                                <Typography variant="caption" sx={{ color: "#EF4444", fontSize: "0.74rem", fontWeight: 500, mt: 0.5, display: "block" }}>
                                                    {errors.confirmPassword.message}
                                                </Typography>
                                            )}
                                        </Grid>
                                    </Grid>
                                </Box>

                                {/* Captcha */}
                                <Box
                                    sx={{
                                        mt: 1,
                                        mb: 1.5,
                                        p: 1.5,
                                        borderRadius: "16px",
                                        background: "#FFFFFF",
                                        border: `1px dashed ${borderColor}`,
                                    }}
                                >
                                    <CaptchaComponent formRef={formRef} resetCaptcha={resetCaptcha} />
                                </Box>

                                {/* Terms Agreement */}
                                <Box sx={{ my: 2 }}>
                                    <Typography
                                        variant="caption"
                                        sx={{
                                            color: "#54463E",
                                            fontSize: "0.82rem",
                                            lineHeight: 1.4,
                                            display: "block",
                                            fontFamily: primaryFont,
                                        }}
                                    >
                                        {termsLabel || "By creating an account, I confirm that I agree to the Terms of Service & Privacy Policy."}
                                    </Typography>
                                </Box>

                                {/* Submit Pill Button */}
                                <Button
                                    fullWidth
                                    variant="contained"
                                    type="submit"
                                    disabled={isSubmitting}
                                    sx={{
                                        bgcolor: buttonBg || "#1A1512",
                                        color: buttonTextColor || "#FFFFFF",
                                        py: 1.4,
                                        borderRadius: buttonRadius || "28px",
                                        fontWeight: 600,
                                        fontSize: "0.95rem",
                                        letterSpacing: "0.04em",
                                        textTransform: "none",
                                        fontFamily: primaryFont,
                                        boxShadow: "none",
                                        transition: "all 0.3s ease",
                                        "&:hover": {
                                            bgcolor: primaryColor,
                                            boxShadow: `0 8px 24px ${alpha(primaryColor, 0.4)}`,
                                            transform: "translateY(-1px)",
                                        },
                                        "&.Mui-disabled": {
                                            bgcolor: "rgba(0, 0, 0, 0.12)",
                                            color: "rgba(0, 0, 0, 0.3)",
                                        },
                                    }}
                                >
                                    {buttonText || buttonComponent?.props?.text || "Create Account"}
                                </Button>

                                {/* Already have an account? Login Link */}
                                <Box sx={{ textAlign: "center", mt: 2.5 }}>
                                    <Typography
                                        variant="body2"
                                        onClick={() => navigate(loginUrl || "/login")}
                                        sx={{
                                            color: textSecondary,
                                            fontSize: "0.88rem",
                                            cursor: "pointer",
                                            fontFamily: primaryFont,
                                            mb: 1,
                                            "&:hover": { color: primaryColor },
                                        }}
                                    >
                                        {loginTextLabel || linksComponent?.props?.loginTextLabel || "Already have an account? Login"}
                                    </Typography>

                                    <Typography
                                        variant="caption"
                                        onClick={() => navigate(homeUrl || "/")}
                                        sx={{
                                            color: "#9E8E84",
                                            fontSize: "0.8rem",
                                            cursor: "pointer",
                                            fontFamily: primaryFont,
                                            "&:hover": { color: accentColor },
                                        }}
                                    >
                                        {backHomeLabel || linksComponent?.props?.backHomeLabel || "Back to Home"}
                                    </Typography>
                                </Box>
                            </form>
                        </Box>
                    </Grid>
                </Grid>
            </Paper>

            {/* Modal for terms/privacy */}
            <Dialog
                open={Boolean(openModal)}
                onClose={handleCloseModal}
                PaperProps={{ sx: { borderRadius: "20px", p: 1 } }}
            >
                <DialogTitle sx={{ fontWeight: 700, fontFamily: headingFont }}>Terms and Conditions</DialogTitle>
                <DialogContent dividers>
                    <Typography variant="body2" sx={{ color: "text.secondary", lineHeight: 1.6, fontFamily: primaryFont }}>
                        {termsLabel || "By creating an account, you agree to our Terms of Service, Privacy Policy, and store policies."}
                    </Typography>
                </DialogContent>
                <DialogActions sx={{ justifyContent: "space-between", px: 3, py: 1.5 }}>
                    <Button
                        component={RouterLink}
                        to="/terms-and-conditions"
                        target="_blank"
                        rel="noopener noreferrer"
                        variant="text"
                        size="small"
                        sx={{
                            color: primaryColor,
                            textTransform: "none",
                        }}
                    >
                        View Full Terms
                    </Button>
                    <Button
                        onClick={handleCloseModal}
                        variant="contained"
                        sx={{
                            borderRadius: "20px",
                            bgcolor: primaryColor,
                            color: "#FFFFFF",
                            textTransform: "none",
                            "&:hover": { bgcolor: primaryColor },
                        }}
                    >
                        Close
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default SignUpMinimalist;
