import Developing from "../../components/developing-animation/Developing.jsx";
import {Box, Typography} from "@mui/material";
import React from "react";
import {useThemeConfig} from "../../context/themeHooks.js";

function Payments() {
    const {themeConfig} = useThemeConfig();
    return (
        <>
            <Typography variant="h6" fontWeight={600}>Payments</Typography>
            <Box
                sx={{
                    bgcolor: themeConfig.colors.background.neutral,
                    width: "100%",
                    height: "510px",
                    overflowY:"auto",
                    borderRadius: "10px",
                    marginTop: 1,
                    display: "flex", // Flexbox layout
                    justifyContent: "center", // Center items horizontally
                    flexDirection: "column", // Arrange items vertically
                    p:2,
                    mt:"3px"
                }}
            >
                <Developing/>


            </Box>
        </>
    )
}

export default Payments
