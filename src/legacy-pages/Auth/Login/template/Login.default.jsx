/* eslint-disable react/prop-types */
import { Box, Typography } from "@mui/material";

import FooterVendor from "../../../../components/footer/Footer";
import LoadingSpinner from "../../../../components/loading-animation/LoadingSpinner.jsx";
import { LoginTemplateProps } from "../Login.type.js";

const LoginDefault = ({
    handleSubmit,
    templateComponents,
    templateLoading,
    templateError,
    onSubmit,
    themeConfig,
    renderFormComponent,
    getHeroImageUrl,
}) => {
    if (templateLoading) return <LoadingSpinner />;

    return (
        <Box
            sx={{
                display: "flex",
                flexDirection: "column",
                minHeight: "100vh",
                position: { xs: "relative", md: "static" },
            }}
        >
            <Box
                sx={{
                    display: "flex",
                    justifyContent: "center",
                    flex: 1,
                    backgroundColor: themeConfig?.colors?.background?.paper,
                }}
            >
                <Box
                    sx={{
                        display: "flex",
                        flexDirection: { xs: "column", md: "row" },
                        width: "100%",
                        maxWidth: "none",
                        border: "none",
                        overflow: "hidden",
                        m: { xs: 2, md: 0 },
                    }}
                >
                    <Box
                        sx={{
                            display: { xs: "none", md: "flex" },
                            flex: 1,
                            minHeight: { md: "300px" },
                            backgroundImage: `url(${JSON.stringify(getHeroImageUrl())})`,
                            backgroundSize: "cover",
                            backgroundRepeat: "no-repeat",
                            backgroundPosition: "center",
                        }}
                    />

                    <Box
                        sx={{
                            flex: 1,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            minHeight: { xs: "100vh", md: "auto" },
                        }}
                    >
                        <Box
                            component="form"
                            onSubmit={handleSubmit(onSubmit)}
                            sx={{
                                width: { xs: "100%", md: "100%" },
                                maxWidth: { xs: "100%", md: "600px" },
                                padding: { xs: 2, sm: 3, md: 4 },
                                borderRadius: "20px",
                                backgroundColor: themeConfig?.colors?.secondary?.main
                                    ? `${themeConfig?.colors?.secondary?.main}50`
                                    : "#D9D9D982",
                                border: { md: `2px solid ${themeConfig?.colors?.primary?.main}` },
                                boxShadow: { xs: themeConfig.custom.shadow.z1, md: themeConfig.custom.shadow.z8 },
                                height: "fit-content",
                            }}
                        >
                            {templateLoading ? (
                                <Box textAlign="center" py={4}>
                                    <Typography>Loading login form...</Typography>
                                </Box>
                            ) : templateError ? (
                                <Box>
                                    <Typography variant="body2" color="warning.main" textAlign="center" mb={2}>
                                        {templateError}.
                                    </Typography>
                                </Box>
                            ) : (
                                templateComponents.map((template, index) => renderFormComponent(template, index))
                            )}
                        </Box>
                    </Box>
                </Box>
            </Box>
            <Box
                sx={{
                    position: { xs: "fixed", md: "static" },
                    bottom: { xs: 0, md: "auto" },
                    left: { xs: 0, md: "auto" },
                    right: { xs: 0, md: "auto" },
                    width: { xs: "100%", md: "auto" },
                    zIndex: { xs: 1000, md: "auto" },
                }}
            >
                <FooterVendor />
            </Box>
        </Box>
    );
};

LoginDefault.propTypes = LoginTemplateProps;

export default LoginDefault;
