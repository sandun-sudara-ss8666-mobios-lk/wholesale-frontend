/* eslint-disable react/prop-types */
import {lazy, useCallback, useEffect, useMemo, useRef, useState} from "react";
import {useDispatch, useSelector} from "react-redux";
import {useNavigate} from "@/lib/router";
import Swal from "sweetalert2";
import {Box, Button, Checkbox, FormControlLabel, IconButton, Link as MuiLink, Typography} from "@mui/material";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import {useForm} from "react-hook-form";
import {yupResolver} from "@hookform/resolvers/yup";

import getTemplateName from "../../../utils/getTemplateName.js";
import {getCurrentVendorId, useCurrentShopThemeId} from "../../../utils/shopUtils.js";
import {useThemeConfig} from "../../../context/themeHooks.js";
import AuthService from "../../../service/auth/AuthService";
import LoginTemplateService from "../../../service/mainServices/shopThemes.js";
import SigninSchema from "../../../schema/signin.schema";
import {setUser} from "../../../features/userSlice.js";
import loginImage from "../../../assets/loginImage.png";
import TextField from "../../../components/textfield/TextField";
import DynamicImage from "../../../components/DynamicImage.jsx";
import CaptchaComponent from "../components/Captcha.jsx";
import {getTemplateLogoSettings, resolveTemplateId} from "../../../utils/templateApiUtils.js";
import {resolveLogoSettingsSrc} from "../../../utils/templateLogoUtils.js";
import {resolveMediaUrl, toImageSrc} from "../../../utils/mediaUtils.js";
import {buildTypographySxFromSettings} from "../../../utils/typographySettings.js";
import {clearGuestToken} from "../../../utils/guestSession.js";

const components = {
    default: lazy(() => import("./template/Login.default.jsx")),
    black: lazy(() => import("./template/Login.black.jsx")),
    classic: lazy(() => import("./template/Login.classic.jsx")),
    minimalist: lazy(() => import("./template/Login.minimalist.jsx")),
    modern: lazy(() => import("./template/Login.modern.jsx")),
};

const defaultTemplateData = [
    {
        type: "Header",
        props: {title: "WELCOME", subTitle: "Please sign in to your account"},
    },
    {
        type: "Input",
        props: {label: "Email Address", name: "email", inputType: "email", placeholder: "Enter email"},
    },
    {
        type: "Input",
        props: {label: "Password", name: "password", inputType: "password", placeholder: "Enter password"},
    },
    {type: "Captcha", props: {}},
    {
        type: "Action",
        props: {rememberMeLabel: "Remember me", forgotPasswordLabel: "Forgot your password?"},
    },
    {type: "Button", props: {text: "Sign In", variant: "contained"}},
    {
        type: "links",
        props: {registerLabel: "Don't have an account? Register", backHomeLabel: "Back to Home"},
    },
];

