import { useState, useCallback, useEffect } from "react";
import {
    Box,
    Button,
    Typography,
    useMediaQuery,
    Drawer,
    TextField,
    IconButton,
    CircularProgress, Avatar,
    Link,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import {useThemeConfig} from "../../context/themeHooks.js";
import { Star, Close, StarBorder, Call, WhatsApp, LocationOn, Verified } from "@mui/icons-material";
import MessageService from "../../service/messaging/Messaging.js";  // Make sure this path is correct
import { useSelector } from "react-redux";
import { useNavigate, useParams } from "@/lib/router";
import { Send } from "lucide-react";
import { useCurrentShopSlug } from "../../utils/shopUtils.js";

// eslint-disable-next-line react/prop-types
function DetailCard({ sellerProfile, shopName, productsCount, rating, reviewsCount, orderCount, description, shopNumber, shopNumber2, whatsAppNumber, shopAddress1, shopAddress2, city, district, zip_code, verified }) {
    const theme = useTheme();
    const {themeConfig} = useThemeConfig();
    const navigate = useNavigate();
    const shopSlug = useCurrentShopSlug();
    const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState("");
    const [loadingMessages, setLoadingMessages] = useState(false);
    const { user: userAllDetails } = useSelector((state) => state.user);
    const { vendorId: vendorIdFromParams } = useParams();
    const vendorId = Number(vendorIdFromParams);
    const toggleDrawer = (open) => () => {
        if (!userAllDetails?.id) {
            navigate(`/login`); // Redirect to login if user is not authenticated
            return;
        }
        setDrawerOpen(open);
        if (open) {
            fetchMessages();
        }
    };

    // Format rating to 1 decimal point, handle undefined/null cases
    const numericRating = rating === undefined || rating === null ? 0 : Number(rating);
    const formattedRating = Number.isNaN(numericRating) ? "0.0" : numericRating.toFixed(1);

    // Get integer rating for stars
    const intRating = Math.floor(numericRating);

    // Create array of 5 stars
    const stars = Array(5).fill(0).map((_, index) => {
        if (numericRating === 0) {
            // If no rating, show empty star
            return <StarBorder
                key={index}
                sx={{
                    width: 15,
                    height: 15,
                    color: themeConfig.colors.text.secondary
                }}
            />;
        } else {
            // If has rating, show filled star in gray for rated stars
            return index < intRating ? (
                <Star
                    key={index}
                    sx={{
                        width: 15,
                        height: 15,
                        color: themeConfig.colors.text.secondary
                    }}
                />
            ) : (
                <StarBorder
                    key={index}
                    sx={{
                        width: 15,
                        height: 15,
                        color: themeConfig.colors.text.secondary
                    }}
                />
            );
        }
    });


    // Fetch messages when drawer opens
    const fetchMessages = useCallback(async () => {
        if (!userAllDetails?.id) return;

        setLoadingMessages(true);
        console.log("Vendor id", vendorId);
        try {
            const requestBody = {
                userId: userAllDetails.id,
                vendorId: vendorId, // Assuming sellerProfile has the vendor ID
                chatType: "GENERAL",
                page: 1,
                limit: 10,
                sortBy: "created_datetime",
                sortOrder: "desc",
            };

            const response = await MessageService.getMessages(requestBody);
            const messagesData = response?.data?.data || [];
            setMessages(messagesData.sort((a, b) => new Date(a.created_datetime) - new Date(b.created_datetime)));
        } catch (error) {
            console.error("Error fetching messages:", error);
        } finally {
            setLoadingMessages(false);
        }
    }, [userAllDetails?.id, sellerProfile.id]);

    // Handle sending a message
    const handleSendMessage = async () => {
        if (!newMessage.trim() || !userAllDetails?.id) return;
        const adjustedTime = new Date();
        adjustedTime.setHours(adjustedTime.getHours() + 1);
        const tempMessage = {
            id: Date.now(),
            userId: userAllDetails.id,
            vendorId: vendorId,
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
                vendorId: vendorId,
                senderType: "USER",
                message: newMessage,
                chatType: "GENERAL",
            };

            const response = await MessageService.sendMessages(requestBody);

            if (response.data.status === 201) {
                const sentMessage = response.data.data;
                setMessages((prev) =>
                    prev.map((msg) =>
                        msg.id === tempMessage.id ? sentMessage : msg
                    )
                );
            }
        } catch (error) {
            console.error("Error sending message:", error);

            // Handle failure (optional)
            setMessages((prev) =>
                prev.map((msg) =>
                    msg.id === tempMessage.id ? { ...msg, error: true } : msg
                )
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

    return (
        <>
            <Box
                sx={{
                    display: "flex",
                    width: "100%",
                    height: { xs: "auto", sm: "100%" },
                    borderRadius: "15px",
                    backgroundColor: theme.palette.grey[200],
                    border: "4px solid",
                    borderColor: theme.palette.primary.lighter,
                    justifyContent: "space-between",
                    alignItems: "center",
                    boxShadow: themeConfig.custom.shadow.z1,
                }}
            >
                {isMobile ? (
                    <>
                        <Box
                            sx={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-around",
                                py: 1

                            }}
                        >
                            <img
                                src={sellerProfile}
                                alt="sellerProfile"
                                style={{ width: "30%", height: "auto", borderRadius: "8px", objectFit: "cover" }}
                            />
                            <Box sx={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 0.5, my: 1 }}>
                                <Box sx={{ display: "flex", flexDirection: "row", gap: 1 }}>
                                    <Typography
                                        sx={{
                                            fontSize: "15px",
                                            fontWeight: "bold",
                                            lineHeight: 1,
                                        }}
                                    >
                                        {shopName}
                                    </Typography>

                                    {verified && (
                                        <Box
                                            sx={{
                                                backgroundColor: theme.palette.primary.main,
                                                color: themeConfig.colors.background.paper,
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
                                {/* Contact Info: Phone and WhatsApp */}
                                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                    {shopNumber &&
                                        <Typography
                                            component="a"
                                            href={`tel:${shopNumber}`}
                                            onClick={(e) => e.stopPropagation()}
                                            sx={{
                                                fontSize: { xs: 11, sm: 11, md: 12 },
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
                                            {shopNumber || ""}
                                        </Typography>
                                    }

                                    {shopNumber2 &&
                                        // Separator
                                        (<>
                                            <Typography sx={{ color: themeConfig.colors.text.secondary }}>/</Typography>
                                            <Typography
                                                component="a"
                                                href={`tel:${shopNumber2}`}
                                                onClick={(e) => e.stopPropagation()}
                                                sx={{
                                                    fontSize: { xs: 11, sm: 11, md: 12 },
                                                    display: "flex",
                                                    alignItems: "center",
                                                    gap: 1,
                                                    textDecoration: "none",
                                                    cursor: "pointer",
                                                    color: themeConfig.colors.text.secondary,
                                                    "&:hover": { textDecoration: "underline" }
                                                }}
                                            >
                                                {shopNumber2 || ""}
                                            </Typography>
                                        </>)
                                    }

                                    {whatsAppNumber && !shopNumber2 &&
                                        (<>
                                            <Typography sx={{ color: themeConfig.colors.text.secondary }}>|</Typography>
                                            <Typography
                                                component="a"
                                                href={`https://wa.me/${whatsAppNumber}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                sx={{
                                                    fontSize: { xs: 11, sm: 11, md: 12 },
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
                                                {whatsAppNumber || ""}
                                            </Typography>
                                        </>)
                                    }

                                </Box>


                                <Box sx={{ display: "flex", alignItems: "center", gap: 1, fontSize: "14px", fontWeight: "500", color: themeConfig.colors.text.secondary }}>
                                    {/* WhatsApp Link */}
                                    {whatsAppNumber && shopNumber2 &&
                                        <Typography
                                            component="a"
                                            href={`https://wa.me/${whatsAppNumber}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            sx={{
                                                fontSize: { xs: 11, sm: 11, md: 12 },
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
                                            {whatsAppNumber}
                                        </Typography>
                                    }
                                </Box>

                                {/* Address */}
                                <Box sx={{ display: "flex", fontWeight: "500", color: themeConfig.colors.text.secondary, gap: 1 }}>
                                    <LocationOn sx={{ fontSize: "15px" }} />
                                    <Typography sx={{ fontSize: { xs: 10, sm: 11, md: 12 } }}>
                                        {shopAddress1 ? ` ${shopAddress1}, ` : ""}
                                        {shopAddress2 ? `${shopAddress2}, ` : ""}
                                        {city ? `${city}, ` : ""}
                                        {district || ""}
                                    </Typography>
                                </Box>

                                <Box sx={{ display: "flex", fontWeight: "400", color: themeConfig.colors.text.secondary, gap: 1 }}>

                                    <Link
                                        sx={{ fontSize: "11px" }}
                                        onClick={toggleDrawer(true)}
                                    >
                                        Contact Seller
                                    </Link>
                                </Box>
                            </Box>
                        </Box>
                    </>
                ) : (
                    <Box
                        display="flex"
                        justifyContent="center"
                        alignItems="center"
                        width="100%"
                        flexDirection="column"
                        textAlign="center"
                    >
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
                            <Typography
                                sx={{
                                    fontWeight: "bold",
                                    fontSize: 18,
                                    color: theme.palette.text.primary,
                                }}
                            >
                                {shopName}
                            </Typography>

                            {/* Verified Badge (conditionally rendered if vendor is verified) */}
                            {verified && (
                                <Box
                                    sx={{
                                        backgroundColor: theme.palette.primary.main,
                                        color: themeConfig.colors.background.paper,
                                        px: 0.5,
                                        py: 0.3,
                                        borderRadius: "5px",
                                        fontSize: "12px",
                                        fontWeight: 500,
                                        display: "flex", // Align text and icon
                                        alignItems: "center",
                                        gap: "4px", // Small gap between text and icon
                                    }}
                                >
                                    Verified <Verified sx={{ fontSize: 16 }} />
                                </Box>
                            )}
                        </Box>

                        <Box
                            component="img"
                            src={sellerProfile}
                            alt="sellerProfile"
                            sx={{
                                width: "100%",
                                maxWidth: 90,
                                height: "auto",
                                borderRadius: "8px",
                                marginBottom: 2,
                            }}
                        />

                        {/* <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            {stars}
                            <Typography variant="body2" color="textSecondary" sx={{ ml: 0.5 }}>
                                {formattedRating} | {reviewsCount || 0} Reviews
                            </Typography>
                        </Box> */}

                        <Typography
                            sx={{
                                marginBottom: 1,
                                fontSize: { xs: 9, sm: 11, md: 12 },
                                lineHeight: 1,
                                color: theme.palette.text.secondary,
                            }}
                        >
                            {productsCount === 1 ? "1 Product Available" : `${productsCount || 0} Products Available`}
                        </Typography>

                        <Box sx={{ display: "flex", flexDirection: "column",alignItems: "center", justifyContent: "center", gap: 0.5, mb: 1, color: themeConfig.colors.text.secondary }}>
                            {/* Contact Info: Phone and WhatsApp */}
                            <Box sx={{ display: "flex", gap: 1 }}>
                                {shopNumber &&
                                    <Typography
                                        component="a"
                                        href={`tel:${shopNumber}`}
                                        onClick={(e) => e.stopPropagation()}
                                        sx={{
                                            fontSize: { xs: 9, sm: 11, md: 12 },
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
                                        {shopNumber }
                                    </Typography>
                                }

                                {/* Separator */}
                                {shopNumber2 &&
                                    // Separator
                                    (<>
                                        <Typography sx={{ color: themeConfig.colors.text.secondary }}>/</Typography>
                                        <Typography
                                            component="a"
                                            href={`tel:${shopNumber2}`}
                                            onClick={(e) => e.stopPropagation()}
                                            sx={{
                                                fontSize: { xs: 9, sm: 11, md: 12 },
                                                display: "flex",
                                                alignItems: "center",
                                                gap: 1,
                                                textDecoration: "none",
                                                cursor: "pointer",
                                                color: themeConfig.colors.text.secondary,
                                                "&:hover": { textDecoration: "underline" }
                                            }}
                                        >
                                            {shopNumber2 }
                                        </Typography>
                                    </>)
                                }

                                {whatsAppNumber && !shopNumber2 &&
                                    (<>
                                        <Typography sx={{ color: themeConfig.colors.text.secondary }}>|</Typography>
                                        <Typography
                                            component="a"
                                            href={`https://wa.me/${whatsAppNumber}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            sx={{
                                                fontSize: { xs: 9, sm: 11, md: 12 },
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
                                            {whatsAppNumber}
                                        </Typography>
                                    </>)
                                }

                            </Box>


                            <Box sx={{ display: "flex",  gap: 1, fontSize: "14px", fontWeight: "500", color: themeConfig.colors.text.secondary }}>
                                {/* WhatsApp Link */}
                                {whatsAppNumber && shopNumber2 &&
                                    <Typography
                                        component="a"
                                        href={`https://wa.me/${whatsAppNumber}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        sx={{
                                            fontSize: { xs: 9, sm: 11, md: 12 },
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
                                        {whatsAppNumber}
                                    </Typography>
                                }
                            </Box>

                            {/* Address */}
                            <Box sx={{ display: "flex" , fontWeight: "500", color: themeConfig.colors.text.secondary }}>
                                <Typography sx={{ fontSize: { xs: 9, sm: 11, md: 12 }, gap: 1 }}>
                                    <LocationOn sx={{ fontSize: "16px" }} />
                                    {shopAddress1 ? ` ${shopAddress1}, ` : ""}
                                    {shopAddress2 ? `${shopAddress2}, ` : ""}
                                    {city ? `${city}, ` : ""}
                                    {district || ""}
                                </Typography>
                            </Box>
                        </Box>



                        <Typography
                            textAlign='justify'
                            sx={{
                                marginBottom: 0.3,
                                fontSize: { xs: 9, sm: 10, md: 11 },
                                lineHeight: 1.5,
                                color: theme.palette.text.secondary,
                                p: 1
                            }}
                        >
                            {description.length > 200 ? `${description.substring(0, 200)}...` : description}
                        </Typography>

                        {/* <Button
                            sx={{ backgroundColor: theme.palette.primary.main, color: "white", fontSize: "small", mb: 0 }}
                            size="small"
                            onClick={toggleDrawer(true)}
                        >
                            Chat With Vendor
                        </Button> */}
                        <Button
                            variant="contained"

                            sx={{
                                backgroundColor: themeConfig.colors.secondary.main, color: themeConfig.colors.text.primary, fontSize: "small", fontWeight: "600", boxShadow: "none", "&:hover": {
                                    color: themeConfig.colors.background.paper, // Change font color to white on hover
                                }, mb: 1
                            }}
                            size="small"
                            onClick={toggleDrawer(true)}
                        >
                            Chat With Vendor
                        </Button>
                    </Box >
                )
                }
            </Box >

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
                    <Box
                        sx={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            marginBottom: 2,
                        }}
                    >
                        <Avatar alt="Vendor" src={sellerProfile} sx={{ width: 40, height: 40 }} />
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
                                <CircularProgress />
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
                                            color: message.sender_type === "USER" ? themeConfig.colors.background.paper : "text.primary",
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
                                if (e.key === "Enter" && !e.shiftKey) { // Prevents shift+enter from triggering send
                                    e.preventDefault(); // Prevents new line in the input
                                    handleSendMessage();
                                }
                            }}
                        />
                        {/*<Button*/}
                        {/*    variant="contained"*/}
                        {/*    color="primary"*/}
                        {/*    sx={{ marginLeft: 1 }}*/}
                        {/*    onClick={handleSendMessage}*/}
                        {/*>*/}
                        {/*    Send*/}
                        {/*</Button>*/}

                        <IconButton
                            onClick={handleSendMessage}
                            disabled={!newMessage.trim()}
                            color="primary"
                        >
                            <Send size={20} />
                        </IconButton>
                    </Box>
                </Box>
            </Drawer >
        </>
    );
}

export default DetailCard;
