import PropTypes from "prop-types";
import { Link } from "@/lib/router";
import { Box, Button, Container, Grid, Stack, TextField, Typography } from "@mui/material";
import { Mail, MapPin, Phone } from "lucide-react";
import LoadingSpinner from "../../../../components/loading-animation/LoadingSpinner.jsx";
import { ContactUsTemplateProps } from "../ContactUs.type.js";

const contactIconMap = {
    email: Mail,
    phone: Phone,
    address: MapPin,
};

const getContactLabel = (type) => {
    if (type === "phone") return "Phone";
    if (type === "email") return "E-mail";
    if (type === "address") return "Address";
    return type || "Contact";
};

const PageHeader = ({ title, subTitle, accent }) => (
    <Box
        component="section"
        sx={{
            borderBottom: "1px solid rgba(255,255,255,0.12)",
            background: `radial-gradient(circle at top, ${accent}22 0, transparent 40%), linear-gradient(135deg, #10100e 0%, #070706 100%)`,
        }}
    >
        <Container maxWidth="xl" sx={{ py: { xs: 4, md: 6 }, textAlign: "center" }}>
            <Typography
                component="h1"
                sx={{
                    fontFamily: "Georgia, serif",
                    fontSize: { xs: 38, md: 58 },
                    lineHeight: 1.05,
                    color: accent,
                    mb: 2,
                }}
            >
                {title}
            </Typography>
            {subTitle && (
                <Typography sx={{ mt: 2, mx: "auto", maxWidth: 640, color: "rgba(255,255,255,0.62)", fontSize: 14, lineHeight: 1.8 }}>
                    {subTitle}
                </Typography>
            )}
        </Container>
    </Box>
);

const ContactInfoCard = ({ type, value, accent }) => {
    const Icon = contactIconMap[type] || Mail;

    return (
        <Box
            sx={{
                display: "flex",
                alignItems: "center",
                gap: 2.5,
                border: `1px solid ${accent}55`,
                backgroundColor: "rgba(255,255,255,0.055)",
                p: 2.5,
                transition: "border-color 0.2s ease, transform 0.2s ease",
                "&:hover": {
                    borderColor: accent,
                    transform: "translateY(-2px)",
                },
            }}
        >
            <Box
                sx={{
                    width: 48,
                    height: 48,
                    borderRadius: "50%",
                    background: `linear-gradient(135deg, ${accent}, ${accent}99)`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#11100d",
                    flexShrink: 0,
                }}
            >
                <Icon size={20} />
            </Box>
            <Box>
                <Typography sx={{ fontSize: 11, letterSpacing: "0.3em", textTransform: "uppercase", color: "rgba(255,255,255,0.50)" }}>
                    {getContactLabel(type)}
                </Typography>
                <Typography sx={{ fontFamily: "Georgia, serif", fontSize: 19, color: "rgba(255,255,255,0.90)", mt: 0.5 }}>
                    {value || "Not provided"}
                </Typography>
            </Box>
        </Box>
    );
};

const FormField = ({ label, name, value, placeholder, type = "text", multiline, rows, onChange, accent, disabled }) => (
    <Box component="label" sx={{ display: "block" }}>
        <Typography sx={{ fontSize: 11, letterSpacing: "0.25em", textTransform: "uppercase", color: "rgba(255,255,255,0.52)", mb: 1 }}>
            {label}
        </Typography>
        <TextField
            name={name}
            disabled={disabled}
            required={name === "email" || name === "message"}
            value={value}
            onChange={onChange}
            type={type}
            placeholder={placeholder}
            fullWidth
            multiline={multiline}
            rows={rows}
            InputProps={{
                sx: {
                    borderRadius: 0,
                    color: "rgba(255,255,255,0.88)",
                    backgroundColor: "rgba(255,255,255,0.055)",
                    "& fieldset": { borderColor: "rgba(255,255,255,0.14)" },
                    "&:hover fieldset": { borderColor: `${accent}aa` },
                    "&.Mui-focused fieldset": { borderColor: accent },
                    "& textarea": { resize: "none" },
                },
            }}
            inputProps={{ maxLength: name === "message" ? 5000 : name === "email" ? 254 : name === "contact" ? 20 : 100, "aria-label": label || name, sx: { "&::placeholder": { color: "rgba(255,255,255,0.36)", opacity: 1 } } }}
        />
    </Box>
);

