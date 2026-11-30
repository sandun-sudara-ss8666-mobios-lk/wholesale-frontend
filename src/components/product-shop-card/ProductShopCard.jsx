import { Avatar, Box, Button, Drawer, IconButton, TextField, Typography } from "@mui/material";
import React, { useState, useCallback, useEffect, useRef } from "react";
import { Send, Star } from "lucide-react";
import { Link, useNavigate } from "@/lib/router";
import MessageService from "../../service/messaging/Messaging.js";
import { useSelector } from "react-redux";
import { useParams } from "@/lib/router";
import defaultVendorLogo from "../../assets/img/Logo.png";
import { ArrowForward, ArrowForwardIos, Call, CallEnd, Close, LocationOn, Verified, WhatsApp } from "@mui/icons-material";
import LoadingSpinner from "../loading-animation/LoadingSpinner.jsx";
import { useTheme } from "@mui/material/styles";
import {useThemeConfig} from "../../context/themeHooks.js";
import {useCurrentShopSlug} from "../../utils/shopUtils.js";

// eslint-disable-next-line react/prop-types
export const ProductShopCard = React.memo(({ shopName, vendorId, vendorDetails, storeEnability, average_rating, orderCount, shopPhoneNumber, shopPhoneNumber2, whatsappNumber, shopAddress_line1, shopAddress_line2, city, district, zip_code, verified }) => {
    const renderCount = useRef(0);
    const shopSlug = useCurrentShopSlug(); // Get shop slug from Redux

    useEffect(() => {
        renderCount.current += 1;
        console.log("Component has rendered", renderCount.current, "times");
    }, []); // Runs only once on mount

    const navigate = useNavigate();
    const theme = useTheme();
    const {themeConfig} = useThemeConfig();
    const shopBrandLogo = themeConfig.logo || defaultVendorLogo;

    // States for chat functionality
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState("");
    const [loadingMessages, setLoadingMessages] = useState(false);
    const { user: userAllDetails } = useSelector((state) => state.user);

    const vendorIdFromParams = vendorId;
    const vendorIdNumber = Number(vendorIdFromParams);

    // Toggle Drawer state
    const toggleDrawer = (open) => () => {
        setDrawerOpen(open);
        if (open) {
            fetchMessages();
        }
    };

    // Fetch messages when drawer opens
    const fetchMessages = useCallback(async () => {
        if (!userAllDetails?.id) return;

        setLoadingMessages(true);
        try {
            const requestBody = {
                userId: userAllDetails.id,
                vendorId: vendorIdNumber,
                chatType: "GENERAL",
                page: 1,
                limit: 10,
                sortBy: "created_datetime",
                sortOrder: "desc",
            };

            const response = await MessageService.getMessages(requestBody);
            const messagesData = response?.data?.data || [];
            setMessages(
                messagesData.sort((a, b) => new Date(a.created_datetime) - new Date(b.created_datetime))
            );
        } catch (error) {
            console.error("Error fetching messages:", error);
        } finally {
            setLoadingMessages(false);
        }
    }, [userAllDetails?.id, vendorIdNumber]);

    // Handle sending a message
    const handleSendMessage = async () => {
        if (!newMessage.trim() || !userAllDetails?.id) return;
        const adjustedTime = new Date();
        adjustedTime.setHours(adjustedTime.getHours() + 1);

        const tempMessage = {
            id: Date.now(),
            userId: userAllDetails.id,
            vendorId: vendorIdNumber,
            sender_type: "USER",
            message: newMessage,
            created_datetime: adjustedTime.toISOString(),
            isTemporary: true,
        };

        // Immediately update UI
        setMessages((prev) => [...prev, tempMessage]);
        setNewMessage("");

        try {
            const requestBody = {
                userId: userAllDetails.id,
                vendorId: vendorIdNumber,
                senderType: "USER",
                message: newMessage,
                chatType: "GENERAL",
            };

            const response = await MessageService.sendMessages(requestBody);

            if (response.data.status === 201) {
                const sentMessage = response.data.data;
                setMessages((prev) =>
                    prev.map((msg) => (msg.id === tempMessage.id ? sentMessage : msg))
                );
            }
        } catch (error) {
            console.error("Error sending message:", error);

            // Handle failure (optional)
            setMessages((prev) =>
                prev.map((msg) => (msg.id === tempMessage.id ? { ...msg, error: true } : msg))
            );
        }
    };

    useEffect(() => {
        if (drawerOpen) {
            fetchMessages();
        }
    }, [drawerOpen, fetchMessages]);

    const formatTime = (dateString) => {
        const adjustedDate = new Date(dateString);
        adjustedDate.setHours(adjustedDate.getHours() - 1);
        return adjustedDate.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    };

    const handleShopClick = () => {
        if (vendorId && storeEnability) {
            navigate(`/vendors/${vendorId}`);
        }

        console.log("Shop Card clicked")
    };

    const handleVisitStoreButtonClick = (e) => {
        navigate(`/vendors/${vendorId}`);
    };

    const handleChatButtonClick = (e) => {
        e.stopPropagation(); // Prevents triggering shop card click

        // Check if the user is authenticated
        if (!userAllDetails?.id) {
            navigate(`/login`); // Redirect to login if user is not authenticated
            return;
        }

        // Open chat drawer if user is authenticated
        toggleDrawer(true)();
    };


    console.log("ratings ddhdh ", average_rating);
    console.log("order count in product shop card : ", orderCount);


    return (
        <>
            <Box
                onClick={handleShopClick}
                sx={{
                    width: "auto",
                    backgroundColor: themeConfig.colors.background.neutral,
                    mt: 1,
                    p: 1,
                    borderRadius: "12px",
                    display: "flex",
                    flexDirection: "column",
                    padding: "16px",
                    cursor: "pointer",
                    transition: "transform 0.2s ease-in-out",
                    "&:hover": {
                        transform: "scale(1.02)",
                        backgroundColor: themeConfig.colors.border,
                    },
                }}

            >
                <Box style={{ textDecoration: "none", color: "inherit" }}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 1 }}>
                        <Box
                            sx={{
                                height: 60,
                                width: 60,
                                borderRadius: themeConfig?.logoRadius || undefined,
                                overflow: "hidden",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                backgroundColor: themeConfig.colors.background.paper,
                            }}
                        >
                            <img
                                style={{
                                    height: "100%",
                                    width: "100%",
                                    objectFit: "contain",
                                    borderRadius: themeConfig?.logoRadius || undefined,
                                }}
                                src={shopBrandLogo}
                                alt={themeConfig.brandName || shopName}
                            />
                        </Box>
                        <Box sx={{ display: "flex", flexDirection: "column" }}>
                            <Typography sx={{ fontSize: "18px", fontWeight: "600" }}>
                                {shopName || ""}
                            </Typography>

                            <Box sx={{ display: "flex", flexDirection: "row" }}>
                                {/* {storeEnability &&
                                    <Typography component="a" href={`/vendors/${vendorId}`} sx={{ fontSize: "14px", fontWeight: "700", color: themeConfig.colors.text.secondary, display: "flex", alignItems: "center" }}>
                                        Visit Store <ArrowForwardIos sx={{ fontSize: "small", ml: 0.3 }} />
                                    </Typography>
                                } */}
                                {verified && (
                                    <Box
                                        sx={{
                                            backgroundColor: theme.palette.primary.main,
                                            color: "white",
                                            px: 0.5,
                                            // py: 0.2
                                            width: 60,
                                            borderRadius: "5px",
                                            fontSize: "10px",
                                            fontWeight: 600,
                                            display: "flex", // Align text and icon
                                            alignItems: "center",
                                            gap: "2px", // Small gap between text and icon
                                        }}
                                    >
                                        Verified <Verified sx={{ fontSize: 14 }} />
                                    </Box>
                                )}
                            </Box>
                        </Box>
                    </Box>
                    {/* <Box sx={{ display: "flex", gap: 1, fontSize: "14px", fontWeight: "500" }} color="#757575">
                        <Typography>{average_rating}</Typography>
                        <Star size={12} fill={themeConfig.colors.text.secondary} color={themeConfig.colors.text.secondary} style={{ marginTop: "3px" }} />
                        <Typography>Rating | {orderCount} Orders</Typography>
                    </Box> */}
                    <Box sx={{ display: "flex", flexDirection: "column", gap: 1, mt: 1 }}>

                        <Box sx={{ display: "flex", alignItems: "center", gap: 1, fontSize: "14px", fontWeight: "500", color: themeConfig.colors.text.secondary }}>
                            {shopPhoneNumber &&
                                <Typography
                                    component="a"
                                    href={`tel:${shopPhoneNumber}`}
                                    onClick={(e) => e.stopPropagation()}
                                    sx={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: 1,
                                        textDecoration: "none",
                                        cursor: "pointer",
                                        color: themeConfig.colors.text.secondary,
                                        "&:hover": { textDecoration: "underline" }
                                    }}
                                >
                                    <Call sx={{ fontSize: "16px" }} />
                                    {shopPhoneNumber || "0717290891"}
                                </Typography>
                            }

                            {shopPhoneNumber2 &&
                                // Separator
                                (<>
                                    <Typography sx={{ color: themeConfig.colors.text.secondary }}>/</Typography>
                                    <Typography
                                        component="a"
                                        href={`tel:${shopPhoneNumber2}`}
                                        onClick={(e) => e.stopPropagation()}
                                        sx={{
                                            display: "flex",
                                            alignItems: "center",
                                            gap: 1,
                                            textDecoration: "none",
                                            cursor: "pointer",
                                            color: themeConfig.colors.text.secondary,
                                            "&:hover": { textDecoration: "underline" }
                                        }}
                                    >
                                        {shopPhoneNumber2 || "0717290891"}
                                    </Typography>
                                </>)
                            }

                            {whatsappNumber && !shopPhoneNumber2 &&
                                (<>
                                    <Typography sx={{ color: themeConfig.colors.text.secondary }}>|</Typography>
                                    <Typography
                                        component="a"
                                        href={`https://wa.me/${whatsappNumber}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        sx={{
                                            display: "flex",
                                            alignItems: "center",
                                            gap: 1,
                                            textDecoration: "none",
                                            color: themeConfig.colors.text.secondary,
                                            cursor: "pointer",
                                            "&:hover": { textDecoration: "underline" }
                                        }}
                                    >
                                        <WhatsApp sx={{ fontSize: "16px" }} />
                                        {whatsappNumber || "0773290891"}
                                    </Typography>
                                </>)
                            }
                        </Box>

                        <Box sx={{ display: "flex", alignItems: "center", gap: 1, fontSize: "14px", fontWeight: "500", color: themeConfig.colors.text.secondary }}>
                            {/* WhatsApp Link */}
                            {whatsappNumber && shopPhoneNumber2 &&
                                <Typography
                                    component="a"
                                    href={`https://wa.me/${whatsappNumber}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    sx={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: 1,
                                        textDecoration: "none",
                                        color: themeConfig.colors.text.secondary,
                                        cursor: "pointer",
                                        "&:hover": { textDecoration: "underline" }
                                    }}
                                >
                                    <WhatsApp sx={{ fontSize: "16px" }} />
                                    {whatsappNumber || "0773290891"}
                                </Typography>
                            }
                        </Box>

                        <Box sx={{ display: "flex", flexDirection: "row", fontSize: "14px", fontWeight: "500", color: themeConfig.colors.text.secondary, gap: 1 }}>
                            <LocationOn sx={{ fontSize: "16px" }} /><Typography> {shopAddress_line1 ? `${shopAddress_line1}, ` : ""} {shopAddress_line2 ? `${shopAddress_line2}, ` : ""} {city ? `${city}, ` : ""}{district || ""}</Typography>
                        </Box>
                    </Box>
                </Box>

                {storeEnability && (
                    <Button
                        variant="contained"
                        fullWidth
                        sx={{
                            mt: 1,
                            backgroundColor: themeConfig.colors.primary.main,
                            color: themeConfig.colors.text.primary,
                            fontWeight: "600",
                            boxShadow: "none",
                            "&:hover": {
                                color: themeConfig.colors.background.paper,
                                backgroundColor: themeConfig.colors.primary.dark,
                            },
                        }}
                        onClick={handleVisitStoreButtonClick}
                    >
                        Visit Store
                    </Button>
                )}

                <Button
                    variant="contained"
                    fullWidth
                    sx={{
                        mt: 1, backgroundColor: themeConfig.colors.secondary.main, color: themeConfig.colors.text.primary, fontWeight: "600", boxShadow: "none", "&:hover": {
                            color: themeConfig.colors.background.paper,
                        },
                    }}
                    onClick={handleChatButtonClick}
                >
                    Chat With Vendor
                </Button>
            </Box>
            {/* Drawer for Chat */}

            < Drawer anchor="right" open={drawerOpen} onClose={toggleDrawer(false)} >
                <Box
                    sx={{
                        width: { md: 500 },
                        height: "100vh",
                        display: "flex",
                        flexDirection: "column",
                        padding: 2,
                        backgroundColor: themeConfig.colors.background.paper,
                    }}
                >
                    {/* Header with Close Button */}
                    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 2 }}>
                        <Avatar
                            alt={themeConfig.brandName || "Shop"}
                            src={shopBrandLogo}
                            sx={{
                                width: 40,
                                height: 40,
                                borderRadius: themeConfig?.logoRadius || undefined,
                            }}
                        />
                        <Typography variant="h6" fontWeight="bold">
                            Chat with {shopName}
                        </Typography>
                        <IconButton onClick={toggleDrawer(false)}>
                            <Close />
                        </IconButton>
                    </Box>

                    {/* Chat Messages */}
                    <Box
                        sx={{
                            flex: 1,
                            overflowY: "auto",
                            border: `1px solid ${themeConfig.colors.border}`,
                            borderRadius: "8px",
                            padding: 1,
                            backgroundColor: theme.palette.grey[100],
                        }}
                    >
                        {loadingMessages ? (
                            <Box sx={{ display: "flex", justifyContent: "center", mt: 2 }}>
                                <LoadingSpinner />
                            </Box>
                        ) : (
                            messages.map((message) => (
                                <Box
                                    key={message.id}
                                    sx={{
                                        display: "flex",
                                        justifyContent: message.sender_type === "USER" ? "flex-end" : "flex-start",
                                        mb: 2,
                                    }}
                                >
                                    <Typography
                                        sx={{
                                            p: 2,
                                            bgcolor: message.sender_type === "USER" ? "primary.main" : themeConfig.colors.background.paper,
                                            color: message.sender_type === "USER" ? "white" : "text.primary",
                                            maxWidth: "100%",
                                            borderRadius: "8px",
                                        }}
                                    >
                                        <Typography variant="body1">{message.message}</Typography>
                                        <Typography variant="caption" sx={{ display: "block", mt: 0.5, opacity: 0.7 }}>
                                            {formatTime(message.created_datetime)}
                                        </Typography>
                                    </Typography>
                                </Box>
                            ))
                        )}
                    </Box>

                    {/* Message Input */}
                    <Box sx={{ display: "flex", marginTop: 2 }}>
                        <TextField
                            fullWidth
                            variant="outlined"
                            size="small"
                            placeholder="Type a message..."
                            value={newMessage}
                            onChange={(e) => setNewMessage(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === "Enter" && !e.shiftKey) {
                                    e.preventDefault(); // Prevent new line in the input
                                    handleSendMessage();
                                }
                            }}
                        />
                        <IconButton onClick={handleSendMessage} disabled={!newMessage.trim()} color="primary">
                            <Send size={20} />
                        </IconButton>
                    </Box>
                </Box>
            </Drawer>
        </>
    );
});

ProductShopCard.displayName = "ProductShopCard";
