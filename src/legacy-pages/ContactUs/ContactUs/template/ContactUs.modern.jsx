import React from "react";
import PropTypes from "prop-types";
import {
    alpha,
    Avatar,
    Box,
    Button,
    Chip,
    Container,
    Grid,
    InputAdornment,
    Paper,
    Stack,
    TextField,
    Typography,
} from "@mui/material";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import SendIcon from "@mui/icons-material/Send";
import LoadingSpinner from "../../../../components/loading-animation/LoadingSpinner.jsx";
import { ContactUsTemplateProps } from "../ContactUs.type.js";

const ModernContactCard = ({ type, value, primaryColor, secondaryColor }) => {
    const renderIcon = () => {
        switch (type) {
            case "phone":
                return <PhoneOutlinedIcon sx={{ fontSize: 22, color: primaryColor }} />;
            case "email":
                return <EmailOutlinedIcon sx={{ fontSize: 22, color: primaryColor }} />;
            case "address":
                return <LocationOnOutlinedIcon sx={{ fontSize: 22, color: primaryColor }} />;
            default:
                return null;
        }
    };

    const label = type === "phone" ? "Phone Number" : type === "email" ? "E-mail Address" : "Office Location";

    return (
        <Paper
            elevation={0}
            sx={{
                width: "100%",
                p: 2,
                borderRadius: "16px",
                display: "flex",
                alignItems: "center",
                bgcolor: "#FFFFFF",
                border: "1px solid #E2E8F0",
                gap: 2,
                transition: "all 0.25s ease",
                "&:hover": {
                    borderColor: alpha(primaryColor, 0.4),
                    boxShadow: `0 6px 18px ${alpha(primaryColor, 0.1)}`,
                    transform: "translateY(-2px)",
                },
            }}
        >
            <Avatar
                sx={{
                    background: alpha(primaryColor, 0.1),
                    width: 44,
                    height: 44,
                    borderRadius: "12px",
                }}
            >
                {renderIcon()}
            </Avatar>
            <Box>
                <Typography sx={{ fontSize: "0.75rem", color: "#64748B", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.04em" }}>
                    {label}
                </Typography>
                <Typography sx={{ fontWeight: 700, fontSize: "0.95rem", color: "#0F172A" }}>
                    {value || "Not provided"}
                </Typography>
            </Box>
        </Paper>
    );
};

const ContactUsModern = ({
    isPageLoading,
    pageContent,
    formData,
    themeConfig,
    onInputChange,
    onSendMessage,
    isSending,
}) => {
    if (isPageLoading) return <LoadingSpinner />;

    const palette = themeConfig?.palette || themeConfig?.selectedPalette;
    const primaryColor = palette?.primary || themeConfig?.colors?.primary?.main || "#0EA5E9";
    const secondaryColor = palette?.secondary || themeConfig?.colors?.secondary?.main || "#38BDF8";

    return (
        <Container maxWidth="xl" sx={{ py: 3 }}>
            <Paper
                elevation={0}
                sx={{
                    px: { xs: 2.5, md: 4 },
                    py: 3,
                    overflow: "hidden",
                    borderRadius: "28px",
                    border: `1.5px solid ${alpha(primaryColor, 0.25)}`,
                    boxShadow: `0 30px 60px -15px ${alpha(primaryColor, 0.12)}, 0 0 0 1px rgba(255, 255, 255, 0.8) inset`,
                    background: `radial-gradient(circle at 10% 20%, ${alpha(primaryColor, 0.05)} 0%, transparent 40%), radial-gradient(circle at 90% 80%, ${alpha(secondaryColor, 0.05)} 0%, transparent 40%), #FFFFFF`,
                }}
            >
                {/* Header Tag */}
                <Box sx={{ textAlign: "center", mb: 4.5 }}>
                    <Typography
                        variant="h3"
                        sx={{
                            textAlign: "center",
                            fontWeight: 900,
                            letterSpacing: "-0.03em",
                            fontSize: { xs: "1.75rem", sm: "2.3rem", md: "2.75rem" },
                            color: "#0F172A",
                        }}
                    >
                        {pageContent?.pageTitle || "Contact Our Team"}
                    </Typography>

                    <Typography
                        sx={{
                            textAlign: "center",
                            mt: 1,
                            color: "#64748B",
                            fontSize: "1rem",
                            maxWidth: 600,
                            mx: "auto",
                        }}
                    >
                        {pageContent?.pageSubTitle || "Have a question or want to work together? We're here to help!"}
                    </Typography>
                </Box>

                <Grid container spacing={4}>
                    {/* Left Column: Contact Cards */}
                    <Grid item xs={12} md={5}>
                        <Paper
                            elevation={0}
                            sx={{
                                p: 3.5,
                                borderRadius: "22px",
                                height: "100%",
                                background: "#F8FAFC",
                                border: "1.5px solid #E2E8F0",
                                display: "flex",
                                flexDirection: "column",
                                justifyContent: "space-between",
                            }}
                        >
                            <Box>
                                <Typography
                                    variant="h5"
                                    sx={{
                                        fontWeight: 800,
                                        color: "#0F172A",
                                        mb: 1,
                                    }}
                                >
                                    {pageContent?.contactCardTitle || "We are here for you"}
                                </Typography>

                                <Typography
                                    sx={{
                                        color: "#64748B",
                                        fontSize: "0.88rem",
                                        lineHeight: 1.5,
                                        mb: 3,
                                    }}
                                >
                                    Reach out to our customer care team via phone, email, or visit our local showroom.
                                </Typography>

                                <Stack spacing={2} sx={{ my: 2 }}>
                                    {(pageContent?.contacts || []).map((contact) => (
                                        <ModernContactCard
                                            key={contact.id}
                                            type={contact.type}
                                            value={contact.value}
                                            primaryColor={primaryColor}
                                            secondaryColor={secondaryColor}
                                        />
                                    ))}
                                </Stack>
                            </Box>

                            {pageContent?.image && (
                                <Box sx={{ mt: 3, textAlign: "center" }}>
                                    <Box
                                        component="img"
                                        src={encodeURI(`${process.env.NEXT_PUBLIC_BASE_URL}/media/${pageContent.image}?type=banner`)}
                                        alt="Contact Visual"
                                        sx={{
                                            width: "100%",
                                            height: 160,
                                            borderRadius: "16px",
                                            objectFit: "cover",
                                        }}
                                    />
                                </Box>
                            )}
                        </Paper>
                    </Grid>

                    {/* Right Column: Message Form */}
                    <Grid item xs={12} md={7}>
                        <Paper
                            elevation={0}
                            sx={{
                                p: { xs: 2.5, md: 4 },
                                borderRadius: "22px",
                                background: "#FFFFFF",
                                border: "1.5px solid #E2E8F0",
                                boxShadow: "0 10px 30px -10px rgba(0, 0, 0, 0.04)",
                            }}
                        >
                            <Typography
                                variant="h5"
                                sx={{ fontWeight: 800, color: "#0F172A", mb: 0.5 }}
                            >
                                {pageContent?.mainTitle || "Send Us a Message"}
                            </Typography>
                            <Typography
                                sx={{ color: "#64748B", fontSize: "0.9rem", mb: 3 }}
                            >
                                {pageContent?.subTitle || "Feel free to contact us with your questions or inquiries."}
                            </Typography>

                        <Grid container spacing={2.5} component="form" onSubmit={onSendMessage} aria-busy={isSending}>
                                <Grid item xs={12} sm={6}>
                                    <Typography sx={{ mb: 0.6, fontWeight: 700, fontSize: "0.82rem", color: "#334155", textTransform: "uppercase" }}>
                                        {pageContent?.firstNameLabel || "First Name"}
                                    </Typography>
                                    <TextField
                                        name="firstName" disabled={isSending} inputProps={{maxLength: 100, "aria-label": "First name"}}
                                        value={formData.firstName}
                                        onChange={onInputChange}
                                        fullWidth
                                        placeholder={pageContent?.firstNamePlaceholder || "John"}
                                        InputProps={{
                                            sx: { bgcolor: "#F8FAFC", borderRadius: "12px" },
                                        }}
                                    />
                                </Grid>

                                <Grid item xs={12} sm={6}>
                                    <Typography sx={{ mb: 0.6, fontWeight: 700, fontSize: "0.82rem", color: "#334155", textTransform: "uppercase" }}>
                                        {pageContent?.lastNameLabel || "Last Name"}
                                    </Typography>
                                    <TextField
                                        name="lastName" disabled={isSending} inputProps={{maxLength: 100, "aria-label": "Last name"}}
                                        value={formData.lastName}
                                        onChange={onInputChange}
                                        fullWidth
                                        placeholder={pageContent?.lastNamePlaceholder || "Doe"}
                                        InputProps={{
                                            sx: { bgcolor: "#F8FAFC", borderRadius: "12px" },
                                        }}
                                    />
                                </Grid>

                                <Grid item xs={12} sm={6}>
                                    <Typography sx={{ mb: 0.6, fontWeight: 700, fontSize: "0.82rem", color: "#334155", textTransform: "uppercase" }}>
                                        {pageContent?.emailLabel || "E-mail"}
                                    </Typography>
                                    <TextField
                                        name="email" disabled={isSending} inputProps={{maxLength: 254, "aria-label": "Email"}} required
                                        type="email"
                                        value={formData.email}
                                        onChange={onInputChange}
                                        fullWidth
                                        placeholder={pageContent?.emailPlaceholder || "john@example.com"}
                                        InputProps={{
                                            sx: { bgcolor: "#F8FAFC", borderRadius: "12px" },
                                        }}
                                    />
                                </Grid>

                                <Grid item xs={12} sm={6}>
                                    <Typography sx={{ mb: 0.6, fontWeight: 700, fontSize: "0.82rem", color: "#334155", textTransform: "uppercase" }}>
                                        {pageContent?.contactLabel || "Contact Number"}
                                    </Typography>
                                    <TextField
                                        name="contact" disabled={isSending} inputProps={{maxLength: 20, "aria-label": "Contact number"}}
                                        value={formData.contact}
                                        onChange={onInputChange}
                                        fullWidth
                                        placeholder={pageContent?.contactPlaceholder || "712345678"}
                                        InputProps={{
                                            startAdornment: <InputAdornment position="start">+94</InputAdornment>,
                                            sx: { bgcolor: "#F8FAFC", borderRadius: "12px" },
                                        }}
                                    />
                                </Grid>

                                <Grid item xs={12}>
                                    <Typography sx={{ mb: 0.6, fontWeight: 700, fontSize: "0.82rem", color: "#334155", textTransform: "uppercase" }}>
                                        {pageContent?.messageLabel || "Message"}
                                    </Typography>
                                    <TextField
                                        name="message" disabled={isSending} inputProps={{maxLength: 5000, "aria-label": "Message"}} required
                                        value={formData.message}
                                        onChange={onInputChange}
                                        placeholder={pageContent?.messagePlaceholder || "How can we assist you?"}
                                        fullWidth
                                        multiline
                                        rows={4}
                                        InputProps={{
                                            sx: { bgcolor: "#F8FAFC", borderRadius: "12px" },
                                        }}
                                    />
                                </Grid>

                                <Grid item xs={12} sx={{ pt: 1 }}>
                                    <Button
                                        type="submit"
                                    disabled={isSending}
                                        variant="contained"
                                        endIcon={<SendIcon sx={{ fontSize: 18 }} />}
                                        sx={{
                                            py: 1.4,
                                            px: 4,
                                            borderRadius: "14px",
                                            fontWeight: 800,
                                            textTransform: "none",
                                            fontSize: "0.95rem",
                                            background: `linear-gradient(135deg, ${primaryColor} 0%, ${secondaryColor} 100%)`,
                                            boxShadow: `0 10px 24px -6px ${alpha(primaryColor, 0.45)}`,
                                            color: "#FFFFFF",
                                            transition: "all 0.25s ease",
                                            "&:hover": {
                                                transform: "translateY(-1px)",
                                                boxShadow: `0 14px 28px -4px ${alpha(primaryColor, 0.55)}`,
                                            },
                                        }}
                                    >
                                        {isSending ? "Sending…" : (pageContent?.buttonText || "Send a Message")}
                                    </Button>
                                </Grid>
                            </Grid>
                        </Paper>
                    </Grid>
                </Grid>
            </Paper>
        </Container>
    );
};

ContactUsModern.propTypes = ContactUsTemplateProps;

export default ContactUsModern;
