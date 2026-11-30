import React from "react";
import { CookieTemplateProps } from "../Cookie.type.js";
import { Box, Button, Typography, useMediaQuery } from "@mui/material";

const CookieBlack = ({ handleAccept }) => {

    const isMobile = useMediaQuery("(max-width:768px)");

    return (
        <Box
            sx={{
                position: "fixed",
                bottom: 0,
                left: 0,
                width: "100%",
                backgroundColor: "#0d0d0d",
                color: "#e6e0d4",
                textAlign: "center",
                padding: isMobile ? "10px 14px" : "14px 24px",
                display: "flex",
                flexDirection: isMobile ? "column" : "row",
                alignItems: "center",
                justifyContent: "space-between",
                zIndex: 1000,
                borderTop: "1px solid #463f2a",
                boxShadow: "0px -4px 12px rgba(0, 0, 0, 0.45)",
                backdropFilter: "blur(10px)",
            }}
        >
            <Typography
                sx={{
                    fontSize: isMobile ? "12px" : "14px",
                    flex: 1,
                    textAlign: isMobile ? "justify" : "left",
                    marginBottom: isMobile ? "10px" : "0",
                    color: "#a9a195",
                    lineHeight: 1.7,
                    paddingRight: isMobile ? 0 : "20px",
                }}
            >
                We use essential cookies to make our site work. With your
                consent, we may also use non-essential cookies to improve user
                experience and analyze website traffic. By clicking “Accept,”
                you agree to our website&apos;s cookie use as described in our{" "}
                <a
                    href="privacy-and-cookie-policy"
                    style={{
                        color: "#e8d2a0",
                        textDecoration: "underline",
                        fontWeight: 500,
                    }}
                >
                    Cookie Policy
                </a>.
            </Typography>

            <Button
                onClick={handleAccept}
                variant="contained"
                sx={{
                    backgroundColor: "#c9a84c",
                    color: "#0d0d0d",
                    fontSize: isMobile ? "12px" : "14px",
                    fontWeight: 600,
                    borderRadius: "8px",
                    padding: isMobile ? "8px 16px" : "10px 22px",
                    width: isMobile ? "120px" : "auto",
                    minWidth: "120px",
                    textTransform: "none",
                    transition: "all 0.25s ease",

                    "&:hover": {
                        backgroundColor: "#e8d2a0",
                        transform: "translateY(-1px)",
                        boxShadow: "0px 4px 12px rgba(201, 168, 76, 0.35)",
                    },

                    "&:active": {
                        backgroundColor: "#a08a2e",
                    },
                }}
            >
                Accept
            </Button>
        </Box>
    );
};

CookieBlack.propTypes = CookieTemplateProps;

export default CookieBlack;
