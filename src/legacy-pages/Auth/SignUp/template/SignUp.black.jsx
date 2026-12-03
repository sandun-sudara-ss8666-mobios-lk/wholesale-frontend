/* eslint-disable react/prop-types */
import { Link } from "@/lib/router";
import { Box, Button, Card, IconButton, Typography } from "@mui/material";
import { Visibility, VisibilityOff } from "@mui/icons-material";

import Captchar from "../../../Login/Captcha.jsx";
import { DEFAULT_LOGO_IMAGE, handleImageError } from "../../../../utils/mediaUtils.js";

const AuthCard = ({ primaryColor, children }) => (
    <Card
        sx={{
            position: "relative",
            width: "100%",
            maxWidth: 720,
            p: { xs: 3, sm: 4 },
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

const SignUpBlack = ({
    register,
    handleSubmit,
    errors,
    onSubmit,
    handleFormSubmit,
    formRef,
    resetCaptcha,
    isChecked,
    handleCheckboxChange,
    primaryColor = "#4EC25C",
    themeConfig,
    brandLogoSrc,
    brandName,
    logoSize = 32,
    logoRadius,
    loginUrl = "/login",
    homeUrl = "/",
    title = "CREATE ACCOUNT",
    subtitle = "Fill in the details to register your account",
    termsLabel = "By creating an account, I confirm that I've read and agree to the Terms & Conditions.",
    buttonText = "Sign up",
    loginTextLabel = "Already have an account? Login",
    backHomeLabel = "Back to Home",
    inputsByName,
    getFieldTemplate,
    showPassword,
    showConfirmPassword,
    togglePasswordVisibility,
    toggleConfirmPasswordVisibility,
    preventCopyPaste,
    getHeroImageUrl,
    isSubmitting,
}) => {
    const header1Setting = themeConfig?.fontSettings?.header1 || themeConfig?.fonts?.header1;
    const header2Setting = themeConfig?.fontSettings?.header2 || themeConfig?.fonts?.header2;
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

    const labelStyle = {
        fontFamily: header2Setting?.font || header2Setting?.fontFamily || "inherit",
        fontSize: header2Setting?.size ? `${header2Setting.size}px` : (header2Setting?.fontSize || "13px"),
        color: header2Setting?.color || "#cccccc",
        fontWeight: header2Setting?.fontWeight ?? (header2Setting?.style?.toLowerCase()?.includes("bold") ? 700 : (header2Setting?.style?.toLowerCase()?.includes("regular") ? 400 : 500)),
        fontStyle: header2Setting?.fontStyle || (header2Setting?.style?.toLowerCase()?.includes("italic") ? "italic" : "normal"),
    };

    const firstName = inputsByName?.firstName?.props || getFieldTemplate?.("firstName")?.props || {};
    const lastName = inputsByName?.lastName?.props || getFieldTemplate?.("lastName")?.props || {};
    const email = inputsByName?.email?.props || getFieldTemplate?.("email")?.props || {};
    const phone = inputsByName?.phone?.props || getFieldTemplate?.("phone")?.props || {};
    const password = inputsByName?.password?.props || getFieldTemplate?.("password")?.props || {};
    const confirmPassword = inputsByName?.confirmPassword?.props || getFieldTemplate?.("confirmPassword")?.props || {};

    const rawLoginText = loginTextLabel || "Already have an account? Login";
    let loginPrefix = "Already have an account? ";
    let loginLinkText = "Login";
    if (rawLoginText.includes("Login")) {
        loginPrefix = rawLoginText.split("Login")[0] || "Already have an account? ";
        loginLinkText = "Login";
    } else {
        loginPrefix = `${rawLoginText} `;
        loginLinkText = "Login";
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
                background: getHeroImageUrl?.()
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
                                width: `${logoSize || 32}px`,
                                height: `${logoSize || 32}px`,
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
                    sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}
                >
                    {/* nameFields (First Name & Last Name) */}
                    <Box sx={{ display: "flex", flexDirection: { xs: "column", sm: "row" }, gap: 1.5, mb: 1.5 }}>
                        <Box sx={{ flex: 1 }}>
                            <Box sx={{ mb: 0.5 }}>
                                <Typography sx={{ ...labelStyle, fontSize: "13px" }}>
                                    {firstName.label || "First Name"}
                                </Typography>
                            </Box>
                            <input
                                placeholder={firstName.placeholder || "Enter your first name"}
                                type={firstName.inputType || "text"}
                                {...register("f_name")}
                                style={{
                                    ...inputStyle,
                                    border: `1px solid ${errors?.f_name ? "#f44336" : "#333"}`,
                                }}
                            />
                            {errors?.f_name?.message && (
                                <Typography sx={{ fontSize: "11px", color: "#f44336", mt: 0.5 }}>
                                    {errors.f_name.message}
                                </Typography>
                            )}
                        </Box>
                        <Box sx={{ flex: 1 }}>
                            <Box sx={{ mb: 0.5 }}>
                                <Typography sx={{ ...labelStyle, fontSize: "13px" }}>
                                    {lastName.label || "Last Name"}
                                </Typography>
                            </Box>
                            <input
                                placeholder={lastName.placeholder || "Enter your last name"}
                                type={lastName.inputType || "text"}
                                {...register("l_name")}
                                style={{
                                    ...inputStyle,
                                    border: `1px solid ${errors?.l_name ? "#f44336" : "#333"}`,
                                }}
                            />
                            {errors?.l_name?.message && (
                                <Typography sx={{ fontSize: "11px", color: "#f44336", mt: 0.5 }}>
                                    {errors.l_name.message}
                                </Typography>
                            )}
                        </Box>
                    </Box>

                    {/* contactFields (Email & Phone Number) */}
                    <Box sx={{ display: "flex", flexDirection: { xs: "column", sm: "row" }, gap: 1.5, mb: 1.5 }}>
                        <Box sx={{ flex: 1 }}>
                            <Typography sx={{ ...labelStyle, fontSize: "13px", mb: 0.5 }}>
                                {email.label || "Email Address"}
                            </Typography>
                            <input
                                placeholder={email.placeholder || "Enter your email"}
                                type={email.inputType || "email"}
                                {...register("email")}
                                style={{
                                    ...inputStyle,
                                    border: `1px solid ${errors?.email ? "#f44336" : "#333"}`,
                                }}
                            />
                            {errors?.email?.message && (
                                <Typography sx={{ fontSize: "11px", color: "#f44336", mt: 0.5 }}>
                                    {errors.email.message}
                                </Typography>
                            )}
                        </Box>
                        <Box sx={{ flex: 1 }}>
                            <Typography sx={{ ...labelStyle, fontSize: "13px", mb: 0.5 }}>
                                {phone.label || "Phone Number"}
                            </Typography>
                            <input
                                placeholder={phone.placeholder || "Enter your phone number"}
                                type={phone.inputType || "text"}
                                {...register("phone")}
                                style={{
                                    ...inputStyle,
                                    border: `1px solid ${errors?.phone ? "#f44336" : "#333"}`,
                                }}
                            />
                            {errors?.phone?.message && (
                                <Typography sx={{ fontSize: "11px", color: "#f44336", mt: 0.5 }}>
                                    {errors.phone.message}
                                </Typography>
                            )}
                        </Box>
                    </Box>

                    {/* passwordFields (Password & Confirm Password) */}
                    <Box sx={{ display: "flex", flexDirection: { xs: "column", sm: "row" }, gap: 1.5, mb: 1.5 }}>
                        <Box sx={{ flex: 1 }}>
                            <Typography sx={{ ...labelStyle, fontSize: "13px", mb: 0.5 }}>
                                {password.label || "Password"}
                            </Typography>
                            <Box sx={{ position: "relative" }}>
                                <input
                                    type={showPassword ? "text" : "password"}
                                    placeholder={password.placeholder || "Minimum 8 character long password"}
                                    {...register("password")}
                                    style={{
                                        ...inputStyle,
                                        paddingRight: 40,
                                        border: `1px solid ${errors?.password ? "#f44336" : "#333"}`,
                                    }}
                                />
                                <IconButton
                                    onClick={togglePasswordVisibility}
                                    sx={{ position: "absolute", right: 5, top: 5, color: primaryColor }}
                                    size="small"
                                >
                                    {showPassword ? <VisibilityOff /> : <Visibility />}
                                </IconButton>
                            </Box>
                            {errors?.password?.message && (
                                <Typography sx={{ fontSize: "11px", color: "#f44336", mt: 0.5 }}>
                                    {errors.password.message}
                                </Typography>
                            )}
                        </Box>
                        <Box sx={{ flex: 1 }}>
                            <Typography sx={{ ...labelStyle, fontSize: "13px", mb: 0.5 }}>
                                {confirmPassword.label || "Confirm Password"}
                            </Typography>
                            <Box sx={{ position: "relative" }}>
                                <input
                                    type={showConfirmPassword ? "text" : "password"}
                                    placeholder={confirmPassword.placeholder || "Minimum 8 character long password"}
                                    {...register("confirmPassword")}
                                    onPaste={preventCopyPaste}
                                    onCopy={preventCopyPaste}
                                    style={{
                                        ...inputStyle,
                                        paddingRight: 40,
                                        border: `1px solid ${errors?.confirmPassword ? "#f44336" : "#333"}`,
                                    }}
                                />
                                <IconButton
                                    onClick={toggleConfirmPasswordVisibility}
                                    sx={{ position: "absolute", right: 5, top: 5, color: primaryColor }}
                                    size="small"
                                >
                                    {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                                </IconButton>
                            </Box>
                            {errors?.confirmPassword?.message && (
                                <Typography sx={{ fontSize: "11px", color: "#f44336", mt: 0.5 }}>
                                    {errors.confirmPassword.message}
                                </Typography>
                            )}
                        </Box>
                    </Box>

                    {/* Captcha */}
                    <Box sx={{ mb: 1.5 }}>
                        <Captchar formRef={formRef} resetCaptcha={resetCaptcha} />
                    </Box>

                    {/* Terms and Conditions */}
                    <Box
                        display="flex"
                        alignItems="center"
                        sx={{ mt: 0.5, mb: 1.5 }}
                    >
                        <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={handleCheckboxChange}
                            style={{
                                marginRight: "8px",
                                accentColor: primaryColor,
                                cursor: "pointer",
                            }}
                        />
                        <Typography sx={{ fontSize: "11px", color: "#cccccc", lineHeight: 1.3 }}>
                            {termsLabel}{" "}
                            <Link to="/terms-and-conditions" target="_blank" rel="noopener noreferrer" style={{ color: primaryColor, textDecoration: "underline" }}>
                                (Read Terms)
                            </Link>
                        </Typography>
                    </Box>

                    {/* Sign Up Button */}
                    <Box sx={{ textAlign: "center", width: "100%", mt: 1 }}>
                        <Button
                            fullWidth
                            size="medium"
                            type="submit"
                            variant="contained"
                            disabled={!isChecked || isSubmitting}
                            onClick={handleFormSubmit}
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
                                "&.Mui-disabled": {
                                    background: primaryColor,
                                    opacity: 0.5,
                                    color: "#000",
                                },
                                textTransform: primaryBtnSetting?.textTransform || "none",
                            }}
                        >
                            {buttonText}
                        </Button>
                    </Box>
                </Box>

                {/* Footer Links */}
                <Box sx={{ textAlign: "center", mt: 2.5 }}>
                    <Typography sx={{ fontSize: "13px", color: "#cccccc", cursor: "default" }}>
                        {loginPrefix}
                        <Link to={loginUrl} style={{ color: primaryColor, textDecoration: "none" }}>
                            {loginLinkText}
                        </Link>
                    </Typography>
                    <Box sx={{ mt: 0.75 }}>
                        <Typography
                            variant="caption"
                            sx={{
                                fontSize: "12px",
                                letterSpacing: "0.1em",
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

export default SignUpBlack;
