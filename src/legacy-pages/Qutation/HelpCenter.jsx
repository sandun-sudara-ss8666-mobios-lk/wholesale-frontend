import {Box, Grid, Typography} from "@mui/material";
import React, {useState} from "react";
import {useSelector} from "react-redux";
import HelpCenterChatWindow from "../../components/chat/HelpCenterChatWindow.jsx";
import {useThemeConfig} from "../../context/themeHooks.js";

const HelpCenter = () => {
    const {themeConfig} = useThemeConfig();
    const [selectedVendor, setSelectedVendor] = useState(null);
    const [vendors, setVendors] = useState([]);
    const [messages, setMessages] = useState([]);
    const [loadingVendors, setLoadingVendors] = useState(false);
    const [loadingMessages, setLoadingMessages] = useState(false);
    const [error, setError] = useState(null);
    const [countdown, setCountdown] = useState(300);
    const { user: userAllDetails } = useSelector((state) => state.user);


    return (
        <>
            {/*<CssBaseline />*/}
            <Box
                sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                }}
            >
                <Typography variant="h6" fontWeight={600}>
                    Help Center
                </Typography>


            </Box>
            <Grid
                container
                sx={{
                    height: "504px",
                    bgcolor: themeConfig.colors.background.neutral,
                    p: 1,
                    mt: 1,
                    borderRadius: 2,
                    overflow: "auto",
                }}
            >

                <Grid item xs={12}>
                    <HelpCenterChatWindow
                        selectedVendor={selectedVendor}
                        messages={messages}
                        loading={loadingMessages}
                        error={error}
                        // onMessageSent={handleNewMessage}
                        // handleManualRefresh={handleManualRefresh}
                    />
                </Grid>
            </Grid>
        </>
    );
};

export default HelpCenter;
