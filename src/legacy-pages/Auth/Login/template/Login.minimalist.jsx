/* eslint-disable react/prop-types */
import { useCallback, useState } from "react";
import {
    alpha,
    Box,
    Button,
    Checkbox,
    Chip,
    FormControlLabel,
    Grid,
    IconButton,
    Paper,
    Typography,
} from "@mui/material";
import {
    EmailOutlined,
    LockOutlined,
    SpaOutlined,
    Visibility,
    VisibilityOff,
} from "@mui/icons-material";
import LoadingSpinner from "../../../../components/loading-animation/LoadingSpinner.jsx";
import defaultMinimalistBanner from "../../../../assets/BannerMinimalist.jpg";
import CaptchaComponent from "../../components/Captcha.jsx";
import { buildTypographySxFromSettings } from "../../../../utils/typographySettings.js";

const LoginMinimalist = ({
    register,
    handleSubmit,
    errors,
    showPassword,
    togglePasswordVisibility,
    formRef,
    resetCaptcha,
    remember,
    handleRememberChange,

    templateLoading,
    templateError,
    headerComponent,
    heroComponent,
    actionComponent,
    buttonComponent,
    linksComponent,
    emailInput,
    passwordInput,

    title,
    subtitle,
    loginButtonText,
    rememberMeLabel,
    forgotPasswordLabel,
    registerLabel,
    backHomeLabel,
    themeConfig,
    titleTypographySx,
    subtitleTypographySx,
    brandName,

    navigateToForgotPassword,
    navigateToSignup,
    navigateToHome,

    onSubmit,
    getHeroImageUrl,
}) => {
    const [imageError, setImageError] = useState(false);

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
                    maxWidth: "1080px",
                    position: "relative",
                    overflow: "hidden",
                    borderRadius: "32px",
                    border: `1px solid ${borderColor}`,
                    boxShadow: "0 25px 60px -15px rgba(42, 33, 27, 0.12)",
                    bgcolor: cardBg,
                }}
            >
                <Grid container sx={{ minHeight: { xs: "auto", md: "640px" } }}>
                    {/* Hero Column */}
                    <Grid
                        item
                        xs={12}
                        md={6}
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
                        md={6}
                        sx={{
                            p: { xs: 3.5, sm: 5, md: 6 },
                            display: "flex",
                            flexDirection: "column",
                            justifyContent: "center",
                            bgcolor: cardBg,
                            order: 2,
                        }}
                    >
                        <Box sx={{ maxWidth: 440, mx: "auto", width: "100%" }}>
                            {/* Header Titles */}
                            <Box sx={{ mb: 3.5, textAlign: "left" }}>
                                <Typography
                                    variant="h4"
                                    sx={{
                                        fontFamily: headingFont,
                                        fontWeight: 600,
                                        fontSize: { xs: "1.75rem", sm: "2.1rem" },
                                        color: textPrimary,
                                        letterSpacing: "-0.01em",
                                        mb: 1,
                                        ...computedTitleSx,
                                    }}
                                >
                                    {title || headerComponent?.props?.title || "Welcome Back"}
                                </Typography>

                                <Typography
                                    variant="body2"
                                    sx={{
                                        color: textSecondary,
                                        fontSize: "0.92rem",
                                        lineHeight: 1.6,
                                        fontFamily: primaryFont,
                                        ...computedSubtitleSx,
                                    }}
                                >
                                    {subtitle || headerComponent?.props?.subTitle || "Enter your credentials to access your store management dashboard."}
                                </Typography>
                            </Box>

                            {templateError && (
                                <Typography sx={{ color: "error.main", mb: 2, fontSize: 14 }}>
                                    {templateError}
                                </Typography>
                            )}

                            {/* Form */}
                            <form onSubmit={handleSubmit(onSubmit)}>
                                {/* Email Field */}
                                <Box sx={{ mb: 2.2 }}>
                                    <Typography
                                        variant="caption"
                                        sx={{
                                            fontWeight: 600,
                                            fontSize: "0.78rem",
                                            letterSpacing: "0.06em",
                                            textTransform: "uppercase",
                                            color: "#3A2E27",
                                            display: "block",
                                            mb: 0.8,
                                            ...header2Sx,
                                        }}
                                    >
                                        {emailInput?.props?.label || "Email / Account ID"}
                                    </Typography>

                                    <Box
                                        sx={{
                                            position: "relative",
                                            display: "flex",
                                            alignItems: "center",
                                            background: "#FFFFFF",
                                            borderRadius: "16px",
                                            border: `1.5px solid ${errors?.email ? "#EF4444" : borderColor}`,
                                            transition: "all 0.25s ease",
                                            px: 2,
                                            py: 0.6,
                                            "&:focus-within": {
                                                borderColor: primaryColor,
                                                boxShadow: `0 0 0 4px ${alpha(primaryColor, 0.12)}`,
                                            },
                                        }}
                                    >
                                        <EmailOutlined sx={{ color: "#9E8E84", mr: 1.2, fontSize: 20 }} />
                                        <input
                                            placeholder={emailInput?.props?.placeholder || "your.email@domain.com"}
                                            type="text"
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
                                        <Typography variant="caption" sx={{ color: "#EF4444", mt: 0.5, display: "block", fontWeight: 500 }}>
                                            {errors.email.message}
                                        </Typography>
                                    )}
                                </Box>

                                {/* Password Field */}
                                <Box sx={{ mb: 2.2 }}>
                                    <Typography
                                        variant="caption"
                                        sx={{
                                            fontWeight: 600,
                                            fontSize: "0.78rem",
                                            letterSpacing: "0.06em",
                                            textTransform: "uppercase",
                                            color: "#3A2E27",
                                            display: "block",
                                            mb: 0.8,
                                            ...header2Sx,
                                        }}
                                    >
                                        {passwordInput?.props?.label || "Password"}
                                    </Typography>

                                    <Box
                                        sx={{
                                            position: "relative",
                                            display: "flex",
                                            alignItems: "center",
                                            background: "#FFFFFF",
                                            borderRadius: "16px",
                                            border: `1.5px solid ${errors?.password ? "#EF4444" : borderColor}`,
                                            transition: "all 0.25s ease",
                                            px: 2,
                                            py: 0.6,
                                            "&:focus-within": {
                                                borderColor: primaryColor,
                                                boxShadow: `0 0 0 4px ${alpha(primaryColor, 0.12)}`,
                                            },
                                        }}
                                    >
                                        <LockOutlined sx={{ color: "#9E8E84", mr: 1.2, fontSize: 20 }} />
                                        <input
                                            placeholder={passwordInput?.props?.placeholder || "••••••••"}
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
                                        <Typography variant="caption" sx={{ color: "#EF4444", mt: 0.5, display: "block", fontWeight: 500 }}>
                                            {errors.password.message}
                                        </Typography>
                                    )}
                                </Box>

                                {/* Captcha */}
                                <Box sx={{ mb: 2 }}>
                                    <CaptchaComponent formRef={formRef} resetCaptcha={resetCaptcha} />
                                </Box>

                                {/* Remember Me & Forgot Password */}
                                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2.5 }}>
                                    <FormControlLabel
                                        control={
                                            <Checkbox
                                                checked={remember}
                                                onChange={handleRememberChange}
                                                sx={{
                                                    color: "rgba(196, 132, 100, 0.6)",
                                                    "&.Mui-checked": { color: primaryColor },
                                                }}
                                                size="small"
                                            />
                                        }
                                        label={
                                            <Typography variant="caption" sx={{ color: "#54463E", fontSize: "0.82rem", fontFamily: primaryFont }}>
                                                {rememberMeLabel || "Remember Me"}
                                            </Typography>
                                        }
                                    />

                                    <Typography
                                        variant="caption"
                                        onClick={navigateToForgotPassword}
                                        sx={{
                                            color: primaryColor,
                                            fontWeight: 600,
                                            fontSize: "0.82rem",
                                            cursor: "pointer",
                                            fontFamily: primaryFont,
                                            "&:hover": { textDecoration: "underline" },
                                        }}
                                    >
                                        {forgotPasswordLabel || "Forgot Password?"}
                                    </Typography>
                                </Box>

                                {/* Submit Pill Button */}
                                <Box sx={{ mb: 2.5 }}>
                                    <Button
                                        fullWidth
                                        variant="contained"
                                        type="submit"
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
                                        }}
                                    >
                                        {loginButtonText || buttonComponent?.props?.text || "Sign In to Sanctuary"}
                                    </Button>
                                </Box>

                                {/* Register Link */}
                                <Box sx={{ textAlign: "center", mb: 1 }}>
                                    <Typography
                                        variant="body2"
                                        onClick={navigateToSignup}
                                        sx={{
                                            color: textSecondary,
                                            fontSize: "0.88rem",
                                            cursor: "pointer",
                                            fontFamily: primaryFont,
                                            "&:hover": { color: primaryColor },
                                        }}
                                    >
                                        {registerLabel || linksComponent?.props?.registerLabel || "Don't have an account? Register Now"}
                                    </Typography>
                                </Box>

                                {/* Back to Home Link */}
                                <Box sx={{ textAlign: "center", mt: 1 }}>
                                    <Typography
                                        variant="caption"
                                        onClick={navigateToHome}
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
        </Box>
    );
};

export default LoginMinimalist;
