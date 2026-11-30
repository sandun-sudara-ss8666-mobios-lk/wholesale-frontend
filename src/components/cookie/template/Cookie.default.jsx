import React from "react";
import {CookieTemplateProps} from "../Cookie.type.js";
import {Box, Button, Typography, useMediaQuery} from "@mui/material";
import {useTheme} from "@mui/material/styles";

const CookieDefault = ({handleAccept}) => {

    const theme = useTheme();
    const isMobile = useMediaQuery("(max-width:768px)");

    return (
        <Box
            sx={{
                position: "fixed",
                bottom: 0,
                left: 0,
                width: "100%",
                background: theme.palette.primary.darker,
                color: "white",
                textAlign: "center",
                padding: isMobile ? "8px 12px" : "12px 20px",
                display: "flex",
                flexDirection: isMobile ? "column" : "row",
                alignItems: "center",
                justifyContent: "space-between",
                zIndex: 1000,
                boxShadow: "0px -2px 5px rgba(0, 0, 0, 0.2)",
            }}
        >
            <Typography
                sx={{
                    fontSize: isMobile ? "12px" : "14px",
                    flex: 1,
                    textAlign: isMobile ? "justify" : "left",
                    marginBottom: isMobile ? "8px" : "0",
                }}
            >
                We use essential cookies to make our site work. With your consent, we may also use non-essential cookies
                to improve user experience and analyze website traffic. By clicking “Accept,” you agree to our website&apos;s
                cookie use as described in our{" "}
                <a href="privacy-and-cookie-policy" style={{color: theme.palette.common.white, textDecoration: "underline"}}>
                    Cookie Policy
                </a>.
            </Typography>

            <Button
                onClick={handleAccept}
                sx={{
                    backgroundColor: theme.palette.primary.main,
                    color: "white",
                    fontSize: isMobile ? "12px" : "14px",
                    borderRadius: "5px",
                    padding: isMobile ? "5px 10px" : "8px 16px",
                    width: isMobile ? "100px" : "auto",
                    textAlign: "center",
                }}
            >
                Accept
            </Button>
        </Box>
    );
};

CookieDefault.propTypes = CookieTemplateProps;

export default CookieDefault;
