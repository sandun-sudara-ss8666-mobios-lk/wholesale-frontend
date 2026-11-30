/* eslint-disable react/prop-types */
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

import FooterVendor from "../../../../components/footer/Footer";
import LoadingSpinner from "../../../../components/loading-animation/LoadingSpinner.jsx";
import { Link as RouterLink } from "@/lib/router";

const SignUpDefault = ({
    handleSubmit,
    onSubmit,
    templateLoading,
    templateComponents,
    renderFormComponent,
    getHeroImageUrl,
    openModal,
    handleCloseModal,
    themeConfig,
}) => {
    if (templateLoading) return <LoadingSpinner/>;

    return (
        <Box
            sx={{
                display: "flex",
                flexDirection: "column",
                minHeight: "100vh",
                position: {xs: "relative", md: "static"},
            }}
        >
            <Box
                sx={{
                    display: "flex",
                    justifyContent: "center",
                    flex: 1,
                    backgroundColor: themeConfig.colors.background.paper,
                }}
            >
                <Box
                    sx={{
                        display: "flex",
                        flexDirection: {xs: "column", md: "row"},
                        width: "100%",
                        maxWidth: "none",
                        border: "none",
                        overflow: "hidden",
                        m: {xs: 2, md: 0},
                        minHeight: "auto",
                    }}
                >
                    <Box
                        sx={{
                            display: {xs: "none", md: "flex"},
                            flex: 1,
                            minHeight: {md: "300px"},
                            backgroundImage: `url(${JSON.stringify(getHeroImageUrl())})`,
                            backgroundSize: "cover",
                            backgroundRepeat: "no-repeat",
                            backgroundPosition: "center",
                        }}
                    />

                    <Box
                        sx={{
                            flex: 1.2,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            padding: {xs: 1, sm: 2, md: 5},
                            minHeight: {xs: "100vh", md: "auto"},
                        }}
                    >
                        <Box
                            sx={{
                                width: "80%",
                                maxWidth: "none",
                                overflow: "auto",
                                maxHeight: "100%",
                                padding: {xs: 2, sm: 3, md: 4},
                                borderRadius: "20px",
                                backgroundColor: themeConfig?.colors?.primary?.lighter,
                                border: {md: `2px solid ${themeConfig?.colors?.primary?.main}`},
                                boxShadow: "none",
                                "&::-webkit-scrollbar": {width: "8px"},
                                "&::-webkit-scrollbar-track": {background: "transparent", borderRadius: "4px"},
                                "&::-webkit-scrollbar-thumb": {
                                    background: themeConfig.colors.text.disabled,
                                    borderRadius: "4px",
                                    "&:hover": {background: themeConfig.colors.text.disabled},
                                },
                                scrollbarWidth: "thin",
                                scrollbarColor: `${themeConfig.colors.text.disabled} transparent`,
                            }}
                        >
                            <>
                                {templateComponents.map((template, index) => {
                                    if (template?.type === "Header") return renderFormComponent(template, index);
                                    return null;
                                })}

                                <form onSubmit={handleSubmit(onSubmit)}>
                                    <Grid container spacing={1.5}>
                                        {templateComponents.map((template, index) => {
                                            if (template?.type === "Input") return renderFormComponent(template, index);
                                            return null;
                                        })}
                                    </Grid>

                                    {templateComponents.map((template, index) => {
                                        if (template?.type !== "Input" && template?.type !== "Header" && template?.type !== "links") {
                                            return renderFormComponent(template, index);
                                        }
                                        return null;
                                    })}

                                    <Dialog open={openModal} onClose={handleCloseModal} maxWidth="sm" fullWidth>
                                        <DialogTitle>Terms & Conditions</DialogTitle>
                                        <DialogContent dividers>
                                            <Typography paragraph>
                                                Welcome to {themeConfig.brandName}. Please read these Terms & Conditions (&quot;Terms&quot;) carefully
                                                before using our service.
                                            </Typography>
                                            <Typography paragraph>
                                                1. <b>Acceptance of Terms.</b> By accessing and using {themeConfig.brandName}
                                                services, you accept and agree to be bound by the terms and provision of this agreement. If you do
                                                not agree to abide by the above, please do not use this service.
                                            </Typography>
                                            <Typography paragraph>
                                                2. <b>Use License.</b> Permission is granted to temporarily download one copy of the materials on{" "}
                                                {themeConfig.brandName} for personal, non-commercial transitory viewing only.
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
                                                sx={{ color: themeConfig.colors.primary, textTransform: "none" }}
                                            >
                                                View Full Terms &amp; Conditions
                                            </Button>
                                            <Button
                                                onClick={handleCloseModal}
                                                sx={{
                                                    color: themeConfig.colors.primary,
                                                    backgroundColor: themeConfig.colors.primary,
                                                    "&:hover": {backgroundColor: themeConfig.colors.primary, opacity: 0.9},
                                                }}
                                                variant="contained"
                                                size="medium"
                                            >
                                                I UNDERSTAND
                                            </Button>
                                        </DialogActions>
                                    </Dialog>
                                </form>

                                {templateComponents.map((template, index) => {
                                    if (template?.type === "links") return renderFormComponent(template, index);
                                    return null;
                                })}
                            </>
                        </Box>
                    </Box>
                </Box>
            </Box>
            <Box
                sx={{
                    position: "sticky",
                    bottom: 0,
                    left: 0,
                    right: 0,
                    width: "100%",
                    backgroundColor: themeConfig.colors.background.paper,
                    zIndex: 1000,
                    boxShadow: themeConfig.custom.shadow.z1,
                }}
            >
                <FooterVendor/>
            </Box>
        </Box>
    );
};

export default SignUpDefault;
