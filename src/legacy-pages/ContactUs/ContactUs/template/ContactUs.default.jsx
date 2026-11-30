import PropTypes from "prop-types";
import {Avatar, Box, Button, Grid, InputAdornment, Paper, Stack, TextField, Typography} from "@mui/material";
import EmailIcon from "@mui/icons-material/Email";
import PhoneIcon from "@mui/icons-material/Phone";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import LoadingSpinner from "../../../../components/loading-animation/LoadingSpinner.jsx";
import {ContactUsTemplateProps} from "../ContactUs.type.js";

const ContactSection = ({type, value, colors}) => {
    const renderIcon = () => {
        switch (type) {
            case "phone":
                return <PhoneIcon sx={{fontSize: 30, color: colors.text.secondary}}/>;
            case "email":
                return <EmailIcon sx={{fontSize: 30, color: colors.text.secondary}}/>;
            case "address":
                return <LocationOnIcon sx={{fontSize: 30, color: colors.text.secondary}}/>;
            default:
                return null;
        }
    };

    const label = type === "phone" ? "Phone Number" : type === "email" ? "E-mail" : "Address";

    return (
        <Paper
            elevation={1}
            sx={{
                width: "100%",
                p: 2.5,
                borderRadius: "18px",
                display: "flex",
                alignItems: "center",
                border: `1px solid ${colors?.secondary.main}`,
                gap: 2,
            }}
        >
            <Avatar sx={{background: colors?.secondary?.main, width: 45, height: 45}}>
                {renderIcon()}
            </Avatar>
            <Box>
                <Typography sx={{fontSize: "0.9rem", color: colors.text.secondary, textTransform: "uppercase"}}>
                    {label}
                </Typography>
                <Typography sx={{fontWeight: 600, fontSize: "1.1rem", color: colors.text.primary}}>
                    {value || "Not provided"}
                </Typography>
            </Box>
        </Paper>
    );
};