const ContactForm = ({ pageContent, formData, onInputChange, onSendMessage, accent, isSending }) => (
    <Box
        component="form"
        onSubmit={onSendMessage} aria-busy={isSending}
        sx={{
            border: `1px solid ${accent}55`,
            backgroundColor: "rgba(255,255,255,0.055)",
            p: { xs: 3, md: 4 },
        }}
    >
        <Box sx={{ mb: 3 }}>
            <Typography sx={{ fontFamily: "Georgia, serif", fontSize: 28, color: accent }}>
                {pageContent?.mainTitle}
            </Typography>
            <Typography sx={{ fontSize: 14, color: "rgba(255,255,255,0.58)", mt: 0.75 }}>
                {pageContent?.subTitle}
            </Typography>
        </Box>
        <Grid container spacing={2.5}>
            <Grid item xs={12} md={6}>
                <FormField label={pageContent?.firstNameLabel} name="firstName" value={formData.firstName} placeholder={pageContent?.firstNamePlaceholder} onChange={onInputChange} accent={accent} disabled={isSending} />
            </Grid>
            <Grid item xs={12} md={6}>
                <FormField label={pageContent?.lastNameLabel} name="lastName" value={formData.lastName} placeholder={pageContent?.lastNamePlaceholder} onChange={onInputChange} accent={accent} disabled={isSending} />
            </Grid>
            <Grid item xs={12} md={6}>
                <FormField label={pageContent?.emailLabel} name="email" value={formData.email} type="email" placeholder={pageContent?.emailPlaceholder} onChange={onInputChange} accent={accent} disabled={isSending} />
            </Grid>
            <Grid item xs={12} md={6}>
                <FormField label={pageContent?.contactLabel} name="contact" value={formData.contact} placeholder={pageContent?.contactPlaceholder} onChange={onInputChange} accent={accent} disabled={isSending} />
            </Grid>
            <Grid item xs={12}>
                <FormField label={pageContent?.messageLabel} name="message" value={formData.message} placeholder={pageContent?.messagePlaceholder} onChange={onInputChange} accent={accent} disabled={isSending} multiline rows={5} />
            </Grid>
            <Grid item xs={12}>
                <Button
                    type="submit"
                    disabled={isSending}
                    fullWidth
                    sx={{
                        py: 1.45,
                        borderRadius: 0,
                        backgroundColor: accent,
                        color: "#11100d",
                        fontWeight: 900,
                        letterSpacing: "0.08em",
                        textTransform: "uppercase",
                        boxShadow: "none",
                        "&:hover": { backgroundColor: accent, boxShadow: "none" },
                    }}
                >
                    {isSending ? "Sending…" : pageContent?.buttonText}
                </Button>
            </Grid>
        </Grid>
    </Box>
);

const ContactUsBlack = ({ isPageLoading, pageContent, formData, themeConfig, onInputChange, onSendMessage, isSending }) => {
    if (isPageLoading) return <LoadingSpinner />;

    const accent = themeConfig?.colors?.primary?.main || "#c9a45c";

    return (
        <Box sx={{ minHeight: "100vh", backgroundColor: "#070706", color: "rgba(255,255,255,0.88)" }}>
            <PageHeader title={pageContent?.pageTitle || "Get in Touch"} subTitle={pageContent?.pageSubTitle} accent={accent} />
            <Container maxWidth="xl" sx={{ py: { xs: 8, md: 10 } }}>
                <Grid container spacing={{ xs: 5, lg: 6 }}>
                    <Grid item xs={12} lg={5}>
                        <Stack spacing={3}>
                            <Box>
                                <Typography sx={{ fontFamily: "Georgia, serif", fontSize: { xs: 32, md: 40 }, mb: 1.5, color: "#fff" }}>
                                    {pageContent?.contactCardTitle}
                                </Typography>
                                <Typography sx={{ fontSize: 14, color: "rgba(255,255,255,0.58)", maxWidth: 460, lineHeight: 1.8 }}>
                                    {pageContent?.pageSubTitle}
                                </Typography>
                            </Box>
                            <Stack spacing={2}>
                                {pageContent?.contacts?.map((contact) => (
                                    <ContactInfoCard key={contact.id || `${contact.type}-${contact.value}`} type={contact.type} value={contact.value} accent={accent} />
                                ))}
                            </Stack>
                            {pageContent?.image && (
                                <Box
                                    component="img"
                                    src={encodeURI(`${process.env.NEXT_PUBLIC_BASE_URL}/media/${pageContent.image}?type=banner`)}
                                    sx={{ width: "100%", height: 220, objectFit: "cover", border: `1px solid ${accent}55` }}
                                />
                            )}
                        </Stack>
                    </Grid>
                    <Grid item xs={12} lg={7}>
                        <ContactForm pageContent={pageContent} formData={formData} onInputChange={onInputChange} onSendMessage={onSendMessage} accent={accent} isSending={isSending} />
                    </Grid>
                </Grid>
            </Container>
        </Box>
    );
};

PageHeader.propTypes = {
    title: PropTypes.string,
    subTitle: PropTypes.string,
    accent: PropTypes.string.isRequired,
};
ContactInfoCard.propTypes = {
    type: PropTypes.string,
    value: PropTypes.string,
    accent: PropTypes.string.isRequired,
};
FormField.propTypes = {
    disabled: PropTypes.bool,
    label: PropTypes.string,
    name: PropTypes.string.isRequired,
    value: PropTypes.string,
    placeholder: PropTypes.string,
    type: PropTypes.string,
    multiline: PropTypes.bool,
    rows: PropTypes.number,
    onChange: PropTypes.func,
    accent: PropTypes.string.isRequired,
};
ContactForm.propTypes = {
    isSending: PropTypes.bool,
    pageContent: PropTypes.object,
    formData: PropTypes.object,
    onInputChange: PropTypes.func,
    onSendMessage: PropTypes.func,
    accent: PropTypes.string.isRequired,
};
ContactUsBlack.propTypes = ContactUsTemplateProps;

export default ContactUsBlack;
