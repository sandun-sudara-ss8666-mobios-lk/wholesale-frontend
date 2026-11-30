import { Box, Button, CssBaseline, Grid, Typography } from "@mui/material";
import React, { useCallback, useEffect, useState } from "react";
import ChatList from "../../components/chat/ChatList.jsx";
import ChatWindow from "../../components/chat/ChatWindow.jsx";
import MessageService from "../../service/messaging/Messaging.js";
import { useSelector } from "react-redux";
import RefreshIcon from "@mui/icons-material/Refresh";
import {useThemeConfig} from "../../context/themeHooks.js";

const MessagingCenter = () => {
  const {themeConfig} = useThemeConfig();
  const [selectedVendor, setSelectedVendor] = useState(null);
  const [vendors, setVendors] = useState([]);
  const [messages, setMessages] = useState([]);
  const [loadingVendors, setLoadingVendors] = useState(false);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [error, setError] = useState(null);
  const [countdown, setCountdown] = useState(300);
  const { user: userAllDetails } = useSelector((state) => state.user);

  const fetchVendors = useCallback(async () => {
    setLoadingVendors(true);
    setError(null);

    try {
      const response = await MessageService.userRooms({
        userId: userAllDetails.id,
        page: 1,
        limit: 50,
        chatType: "GENERAL",
      });

      if (response.status === 200 && Array.isArray(response.data.data)) {
        setVendors(response.data.data);
      } else {
        setError("Failed to fetch vendors.");
      }
    } catch (error) {
      setError("An error occurred while fetching vendors.");
    } finally {
      setLoadingVendors(false);
    }
  }, [userAllDetails?.id]);

  useEffect(() => {
    fetchVendors();

    const interval = setInterval(() => {
      setCountdown((prevCountdown) => {
        if (prevCountdown === 1) {
          fetchVendors(); // Refresh vendors when countdown reaches 0
          return 300; // Reset countdown to 5 minutes
        }
        return prevCountdown - 1;
      });
    }, 1000); // Decrement countdown every second

    return () => clearInterval(interval); // Clean up interval on component unmount
  }, [fetchVendors]);
  const handleVendorClick = (vendor) => {
    setSelectedVendor(vendor);
  };

  const handleNewMessage = (newMessage) => {
    fetchVendors();
    setMessages((prevMessages) => [...prevMessages, newMessage]);
  };

  const handleManualRefresh = () => {
    setCountdown(300); // Reset countdown to 5 minutes when manually refreshed
    fetchVendors();
  };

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
          Message Center
        </Typography>

        <Box
          sx={{
            display: "flex",
            justifyContent: "end",
            gap: 2,
            alignItems: "center",
          }}
        >
          <Typography variant="p" color="text.secondary" fontWeight={600}>
            Auto Refresh: {Math.floor(countdown / 60)}:
            {(countdown % 60).toString().padStart(2, "0")}
          </Typography>

          <Button
            variant="contained"
            onClick={handleManualRefresh}
            sx={{ boxShadow: 3, display: "flex", alignItems: "center", gap: 1 }}
            size="small"
          >
            <RefreshIcon sx={{ ml: -0.5, mr: -0.5 }} /> Refresh
          </Button>
        </Box>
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
        <Grid
          item
          xs={12}
          md={4}
          lg={3}
          sx={{ borderRight: 1, borderColor: "divider" }}
        >
          <ChatList
            vendors={vendors}
            selectedVendor={selectedVendor}
            onSelectVendor={handleVendorClick}
            loading={loadingVendors}
            error={error}
          />
        </Grid>
        <Grid item xs={12} md={8} lg={9}>
          <ChatWindow
            selectedVendor={selectedVendor}
            messages={messages}
            loading={loadingMessages}
            error={error}
            onMessageSent={handleNewMessage}
            handleManualRefresh={handleManualRefresh}
          />
        </Grid>
      </Grid>
    </>
  );
};

export default MessagingCenter;