const ContactUsDefault = ({isPageLoading, pageContent, formData, themeConfig, onInputChange, onSendMessage, isSending}) => {
    const {colors} = themeConfig;

    if (isPageLoading) return <LoadingSpinner/>;

    return (
        <Box
            sx={{
                px: {xs: 2, md: 8, lg: 20},
                py: 5,
                borderRadius: 2,
                backgroundColor: colors.background.neutral,
                width: "100%",
                height: "100%",
            }}
        >
            <Typography variant="h2" sx={{textAlign: "center", fontWeight: 700, color: colors?.primary?.main}}>
                {pageContent?.pageTitle}
            </Typography>
            <Typography sx={{textAlign: "center", mt: 1, color: colors.text.secondary, fontSize: "1.1rem"}}>
                {pageContent?.pageSubTitle}
            </Typography>

            <Grid container spacing={4} mt={4}>
                <Grid item xs={12} md={6}>
                    <Paper
                        elevation={3}
                        sx={{
                            p: 4,
                            borderRadius: "24px",
                            height: "100%",
                            backgroundImage: `linear-gradient(to top right, ${colors?.secondary.main}, #FFFFFF 50%, #FFFFFF)`,
                        }}
                    >
                        <Typography sx={{fontWeight: 600, color: colors.text.secondary, mb: 2, fontSize: "1.1rem"}}>
                            {pageContent?.contactCardTitle}
                        </Typography>
                        <Stack spacing={3} width="100%" justifyContent="center" alignItems="center">
                            {pageContent?.contacts?.map((contact) => (
                                <ContactSection key={contact.id} type={contact.type} value={contact.value} colors={colors}/>
                            ))}
                            {pageContent?.image && (
                                <Box
                                    component="img"
                                    src={encodeURI(`${process.env.NEXT_PUBLIC_BASE_URL}/media/${pageContent.image}?type=banner`)}
                                    sx={{width: "100%", height: 150, borderRadius: "18px", objectFit: "cover"}}
                                />
                            )}
                        </Stack>
                    </Paper>
                </Grid>

                <Grid item xs={12} md={6}>
                    <Paper elevation={3} sx={{p: 4, borderRadius: "24px", height: "100%"}}>
                        <Typography sx={{fontSize: "1.5rem", fontWeight: 700, mb: 1}}>
                            {pageContent?.mainTitle}
                        </Typography>
                        <Typography sx={{fontSize: "1rem", mb: 3, color: colors.text.primary, fontWeight: 400}}>
                            {pageContent?.subTitle}
                        </Typography>
                        <Grid container spacing={2} component="form" onSubmit={onSendMessage} aria-busy={isSending}>
                            <Grid item xs={12} sm={6}>
                                <Typography sx={{mb: 0.5, fontWeight: 600}}>{pageContent?.firstNameLabel}</Typography>
                                <TextField name="firstName" disabled={isSending} inputProps={{maxLength: 100, "aria-label": "First name"}} value={formData.firstName} onChange={onInputChange} fullWidth placeholder={pageContent?.firstNamePlaceholder} InputProps={{sx: {bgcolor: colors.background.paper, borderRadius: 3}}}/>
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <Typography sx={{mb: 0.5, fontWeight: 600}}>{pageContent?.lastNameLabel}</Typography>
                                <TextField name="lastName" disabled={isSending} inputProps={{maxLength: 100, "aria-label": "Last name"}} value={formData.lastName} onChange={onInputChange} fullWidth placeholder={pageContent?.lastNamePlaceholder} InputProps={{sx: {bgcolor: colors.background.paper, borderRadius: 3}}}/>
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <Typography sx={{mb: 0.5, fontWeight: 600}}>{pageContent?.emailLabel}</Typography>
                                <TextField name="email" disabled={isSending} inputProps={{maxLength: 254, "aria-label": "Email"}} required type="email" value={formData.email} onChange={onInputChange} fullWidth placeholder={pageContent?.emailPlaceholder} InputProps={{sx: {bgcolor: colors.background.paper, borderRadius: 3}}}/>
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <Typography sx={{mb: 0.5, fontWeight: 600}}>{pageContent?.contactLabel}</Typography>
                                <TextField
                                    name="contact" disabled={isSending} inputProps={{maxLength: 20, "aria-label": "Contact number"}}
                                    value={formData.contact}
                                    onChange={onInputChange}
                                    fullWidth
                                    placeholder={pageContent?.contactPlaceholder}
                                    InputProps={{startAdornment: <InputAdornment position="start">+94</InputAdornment>, sx: {bgcolor: colors.background.paper, borderRadius: 3}}}
                                />
                            </Grid>
                            <Grid item xs={12}>
                                <Typography sx={{fontWeight: 600, mb: 0.5}}>{pageContent?.messageLabel}</Typography>
                                <TextField name="message" disabled={isSending} inputProps={{maxLength: 5000, "aria-label": "Message"}} required value={formData.message} onChange={onInputChange} placeholder={pageContent?.messagePlaceholder} fullWidth multiline rows={4} InputProps={{sx: {bgcolor: colors.background.paper, borderRadius: 3}}}/>
                            </Grid>
                            <Grid item xs={12} sx={{textAlign: "center", mt: 2}}>
                                <Button
                                    type="submit"
                                    disabled={isSending}
                                    sx={{
                                        color: colors.background.paper,
                                        px: 4,
                                        py: 1.5,
                                        borderRadius: 3,
                                        fontWeight: 700,
                                        textTransform: "none",
                                        backgroundColor: colors?.primary?.main,
                                        width: {xs: "100%", sm: "50%"},
                                    }}
                                >
                                    {isSending ? "Sending…" : pageContent?.buttonText}
                                </Button>
                            </Grid>
                        </Grid>
                    </Paper>
                </Grid>
            </Grid>
        </Box>
    );
};

ContactSection.propTypes = {
    type: PropTypes.string,
    value: PropTypes.string,
    colors: PropTypes.object,
};
ContactUsDefault.propTypes = ContactUsTemplateProps;

export default ContactUsDefault;