const Login = () => {
    const shopThemeId = useCurrentShopThemeId();
    const [pageThemeId, setPageThemeId] = useState(null);
    const templateId = pageThemeId || shopThemeId;
    const SelectedComponent = components[getTemplateName(templateId)] || components.default;

    const {shopSlug} = useSelector((state) => state.shop);
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const {themeConfig} = useThemeConfig();

    const vendorId = getCurrentVendorId();

    const formRef = useRef({});
    const [showPassword, setShowPassword] = useState(false);
    const [remember, setRemember] = useState(true);
    const [resetCaptcha, setResetCaptcha] = useState(false);

    const [loginTemplateData, setLoginTemplateData] = useState([]);
    const [templateLoading, setTemplateLoading] = useState(true);
    const [templateError, setTemplateError] = useState(null);

    const {
        register,
        handleSubmit,
        formState: {errors},
    } = useForm({
        mode: "onSubmit",
        defaultValues: {email: "", password: ""},
        resolver: yupResolver(SigninSchema),
    });

    const Toast = Swal.mixin({
        toast: true,
        position: "top-end",
        showConfirmButton: false,
        timer: 3000,
    });

    const templateComponents = useMemo(
        () => loginTemplateData?.length ? loginTemplateData : defaultTemplateData,
        [loginTemplateData]
    );

    const headerComponent = useMemo(
        () => templateComponents.find((template) => template?.type === "Header"),
        [templateComponents]
    );

    const logoSettings = useMemo(
        () => getTemplateLogoSettings(templateComponents),
        [templateComponents]
    );

    const heroComponent = useMemo(
        () => templateComponents.find((template) => template?.type === "Hero"),
        [templateComponents]
    );

    const actionComponent = useMemo(
        () => templateComponents.find((template) => template?.type === "Action"),
        [templateComponents]
    );

    const buttonComponent = useMemo(
        () => templateComponents.find((template) => template?.type === "Button"),
        [templateComponents]
    );

    const linksComponent = useMemo(
        () => templateComponents.find((template) => template?.type === "links"),
        [templateComponents]
    );

    const inputComponents = useMemo(
        () => templateComponents.filter((template) => template?.type === "Input"),
        [templateComponents]
    );

    const emailInput = useMemo(
        () => inputComponents.find((template) => template?.props?.name === "email") || inputComponents[0],
        [inputComponents]
    );

    const passwordInput = useMemo(
        () => inputComponents.find((template) => template?.props?.name === "password") || inputComponents[1],
        [inputComponents]
    );

    const primaryColor = themeConfig.colors.primary.main;
    const forgotPasswordUrl = `/email-verification`;
    const signupUrl = `/signup`;
    const homeUrl = `/`;

    const title = headerComponent?.props?.title || headerComponent?.props?.welcomeTitle || "WELCOME";
    const subtitle = headerComponent?.props?.subTitle || headerComponent?.props?.subtitle || headerComponent?.props?.welcomeDescription || "Please sign in to your account";
    const loginButtonText = buttonComponent?.props?.text || buttonComponent?.props?.label || "Log in";
    const rememberMeLabel = actionComponent?.props?.rememberMeLabel || "Remember Me";
    const forgotPasswordLabel = actionComponent?.props?.forgotPasswordLabel || "Forgot Password?";
    const registerLabel = linksComponent?.props?.registerLabel || "Don't have an account? Register Now";
    const backHomeLabel = linksComponent?.props?.backHomeLabel || "Back to Home";
    const logoSize = headerComponent?.props?.iconSize || logoSettings?.logoSize || 50;
    const headerIconSrc = headerComponent?.props?.icon ? resolveMediaUrl(headerComponent.props.icon, "logo") : null;
    const brandLogoSrc = resolveLogoSettingsSrc(logoSettings, themeConfig.logo) || headerIconSrc || themeConfig.logo;
    const brandName = logoSettings?.shopName || themeConfig.brandName;
    const logoRadius =
        logoSettings?.logoRadius !== undefined
            ? `${logoSettings.logoRadius}px`
            : logoSettings?.radius !== undefined
                ? `${logoSettings.radius}px`
                : logoSettings?.borderRadius || headerComponent?.props?.logoRadius || themeConfig?.logoRadius || undefined;
    const titleTypographySx = buildTypographySxFromSettings(themeConfig.fonts?.header1, {
        fallbackColor: themeConfig.colors.text.primary,
        fallbackSize: "20px",
        fallbackWeight: 700,
        extra: {mt: 1},
    });
    const subtitleTypographySx = buildTypographySxFromSettings(themeConfig.fonts?.header3, {
        fallbackColor: themeConfig.colors.text.secondary,
        fallbackSize: "12px",
        fallbackWeight: 600,
    });

    const togglePasswordVisibility = useCallback(() => {
        setShowPassword((p) => !p);
    }, []);

    const handleRememberChange = useCallback((eventOrValue) => {
        const checked = typeof eventOrValue === "boolean" ? eventOrValue : eventOrValue?.target?.checked;
        setRemember(Boolean(checked));
    }, []);

    const navigateToForgotPassword = useCallback(() => {
        navigate(forgotPasswordUrl);
    }, [forgotPasswordUrl, navigate]);

    const navigateToSignup = useCallback(() => {
        navigate(signupUrl);
    }, [navigate, signupUrl]);

    const navigateToHome = useCallback(() => {
        navigate(homeUrl);
    }, [homeUrl, navigate]);

    const getHeroImageUrl = useCallback(() => {
        if (heroComponent?.props?.image) {
            return resolveMediaUrl(heroComponent.props.image, "hero");
        }
        return toImageSrc(loginImage);
    }, [heroComponent]);

    // ---------------- TEMPLATE FETCH ----------------
    useEffect(() => {
        const fetchLoginTemplate = async () => {
            try {
                setTemplateLoading(true);
                setTemplateError(null);

                const res = await LoginTemplateService.getLoginTemplate({
                    path: "login",
                    vendor_id: vendorId ? parseInt(vendorId) : null,
                });

                const components = res?.data?.components || res?.components;
                setLoginTemplateData(Array.isArray(components) ? components : defaultTemplateData);

                const resolvedId = resolveTemplateId(res);
                if (resolvedId && resolvedId > 1) {
                    setPageThemeId(resolvedId);
                }
            } catch (err) {
                setTemplateError(err.message || "Failed to load login template");
                setLoginTemplateData(defaultTemplateData);
            } finally {
                setTemplateLoading(false);
            }
        };

        fetchLoginTemplate();
    }, [vendorId]);

    // ---------------- LOGIN LOGIC ----------------
    const onSubmit = async (formData) => {
        if (!formRef.current.captcha || formRef.current.captcha !== "VALIDATED") {
            setResetCaptcha((p) => !p);
            return Toast.fire({icon: "error", title: "Please complete the puzzle verification"});
        }

        try {
            const captchaRes = await AuthService.getCaptchaValidate({
                captchaId: formRef.current.captchaID,
                captchaText: formRef.current.captcha,
            });

            if (captchaRes.data !== "VALIDATED") {
                throw new Error("Invalid CAPTCHA");
            }

            const loginRes = await AuthService.getUserLogin({
                email: formData.email,
                password: formData.password,
                vendor_id: vendorId ? parseInt(vendorId) : null,
            });

            const user = loginRes.data;

            dispatch(setUser({user}));
            localStorage.setItem("userData", JSON.stringify(user));
            clearGuestToken();

            Toast.fire({icon: "success", title: "Login successful!"});
            navigate(`/`);

        } catch (err) {
            setResetCaptcha((p) => !p);
            Toast.fire({
                icon: "error",
                title: err?.response?.data?.message || err.message || "Login failed",
            });
        }
    };

    const renderFormComponent = (template, index) => {
        switch (template?.type) {
            case "Header":
                return (
                    <Box key={index} textAlign="center" mb={2}>
                        <DynamicImage
                            src={brandLogoSrc}
                            alt={brandName}
                            sx={{
                                width: template?.props?.iconSize || {xs: 50, sm: 65, md: 75},
                                height: template?.props?.iconSize || {xs: 50, sm: 65, md: 75},
                                borderRadius: logoRadius || themeConfig?.logoRadius || undefined,
                                margin: "0 auto",
                                objectFit: "contain",
                            }}
                        />
                        <Typography sx={titleTypographySx}>
                            {template?.props?.title || "WELCOME"}
                        </Typography>
                        <Typography sx={subtitleTypographySx}>
                            {template?.props?.subTitle}
                        </Typography>
                    </Box>
                );

            case "Input":
                return (
                    <Box key={index} mb={1.5}>
                        <TextField
                            title={
                                <>
                                    {template.props.label} <span style={{color: "red"}}>*</span>
                                </>
                            }
                            placeholder={template.props.placeholder}
                            type={template.props.inputType === "password" ? (showPassword ? "text" : "password") : template.props.inputType}
                            {...register(template.props.name)}
                            error={!!errors[template.props.name]}
                            message={errors[template.props.name]?.message}
                            endAdornment={
                                template.props.inputType === "password" && (
                                    <IconButton onClick={togglePasswordVisibility} color="primary">
                                        {showPassword ? <Visibility/> : <VisibilityOff/>}
                                    </IconButton>
                                )
                            }
                        />
                    </Box>
                );

            case "Captcha":
                return (
                    <Box key={index} mb={1.5}>
                        <CaptchaComponent formRef={formRef} resetCaptcha={resetCaptcha}/>
                    </Box>
                );

            case "Action":
                return (
                    <Box key={index} display="flex" justifyContent="space-between" alignItems="center" mb={1.5}>
                        <FormControlLabel
                            control={
                                <Checkbox
                                    checked={remember}
                                    onChange={handleRememberChange}
                                    size="small"
                                    sx={{
                                        color: themeConfig?.colors?.text?.disabled || "action.disabled",
                                        "&.Mui-checked": {
                                            color: themeConfig?.colors?.primary?.main || "primary.main",
                                        },
                                    }}
                                />
                            }
                            label={
                                <Typography sx={{ fontSize: "13px", color: themeConfig?.colors?.text?.primary || "text.primary" }}>
                                    {template.props.rememberMeLabel}
                                </Typography>
                            }
                        />
                        <MuiLink
                            onClick={navigateToForgotPassword}
                            variant="body2"
                            sx={{
                                color: themeConfig?.colors?.primary?.main || "inherit",
                                cursor: "pointer",
                                textDecoration: "none",
                                "&:hover": { textDecoration: "underline" },
                            }}
                        >
                            {template.props.forgotPasswordLabel}
                        </MuiLink>
                    </Box>
                );

            case "Button":
                return (
                    <Button
                        key={index}
                        fullWidth
                        variant={template.props.variant || "contained"}
                        type="submit"
                        sx={{
                            mb: 2,
                            borderRadius: themeConfig?.custom?.button?.borderRadius || "15px",
                            textTransform: themeConfig?.custom?.button?.primary?.textTransform || "none",
                            fontSize: "15px",
                            fontWeight: 600,
                            backgroundColor: themeConfig?.colors?.primary?.main || themeConfig?.mainButtonColor?.background || "primary.main",
                            color: themeConfig?.custom?.button?.primaryText || themeConfig?.mainButtonColor?.color || "#FFFFFF",
                            "&:hover": {
                                backgroundColor: themeConfig?.colors?.primary?.dark || "primary.dark",
                                opacity: 0.95,
                            },
                        }}
                    >
                        {template.props.text}
                    </Button>
                );

            case "links":
                return (
                    <Box key={index} textAlign="center">
                        {template.props.registerLabel && (
                            <Typography fontSize="13px" mb={1} sx={{ color: themeConfig?.colors?.text?.secondary }}>
                                <MuiLink
                                    onClick={navigateToSignup}
                                    sx={{
                                        color: themeConfig?.colors?.primary?.main || "primary.main",
                                        cursor: "pointer",
                                        textDecoration: "underline",
                                        fontWeight: 500,
                                    }}
                                >
                                    {template.props.registerLabel}
                                </MuiLink>
                            </Typography>
                        )}
                        {template.props.backHomeLabel && (
                            <Typography fontSize="12px">
                                <MuiLink
                                    onClick={navigateToHome}
                                    sx={{
                                        color: themeConfig?.colors?.text?.secondary || "text.secondary",
                                        cursor: "pointer",
                                        textDecoration: "none",
                                        "&:hover": { textDecoration: "underline" },
                                    }}
                                >
                                    {template.props.backHomeLabel}
                                </MuiLink>
                            </Typography>
                        )}
                    </Box>
                );

            default:
                return null;
        }
    };

    // ---------------- PASS TO TEMPLATE ----------------
    const sharedProps = {
        register,
        handleSubmit,
        errors,
        showPassword,
        togglePasswordVisibility,
        formRef,
        resetCaptcha,
        setResetCaptcha,
        remember,
        setRemember,
        handleRememberChange,

        loginTemplateData,
        defaultTemplateData,
        templateComponents,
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
        primaryColor,
        themeConfig,
        titleTypographySx,
        subtitleTypographySx,
        brandLogoSrc,
        brandName,
        logoSize,
        logoRadius,

        forgotPasswordUrl,
        signupUrl,
        homeUrl,
        navigateToForgotPassword,
        navigateToSignup,
        navigateToHome,

        onSubmit,
        shopSlug,
        renderFormComponent,
        getHeroImageUrl,
    };

    return SelectedComponent ? (
        <SelectedComponent {...sharedProps}/>
    ) : null;
};

export default Login;
