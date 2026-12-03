/* eslint-disable react/prop-types */
import { Link } from "@/lib/router";
import { Box, Button, Card, IconButton, Typography } from "@mui/material";
import { Visibility, VisibilityOff } from "@mui/icons-material";

import CaptchaComponent from "../../components/Captcha.jsx";
import { DEFAULT_LOGO_IMAGE, handleImageError } from "../../../../utils/mediaUtils.js";

const AuthCard = ({ primaryColor, children }) => {
    return (
        <Card
            sx={{
                position: "relative",
                width: "100%",
                maxWidth: 620,
                p: { xs: 3, sm: 5 },
                backgroundColor: "rgba(30,30,30,0.8)",
                backdropFilter: "blur(10px)",
                border: `1px solid ${primaryColor}`,
                boxShadow: 6,
                borderRadius: 2,
            }}
        >
            <Box
                sx={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    height: "1px",
                    background: `linear-gradient(to right, transparent, ${primaryColor}, transparent)`,
                }}
            />

            {children}
        </Card>
    );
};

const LoginBlack = ({
    register,
    handleSubmit,
    errors,
    showPassword,
    togglePasswordVisibility,
    formRef,
    resetCaptcha,
    remember,
    handleRememberChange,
    title,
    subtitle,
    onSubmit,
    navigateToForgotPassword,
    signupUrl,
    homeUrl,
    emailInput,
    passwordInput,
    loginButtonText,
    rememberMeLabel,
    forgotPasswordLabel,
    registerLabel,
    backHomeLabel,
    getHeroImageUrl,
    primaryColor,
    themeConfig,
    brandLogoSrc,
    brandName,
    logoSize = 50,
    logoRadius,
}) => {
    const header1Setting = themeConfig?.fontSettings?.header1 || themeConfig?.fonts?.header1;
    const header3Setting = themeConfig?.fontSettings?.header3 || themeConfig?.fonts?.header3;
    const primaryBtnSetting = themeConfig?.buttonSettings?.primary || themeConfig?.custom?.button?.primary;

    const titleStyle = {
        fontFamily: header1Setting?.font || header1Setting?.fontFamily || "serif",
        fontSize: header1Setting?.size ? `${header1Setting.size}px` : (header1Setting?.fontSize || "2rem"),
        color: header1Setting?.color || primaryColor,
        fontWeight: header1Setting?.fontWeight ?? (header1Setting?.style?.toLowerCase()?.includes("bold") ? 700 : (header1Setting?.style?.toLowerCase()?.includes("regular") ? 400 : 700)),
        fontStyle: header1Setting?.fontStyle || (header1Setting?.style?.toLowerCase()?.includes("italic") ? "italic" : "normal"),
        mb: 1,
    };

    const subtitleStyle = {
        fontFamily: header3Setting?.font || header3Setting?.fontFamily || "inherit",
        fontSize: header3Setting?.size ? `${header3Setting.size}px` : (header3Setting?.fontSize || "0.875rem"),
        color: header3Setting?.color || "#cccccc",
        fontWeight: header3Setting?.fontWeight ?? (header3Setting?.style?.toLowerCase()?.includes("bold") ? 700 : (header3Setting?.style?.toLowerCase()?.includes("regular") ? 400 : 400)),
        fontStyle: header3Setting?.fontStyle || (header3Setting?.style?.toLowerCase()?.includes("italic") ? "italic" : "normal"),
        lineHeight: 1.4,
    };

    const rawRegisterText = registerLabel || "Don't have an account? Register Now";
    let registerPrefix = "Don't have an account? ";
    let registerLinkText = "Register Now";
    if (rawRegisterText.includes("Register Now")) {
        registerPrefix = rawRegisterText.split("Register Now")[0] || "Don't have an account? ";
        registerLinkText = "Register Now";
    } else if (rawRegisterText.includes("Register")) {
        registerPrefix = rawRegisterText.split("Register")[0] || "Don't have an account? ";
        registerLinkText = "Register";
    } else {
        registerPrefix = `${rawRegisterText} `;
        registerLinkText = "Register";
    }

    const rawBackHomeText = backHomeLabel || "Back to Home";
    const backHomeClean = rawBackHomeText.replace(/^[←\s\?]+/, "").trim() || "Back to Home";

    const inputStyle = {
        width: "100%",
        padding: 12,
        borderRadius: 8,
        border: "1px solid #333",
        backgroundColor: "#000000",
        color: "#fff",
        outline: "none",
        boxSizing: "border-box",
    };

    return (
        <Box
            sx={{
                minHeight: "100vh",
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                alignItems: "center",
                background: getHeroImageUrl()
                    ? `linear-gradient(to bottom, rgba(15,15,15,0.9), rgba(26,26,26,0.95)), url(${JSON.stringify(getHeroImageUrl())})`
                    : "linear-gradient(to bottom, #0f0f0f, #1a1a1a)",
                backgroundSize: "cover",
                backgroundPosition: "center",
                py: 4,
                px: 2,
            }}
        >
            <AuthCard primaryColor={primaryColor}>
                {/* Logo Section */}
                {brandLogoSrc && (
                    <Box
                        sx={{
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            mb: 2,
                            position: "relative",
                        }}
                    >
                        <Box
                            component="img"
                            src={brandLogoSrc}
                            alt={brandName || "Logo"}
                            onError={handleImageError(DEFAULT_LOGO_IMAGE)}
                            sx={{
                                width: `${logoSize || 50}px`,
                                height: `${logoSize || 50}px`,
                                objectFit: "contain",
                                cursor: "default",
                                border: "none",
                                borderRadius: logoRadius || themeConfig?.logoRadius || undefined,
                                p: 0,
                                transition: "all 0.3s ease",
                            }}
                        />
                    </Box>
                )}

                {/* Welcome Title */}
                <Box sx={{ textAlign: "center", mb: 2 }}>
                    <Typography sx={{ ...titleStyle, color: primaryColor }}>
                        {title}
                    </Typography>
                    <Typography sx={subtitleStyle}>
                        {subtitle}
                    </Typography>
                </Box>

                {/* Form */}
                <Box
                    component="form"
                    onSubmit={handleSubmit(onSubmit)}
                    sx={{ display: "flex", flexDirection: "column", gap: 1 }}
                >
                    {/* Email */}
                    <Box sx={{ mb: 1 }}>
                        <input
                            type="text"
                            placeholder={emailInput?.props?.placeholder || "Enter email / phone number"}
                            {...register(emailInput?.props?.name || "email")}
                            style={{
                                ...inputStyle,
                                border: `1px solid ${errors?.[emailInput?.props?.name || "email"] ? "#f44336" : "#333"}`,
                            }}
                        />
                        {errors?.[emailInput?.props?.name || "email"]?.message && (
                            <Typography sx={{ fontSize: "11px", color: "#f44336", mt: 0.5 }}>
                                {errors[emailInput?.props?.name || "email"]?.message}
                            </Typography>
                        )}
                    </Box>

                    {/* Password */}
                    <Box sx={{ mb: 1 }}>
                        <Box sx={{ position: "relative" }}>
                            <input
                                type={showPassword ? "text" : "password"}
                                placeholder={passwordInput?.props?.placeholder || "Enter password"}
                                {...register(passwordInput?.props?.name || "password")}
                                style={{
                                    ...inputStyle,
                                    paddingRight: 40,
                                    border: `1px solid ${errors?.[passwordInput?.props?.name || "password"] ? "#f44336" : "#333"}`,
                                }}
                            />
                            <IconButton
                                onClick={togglePasswordVisibility}
                                sx={{
                                    position: "absolute",
                                    right: 5,
                                    top: 5,
                                    color: primaryColor,
                                }}
                                size="small"
                            >
                                {showPassword ? <VisibilityOff /> : <Visibility />}
                            </IconButton>
                        </Box>
                        {errors?.[passwordInput?.props?.name || "password"]?.message && (
                            <Typography sx={{ fontSize: "11px", color: "#f44336", mt: 0.5 }}>
                                {errors[passwordInput?.props?.name || "password"]?.message}
                            </Typography>
                        )}
                    </Box>

                    {/* Captcha */}
                    <Box sx={{ mb: 1 }}>
                        <CaptchaComponent formRef={formRef} resetCaptcha={resetCaptcha} />
                    </Box>

                    {/* Remember Me / Forgot Password */}
                    <Box
                        sx={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            mt: 1,
                            mb: 1,
                        }}
                    >
                        <Box display="flex" alignItems="center">
                            <input
                                type="checkbox"
                                checked={Boolean(remember)}
                                onChange={handleRememberChange}
                                style={{
                                    marginRight: "6px",
                                    accentColor: primaryColor,
                                    cursor: "pointer",
                                }}
                            />
                            <Typography sx={{ fontSize: "12px", color: "#cccccc" }}>
                                {rememberMeLabel}
                            </Typography>
                        </Box>

                        <Typography
                            onClick={navigateToForgotPassword}
                            sx={{
                                fontSize: "12px",
                                color: primaryColor,
                                cursor: "pointer",
                                "&:hover": { textDecoration: "underline" },
                            }}
                        >
                            {forgotPasswordLabel}
                        </Typography>
                    </Box>

                    {/* Login Button */}
                    <Box sx={{ textAlign: "center", width: "100%", mt: 1 }}>
                        <Button
                            fullWidth
                            size="medium"
                            type="submit"
                            variant="contained"
                            sx={{
                                color: "#000",
                                fontWeight: primaryBtnSetting?.fontWeight || 600,
                                borderRadius: primaryBtnSetting?.borderRadius ? (String(primaryBtnSetting.borderRadius).endsWith("px") ? primaryBtnSetting.borderRadius : `${primaryBtnSetting.borderRadius}px`) : 2,
                                py: 1.2,
                                fontSize: "0.9rem",
                                background: primaryColor,
                                "&:hover": {
                                    background: primaryColor,
                                    opacity: 0.9,
                                },
                                textTransform: primaryBtnSetting?.textTransform || "none",
                            }}
                        >
                            {loginButtonText}
                        </Button>
                    </Box>
                </Box>

                {/* Footer Links */}
                <Box
                    sx={{
                        textAlign: "center",
                        mt: 3,
                        position: "relative",
                        zIndex: 1,
                    }}
                >
                    <Typography
                        variant="body2"
                        sx={{ color: "#cccccc", fontSize: "13px" }}
                    >
                        {registerPrefix}
                        <Link
                            to={signupUrl}
                            style={{ color: primaryColor, textDecoration: "none" }}
                        >
                            {registerLinkText}
                        </Link>
                    </Typography>

                    <Box sx={{ mt: 1 }}>
                        <Typography
                            variant="caption"
                            sx={{
                                fontSize: "12px",
                                letterSpacing: "0.3em",
                                color: "#aaaaaa",
                                cursor: "pointer",
                                "&:hover": { color: primaryColor },
                            }}
                            component={Link}
                            to={homeUrl}
                        >
                            ← {backHomeClean}
                        </Typography>
                    </Box>
                </Box>
            </AuthCard>
        </Box>
    );
};

export default LoginBlack;
