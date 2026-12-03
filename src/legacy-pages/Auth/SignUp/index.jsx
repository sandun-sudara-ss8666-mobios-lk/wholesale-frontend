/* eslint-disable react/prop-types */
import { lazy, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, Link as RouterLink } from "@/lib/router";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import Swal from "sweetalert2";
import axios from "axios";
import { Box, Button, Checkbox, FormControlLabel, Grid, Link, Tooltip, Typography } from "@mui/material";

import getTemplateName from "../../../utils/getTemplateName.js";
import { getCurrentVendorId, useCurrentShopThemeId } from "../../../utils/shopUtils.js";
import { useThemeConfig } from "../../../context/themeHooks";
import DynamicImage from "../../../components/DynamicImage";
import SignUpImage from "../../../assets/SignupImage.png";
import TextField from "../../../components/textfield/TextField";
import PasswordInput from "../../../components/passwordInput/PasswordInput";
import CountryCode from "../../../components/textfield/CountryCode";
import AuthService from "../../../service/auth/AuthService";
import { signupSchema } from "../../../schema/signup.schema";
import Captchar from "../../Login/Captcha";
import LoginTemplateService from "../../../service/mainServices/shopThemes";
import { getTemplateLogoSettings, resolveTemplateId } from "../../../utils/templateApiUtils.js";
import { resolveLogoSettingsSrc } from "../../../utils/templateLogoUtils.js";
import { resolveMediaUrl, toImageSrc } from "../../../utils/mediaUtils.js";
import { buildTypographySxFromSettings } from "../../../utils/typographySettings.js";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";

const components = {
    default: lazy(() => import("./template/SignUp.default.jsx")),
    black: lazy(() => import("./template/SignUp.black.jsx")),
    classic: lazy(() => import("./template/SignUp.classic.jsx")),
    minimalist: lazy(() => import("./template/SignUp.minimalist.jsx")),
    modern: lazy(() => import("./template/SignUp.modern.jsx")),
};

const apiClient = axios.create({
    baseURL: process.env.NEXT_PUBLIC_BASE_URL,
});

const defaultTemplateData = [
    {
        type: "Header",
        props: {
            title: "CREATE ACCOUNT",
            subTitle: "Fill in the details to register your account",
        },
    },
    { type: "Input", props: { label: "First Name", placeholder: "Enter your first name", inputType: "text", name: "firstName" } },
    { type: "Input", props: { label: "Last Name", placeholder: "Enter your last name", inputType: "text", name: "lastName" } },
    { type: "Input", props: { label: "Email Address", placeholder: "Enter your email address", inputType: "email", name: "email" } },
    { type: "Input", props: { label: "Phone Number", placeholder: "Enter your phone number", inputType: "text", name: "phone" } },
    { type: "Input", props: { label: "Password", placeholder: "Enter your password", inputType: "password", name: "password" } },
    { type: "Input", props: { label: "Confirm Password", placeholder: "Re-enter your password", inputType: "password", name: "confirmPassword" } },
    { type: "Captcha", props: {} },
    {
        type: "Action",
        props: {
            termsLabel: "By creating an account, I confirm that I've read and agree to the Terms & Conditions",
        },
    },
    { type: "Button", props: { text: "Sign Up", variant: "contained" } },
    { type: "links", props: { loginTextLabel: "Already have an account? Login", backHomeLabel: "Back to Home" } },
];

const fieldNameMap = {
    firstName: "f_name",
    lastName: "l_name",
    email: "email",
    phone: "phone",
    password: "password",
    confirmPassword: "confirmPassword",
};

