import { useDispatch, useSelector } from "react-redux"; // Import useSelector to access Redux state
import { Box, Button, Card, Divider, List, ListItem, ListItemIcon, ListItemText, } from "@mui/material";
import {
    CreditCard,
    FileText,
    Heart,
    HelpCircle,
    Info,
    LogIn,
    MessageSquareText,
    Settings,
    ShoppingBag,
    UserRound,
} from "lucide-react";
// import Settings from '@mui/icons-material/SettingsOutlined';
import { Link, useNavigate } from "@/lib/router";
import { useState } from "react";
import { Person2Outlined, SettingsAccessibility } from "@mui/icons-material";
import { sendLogoutMessage } from "../../utils/broadcast";
import { useThemeConfig } from "../../context/themeHooks.js";

function ProfilePopUp({ onClose, unreadCount }) {
    const { themeConfig } = useThemeConfig();
    // Access the Redux state to get the accessToken
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { user: userAllDetails } = useSelector((state) => state.user);
    const { shopSlug } = useSelector((state) => state.shop);
    const [isOpen, setIsOpen] = useState(true);

    const handleLogout = () => {
        try {
            // Clear all localStorage data except cookie acceptance
            const isCookieAccepted = localStorage.getItem("isCookieAccepted");
            localStorage.clear();

            // Restore cookie acceptance if it was set
            if (isCookieAccepted) {
                localStorage.setItem("isCookieAccepted", "true");
            }

            // Clear sessionStorage
            sessionStorage.clear();

            // Dispatch logout action to Redux
            dispatch({ type: "LOGOUT" });

            // Send logout broadcast message to other tabs/windows
            sendLogoutMessage();

            // Close the popup
            onClose();

            // Reload and redirect to shopSlug page using window.location.href
            // This ensures a complete page reload and redirect regardless of current page
            const targetUrl = shopSlug ? `/` : '/';
            window.location.href = targetUrl;
        } catch (error) {
            console.error("Error during logout:", error);
            // Fallback: still try to redirect even if logout partially fails
            const targetUrl = shopSlug ? `/` : '/';
            window.location.href = targetUrl;
        }
    };
    const handleItemClick = () => {
        setIsOpen(false);
        onClose(); // Close the dropdown on item click
    };

    const getShopPath = (path) => {
        if (/^(https?:)?\/\//.test(path)) return path;

        const normalizedPath = path.replace(/^\/+/, "");
        if (!normalizedPath) return shopSlug ? `/` : "/";
        if (!shopSlug || normalizedPath === shopSlug || normalizedPath.startsWith(`${shopSlug}/`)) {
            return `/${normalizedPath}`;
        }

        return `/${normalizedPath}`;
    };

    const handleNavigation = (path) => {
        const targetPath = getShopPath(path);

        // Clear vendorDetails if present
        if (sessionStorage.getItem("vendorDetails")) {
            sessionStorage.removeItem("vendorDetails");
            window.name = "";
            window.location.href = targetPath;
        } else {
            // Navigate and close the drawer
            navigate(targetPath);
            handleItemClick();
        }

    };


    return (
        <Card
            sx={{
                width: "100%",
                padding: "16px",
                fontFamily: "'Roboto', sans-serif",
                position: "relative",
            }}
        >
            {/* Triangle pointer */}
            <Box
                sx={{
                    position: "absolute",
                    top: "-10px",
                    left: "50%",
                    transform: "translateX(-50%)",
                    width: 0,
                    height: 0,
                    borderLeft: "10px solid transparent",
                    borderRight: "10px solid transparent",
                    borderBottom: "10px solid white",
                }}
            ></Box>

            {/* Conditional Rendering: If no token, show login/signup buttons */}
            {!userAllDetails?.name ? (
                <Box sx={{ textAlign: "center" }}>
                    <Link to={getShopPath("login")}>
                        <Button
                            variant="contained"
                            fullWidth
                            sx={{
                                backgroundColor: "primary",
                                color: themeConfig.colors.background.paper,
                                fontWeight: "bold",
                                textTransform: "none",
                                fontSize: "16px",
                                borderRadius: "10px",
                                "&:hover": {
                                    backgroundColor: "primary.lighte",
                                },
                            }}
                        >
                            LOGIN
                        </Button>
                    </Link>
                    <Link to={getShopPath("signup")}>
                        <Button
                            variant="outlined"
                            fullWidth
                            sx={{
                                color: "primary",
                                fontWeight: "bold",
                                textTransform: "none",
                                fontSize: "16px",
                                margin: "10px 0 0 0",
                                borderRadius: "10px",
                            }}
                        >
                            REGISTER
                        </Button>
                    </Link>
                </Box>
            ) : (
                <>
                    {/* Options List */}
                    <List>
                        {/* Main Options */}
                        {/* <ListItem button onClick={() => handleNavigation("/account/")}>
                            <ListItemIcon><UserRound size={20} /></ListItemIcon>
                            <ListItemText primary="My Profile" />
                        </ListItem> */}


                        <ListItem button onClick={() => handleNavigation("account/my-orders")}>
                            <ListItemIcon>
                                <ShoppingBag size={20} />
                            </ListItemIcon>
                            <ListItemText primary="My Orders" />
                        </ListItem>


                        {/* <ListItem button onClick={() => handleNavigation("account/my-quotation")}>
                            <ListItemIcon>
                                <FileText size={20} />
                            </ListItemIcon>
                            <ListItemText primary="My Cart" />
                            {unreadCount > 0 && (
                                <Box
                                    sx={{
                                        backgroundColor: themeConfig.colors.secondary.main,
                                        color: themeConfig.colors.background.paper,
                                        borderRadius: '50%',
                                        minWidth: '20px',
                                        height: '20px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontSize: '12px',
                                        fontWeight: 'bold',
                                        marginLeft: '20px',
                                    }}
                                >
                                    {unreadCount}
                                </Box>
                            )}
                        </ListItem> */}


                        {/* <ListItem button onClick={() => handleNavigation("account/messaging-center")}>
                            <ListItemIcon>
                                <MessageSquareText size={20} />
                            </ListItemIcon>
                            <ListItemText primary="Message Center" />
                        </ListItem> */}


                        {/* <ListItem button onClick={() => handleNavigation("/account/payments")}>
                            <ListItemIcon>
                                <CreditCard size={20} />
                            </ListItemIcon>
                            <ListItemText primary="Payment" />
                        </ListItem> */}


                        <ListItem button onClick={() => handleNavigation("account/favourite")}>
                            <ListItemIcon>
                                <Heart size={20} />
                            </ListItemIcon>
                            <ListItemText primary="Favorite" />
                        </ListItem>

                    </List>

                    <ListItem button onClick={() => handleNavigation("account/")}>
                        <ListItemIcon>
                            <Settings size={20} />
                        </ListItemIcon>
                        <ListItemText primary="Settings" />
                    </ListItem>

                    <Divider sx={{ my: 1 }} />

                    {/* Secondary Options */}
                    <List>
                        {/* <Link
                            to="/settings"
                            style={{ textDecoration: "none", color: "inherit" }}
                        >
                        <ListItem button>
                            <ListItemIcon>
                                <Settings size={20} />
                            </ListItemIcon>
                            <ListItemText primary="Settings"  />
                        </ListItem>
                        </Link> */}


                        {/* <ListItem button onClick={() => handleNavigation("https://admin-marketplace.mobios.lk/")}>
                            <ListItemIcon>
                                <LogIn size={20} />
                            </ListItemIcon>
                            <ListItemText primary="Vendor Login" />
                        </ListItem> */}


                        {/* <ListItem button onClick={() => handleNavigation("/account/help-center")}>
                            <ListItemIcon>
                                <HelpCircle size={20} />
                            </ListItemIcon>
                            <ListItemText primary="Help Center" />
                        </ListItem> */}


                        {/* <ListItem button onClick={() => handleNavigation("/faq")}>
                            <ListItemIcon>
                                <Info size={20} />
                            </ListItemIcon>
                            <ListItemText primary="FAQ" />
                        </ListItem> */}

                        <ListItem button onClick={handleLogout}>
                            <ListItemIcon>
                                <LogIn size={20} style={{ color: themeConfig.colors.error.main }} />
                            </ListItemIcon>
                            <ListItemText primary="Log out" sx={{ color: themeConfig.colors.error.main }} />
                        </ListItem>
                    </List>
                </>
            )}
        </Card>
    );
}

export default ProfilePopUp;
