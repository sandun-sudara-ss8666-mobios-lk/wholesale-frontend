"use client";

import {motion} from "framer-motion";
import {Box, Typography} from "@mui/material";
import PropTypes from "prop-types";
import {useThemeConfig} from "../../context/themeHooks.js";
import {resolveShopBrandLogo, resolveShopBrandLogoRadius} from "../../utils/shopBrandLogo.js";


const LoadingWithLogo = ({headerProps = null, footerProps = null}) => {
    const {themeConfig} = useThemeConfig();
    const logoSrc = resolveShopBrandLogo({
        headerProps,
        footerProps,
        themeLogo: themeConfig?.logo,
    });
    const logoRadius = resolveShopBrandLogoRadius({
        headerProps,
        footerProps,
        themeLogoRadius: themeConfig?.logoRadius,
    });
    const logoAlt = `${themeConfig?.brandName || "Shop"} logo`;

    // Logo pulse animation
    const pulseVariants = {
        initial: {scale: 1, opacity: 1},
        animate: {
            scale: 1.1,
            opacity: 0.7,
            transition: {
                duration: 1,
                repeat: Infinity,
                repeatType: "reverse",
                ease: "easeInOut",
            },
        },
    };

    // Text fade animation
    const fadeVariants = {
        initial: {opacity: 0.5},
        animate: {
            opacity: 1,
            transition: {
                duration: 1.5,
                repeat: Infinity,
                repeatType: "reverse",
                ease: "easeInOut",
            },
        },
    };

    return (
        <Box
            sx={{
                height: "100vh",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                flexDirection: "column",
                gap: "20px",
                backgroundColor: "background.default",
            }}
        >

            {/* Logo / Brand with Pulse Animation */}
            <motion.div
                variants={pulseVariants}
                initial="initial"
                animate="animate"
                style={{
                    position: "relative",
                    zIndex: 10,
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                }}
            >
                <img
                    src={logoSrc}
                    alt={logoAlt}
                    style={{
                        width: 56,
                        height: 56,
                        objectFit: "contain",
                        borderRadius: logoRadius || undefined,
                    }}
                />
            </motion.div>

            {/* Loading text with Fade Animation */}
            <motion.div
                variants={fadeVariants}
                initial="initial"
                animate="animate"
            >
                <Typography
                    variant="body2"
                    sx={{
                        letterSpacing: "2px",
                        fontWeight: 500,
                        textAlign: "center",
                    }}
                >
                    Loading...
                </Typography>
            </motion.div>
        </Box>
    );
};

LoadingWithLogo.propTypes = {
    headerProps: PropTypes.object,
    footerProps: PropTypes.object,
};

export default LoadingWithLogo;