const SignUp = () => {
    const shopThemeId = useCurrentShopThemeId();
    const [pageThemeId, setPageThemeId] = useState(null);
    const templateId = pageThemeId || shopThemeId;
    const SelectedComponent = components[getTemplateName(templateId)] || components.default;
    const { themeConfig } = useThemeConfig();
    const { shopSlug } = useSelector((state) => state.shop);
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const formRef = useRef({});
    const vendorId = getCurrentVendorId();

    const [resetCaptcha, setResetCaptcha] = useState(false);
    const [file, setFile] = useState(null);
    const [customerType, setCustomerType] = useState("");
    const [isChecked, setIsChecked] = useState(false);
    const [openModal, setOpenModal] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [signUpTemplateData, setSignUpTemplateData] = useState([]);
    const [templateLoading, setTemplateLoading] = useState(true);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors },
        watch,
        setValue,
        trigger,
    } = useForm({
        resolver: yupResolver(signupSchema),
        mode: "onSubmit",
        defaultValues: {
            f_name: "",
            l_name: "",
            phone: "",
            email: "",
            password: "",
            confirmPassword: "",
        },
    });

    const passwordValue = watch("password") || "";

    const templateComponents = useMemo(
        () => Array.isArray(signUpTemplateData) && signUpTemplateData.length ? signUpTemplateData : defaultTemplateData,
        [signUpTemplateData]
    );

    const headerComponent = useMemo(() => templateComponents.find((template) => template?.type === "Header"), [templateComponents]);
    const logoSettings = useMemo(() => getTemplateLogoSettings(templateComponents), [templateComponents]);
    const heroComponent = useMemo(() => templateComponents.find((template) => template?.type === "Hero"), [templateComponents]);
    const actionComponent = useMemo(() => templateComponents.find((template) => template?.type === "Action"), [templateComponents]);
    const buttonComponent = useMemo(() => templateComponents.find((template) => template?.type === "Button"), [templateComponents]);
    const linksComponent = useMemo(() => templateComponents.find((template) => template?.type === "links"), [templateComponents]);
    const inputComponents = useMemo(() => templateComponents.filter((template) => template?.type === "Input"), [templateComponents]);

    const inputsByName = useMemo(() => inputComponents.reduce((acc, template) => {
        acc[template?.props?.name] = template;
        return acc;
    }, {}), [inputComponents]);

    const passwordStrengthScore = useMemo(() => {
        let score = 0;
        if (passwordValue.length >= 8) score += 1;
        if (/[A-Z]/.test(passwordValue)) score += 1;
        if (/[0-9]/.test(passwordValue)) score += 1;
        if (/[^A-Za-z0-9]/.test(passwordValue)) score += 1;
        return score;
    }, [passwordValue]);

    const passwordStrengthWidth = ["0%", "25%", "50%", "75%", "100%"][passwordStrengthScore];
    const primaryColor = themeConfig.colors.primary.main;
    const loginUrl = `/login`;
    const homeUrl = `/`;

    const title = headerComponent?.props?.title || headerComponent?.props?.welcomeTitle || "CREATE ACCOUNT";
    const subtitle = headerComponent?.props?.subTitle || headerComponent?.props?.subtitle || headerComponent?.props?.welcomeDescription || "Fill in the details to register your account";
    const termsLabel = actionComponent?.props?.termsLabel || actionComponent?.props?.termsText || `By creating an account, I confirm that I've read and agree to ${themeConfig.brandName} Terms & Conditions.`;
    const buttonText = buttonComponent?.props?.text || buttonComponent?.props?.label || "Sign up";
    const loginTextLabel = linksComponent?.props?.loginTextLabel || linksComponent?.props?.loginLabel || linksComponent?.props?.loginText || "Already have an account? Login";
    const backHomeLabel = linksComponent?.props?.backHomeLabel || linksComponent?.props?.backToHomeText || "Back to Home";
    const logoSize = headerComponent?.props?.iconSize || logoSettings?.logoSize || 32;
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
        extra: { mt: 1 },
    });
    const subtitleTypographySx = buildTypographySxFromSettings(themeConfig.fonts?.header3, {
        fallbackColor: themeConfig.colors.text.secondary,
        fallbackSize: "12px",
        fallbackWeight: 600,
    });

    const Toast = Swal.mixin({
        toast: true,
        position: "top-end",
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true,
        didOpen: (toast) => {
            toast.onmouseenter = Swal.stopTimer;
            toast.onmouseleave = Swal.resumeTimer;
        },
    });

    const handleCustomerTypeChange = useCallback((event) => {
        setValue("customerType", event.target.value);
        setCustomerType(event.target.value);
    }, [setValue]);

    const uploadFile = async (selectedFile, type) => {
        try {
            const formData = new FormData();
            formData.append("file", selectedFile);
            formData.append("type", type);
            const response = await apiClient.post("/media/upload", formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });
            console.log("File Upload Response:", response.data);
            return response.data;
        } catch (error) {
            console.error("File upload failed:", error);
            throw new Error("File upload failed. Please try again.");
        }
    };

    useEffect(() => {
        const fetchSignUpTemplate = async () => {
            try {
                setTemplateLoading(true);
                console.log("Fetching signUp template for vendor ID:", vendorId);
                const templateData = await LoginTemplateService.getSignUpTemplate({
                    path: "signup",
                    vendor_id: vendorId ? parseInt(vendorId) : null,
                });
                console.log("SignUp template data received:", templateData);
                const components = templateData?.data?.components || templateData?.components;
                setSignUpTemplateData(components);

                const resolvedId = resolveTemplateId(templateData);
                if (resolvedId && resolvedId > 1) {
                    setPageThemeId(resolvedId);
                }
            } catch (error) {
                console.error("Failed to fetch signUp template:", error);
                setSignUpTemplateData(null);
            } finally {
                setTemplateLoading(false);
            }
        };

        fetchSignUpTemplate();
    }, [vendorId]);

    const onSubmit = async (data) => {
        if (isSubmitting) return;
        setIsSubmitting(true);

        try {
            const combinedData = { ...data };

            if (!formRef.current?.captcha || formRef.current?.captcha !== "VALIDATED") {
                setResetCaptcha((current) => !current);
                Toast.fire({ icon: "error", title: "Please complete the puzzle verification." });
                setIsSubmitting(false);
                return;
            }

            const captchaResponse = await AuthService.getCaptchaValidate({
                captchaId: formRef.current.captchaID,
                captchaText: formRef.current.captcha,
            });

            if (captchaResponse.status === 200 || captchaResponse.status === 201 || captchaResponse.data === "VALIDATED") {
                const [fileResponse] = await Promise.all([
                    file ? uploadFile(file, "br_document") : Promise.resolve(null),
                ]);

                const formSubmissionData = { ...combinedData, fileResponse };

                await AuthService.getUserSignup({
                    formSubmissionData,
                    vendorId: vendorId ? parseInt(vendorId) : null,
                });

                Toast.fire({ icon: "success", title: "Signed up successfully" });
                navigate(`/login`);

            } else {
                throw new Error("Invalid CAPTCHA. Please try again.");
            }
        } catch (error) {
            console.error("Signup error:", error);
            Toast.fire({ icon: "error", title: error?.response?.data?.message || error.message || "Signup failed" });
        } finally {
            setResetCaptcha((current) => !current);
            setIsSubmitting(false);
        }
    };

    const handleFormSubmit = async () => {
        const isValid = await trigger();

        if (!isValid) {
            setResetCaptcha((current) => !current);
            Toast.fire({ icon: "error", title: "Please correct the highlighted fields and try again." });
            return;
        }

        handleSubmit(onSubmit)();
    };

    const handleCheckboxChange = useCallback((event) => {
        setIsChecked(event.target.checked);
    }, []);

    const handleOpenModal = useCallback((event) => {
        event.preventDefault();
        setOpenModal(true);
    }, []);

    const handleCloseModal = useCallback(() => {
        setOpenModal(false);
    }, []);

    const togglePasswordVisibility = useCallback(() => {
        setShowPassword((current) => !current);
    }, []);

    const toggleConfirmPasswordVisibility = useCallback(() => {
        setShowConfirmPassword((current) => !current);
    }, []);

    const preventCopyPaste = useCallback((event) => {
        event.preventDefault();
    }, []);

    const getHeroImageUrl = useCallback(() => {
        if (heroComponent?.props?.image) {
            return resolveMediaUrl(heroComponent.props.image, "hero");
        }
        return toImageSrc(SignUpImage);
    }, [heroComponent]);

    const getFieldTemplate = useCallback((name) => inputsByName[name] || defaultTemplateData.find((template) => template?.props?.name === name), [inputsByName]);

    const renderFormComponent = (template, index) => {
        switch (template?.type) {
            case "Header":
                return (
                    <Box key={index} textAlign="center" mb={2}>
                        <DynamicImage
                            src={brandLogoSrc}
                            alt={brandName}
                            sx={{
                                width: template?.props?.iconSize || { xs: 50, md: 60 },
                                height: template?.props?.iconSize || { xs: 50, md: 60 },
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

            case "Input": {
                const fieldName = fieldNameMap[template.props.name];
                if (!fieldName) return null;

                if (template.props.name === "phone") {
                    return (
                        <Grid key={index} item xs={12} sm={6}>
                            <CountryCode
                                title={<>{template.props.label} <span style={{ color: "red" }}>*</span></>}
                                message={errors.phone?.message}
                                {...register("phone")}
                            />
                        </Grid>
                    );
                }

                if (template.props.name === "password") {
                    return (
                        <Grid key={index} item xs={12} sm={6}>
                            <PasswordInput label={template.props.label} name="password" register={register} errors={errors} autoComplete="new-password" showStrengthIndicator={true} />
                        </Grid>
                    );
                }

                if (template.props.name === "confirmPassword") {
                    return (
                        <Grid key={index} item xs={12} sm={6}>
                            <PasswordInput label={template.props.label} name="confirmPassword" register={register} errors={errors} disableCopyPaste={true} />
                        </Grid>
                    );
                }

                return (
                    <Grid key={index} item xs={12} sm={6}>
                        <TextField
                            title={<>{template.props.label} <span style={{ color: "red" }}>*</span></>}
                            placeholder={template.props.placeholder}
                            type={template.props.inputType}
                            {...register(fieldName)}
                            error={!!errors[fieldName]}
                            message={errors[fieldName]?.message}
                        />
                    </Grid>
                );
            }

            case "Captcha":
                return (
                    <Box key={index} sx={{ mt: 1 }}>
                        <Captchar formRef={formRef} resetCaptcha={resetCaptcha} />
                    </Box>
                );

            case "Action":
                return (
                    <Box key={index} sx={{ textAlign: "left", marginBottom: 0.5, p: 0.3 }}>
                        <FormControlLabel
                            control={<Checkbox name="agreement" color="primary" checked={isChecked} onChange={handleCheckboxChange} />}
                            label={
                                <Typography variant="caption" sx={{ color: themeConfig.colors.text.secondary }}>
                                    {template.props.termsLabel || `By creating an account, I confirm that I've read and agree to ${themeConfig.brandName} Terms & Conditions.`}{" "}
                                    <Tooltip title="View Terms & Conditions" arrow placement="top">
                                        <RouterLink
                                            to="/terms-and-conditions"
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            style={{
                                                display: "inline-flex",
                                                verticalAlign: "middle",
                                                marginLeft: 2,
                                                textDecoration: "none",
                                            }}
                                        >
                                            <InfoOutlinedIcon
                                                sx={{
                                                    fontSize: 16,
                                                    color: themeConfig?.colors?.primary?.main || "primary.main",
                                                    verticalAlign: "middle",
                                                    transition: "color 0.2s ease, transform 0.2s ease",
                                                    "&:hover": {
                                                        color: themeConfig?.colors?.primary?.dark || themeConfig?.colors?.primary?.main,
                                                        transform: "scale(1.18)",
                                                    },
                                                }}
                                            />
                                        </RouterLink>
                                    </Tooltip>
                                </Typography>
                            }
                        />
                    </Box>
                );

            case "Button":
                return (
                    <Button
                        key={index}
                        variant={template.props.variant || "contained"}
                        type="submit"
                        fullWidth
                        sx={{
                            background: isChecked ? themeConfig.mainButtonColor.background : "gray",
                            color: themeConfig.mainButtonColor.color,
                            fontWeight: themeConfig.mainButtonColor.fontWeight,
                            textTransform: "none",
                            fontSize: { xs: "14px", md: "16px" },
                            borderRadius: "12px",
                            fontFamily: themeConfig.fonts?.primary,
                            py: { xs: 1, md: 1.2 },
                            "&:hover": { background: isChecked ? themeConfig.mainButtonColor.background : "gray", opacity: 0.9 },
                        }}
                        onClick={handleFormSubmit}
                        disabled={!isChecked}
                    >
                        {template.props.text}
                    </Button>
                );

            case "links":
                return (
                    <Box key={index}>
                        <Typography textAlign="center" fontSize={{ xs: "12px", md: "14px" }} mt={1} sx={{ color: themeConfig.colors.text.primary, fontFamily: themeConfig.fonts?.primary }}>
                            {template.props.loginTextLabel && (
                                <>
                                    {template.props.loginTextLabel.split("Login")[0]}
                                    <Link href={loginUrl} variant="body2" sx={{ color: themeConfig.colors.primary }}>
                                        Login
                                    </Link>
                                </>
                            )}
                        </Typography>
                        <Typography textAlign="center" fontSize={{ xs: "12px", md: "14px" }} mt={0.5} sx={{ color: themeConfig.colors.text.primary, fontFamily: themeConfig.fonts?.primary }}>
                            Back to{" "}
                            <Link href={homeUrl} variant="body2" sx={{ color: themeConfig.colors.primary }}>
                                Home
                            </Link>
                        </Typography>
                    </Box>
                );

            default:
                return null;
        }
    };

    const sharedProps = {
        dispatch,
        register,
        handleSubmit,
        errors,
        watch,
        setValue,
        trigger,
        formRef,
        resetCaptcha,
        file,
        setFile,
        customerType,
        setCustomerType,
        handleCustomerTypeChange,
        isChecked,
        setIsChecked,
        handleCheckboxChange,
        openModal,
        setOpenModal,
        handleOpenModal,
        handleCloseModal,
        isSubmitting,
        showPassword,
        showConfirmPassword,
        togglePasswordVisibility,
        toggleConfirmPasswordVisibility,
        preventCopyPaste,
        templateLoading,
        signUpTemplateData,
        defaultTemplateData,
        templateComponents,
        headerComponent,
        heroComponent,
        actionComponent,
        buttonComponent,
        linksComponent,
        inputComponents,
        inputsByName,
        getFieldTemplate,
        passwordValue,
        passwordStrengthScore,
        passwordStrengthWidth,
        primaryColor,
        themeConfig,
        titleTypographySx,
        subtitleTypographySx,
        brandLogoSrc,
        brandName,
        logoSize,
        logoRadius,
        shopSlug,
        vendorId,
        loginUrl,
        homeUrl,
        title,
        subtitle,
        termsLabel,
        buttonText,
        loginTextLabel,
        backHomeLabel,
        onSubmit,
        handleFormSubmit,
        renderFormComponent,
        getHeroImageUrl,
    };

    return SelectedComponent ? <SelectedComponent {...sharedProps} /> : null;
};

export default SignUp;
