// import React from "react";
// import { Card, Button, Typography, Divider, Box, List, ListItem, ListItemIcon, ListItemText } from "@mui/material";
// import { ShoppingBagIcon, CreditCard, Heart, FileText, Settings, HelpCircle, Info, LogIn, UserPlus, MessageSquareText } from "lucide-react";
// import { useNavigate, Link as RouterLink} from "@/lib/router";
// import { useCurrentShopSlug } from "../../utils/shopUtils.js";
// import { useThemeConfig } from "../../context/themeHooks.js";

// function ProfilePopUp() {

//   const navigate = useNavigate();
//   const { themeConfig } = useThemeConfig();
//   const shopSlug = useCurrentShopSlug();
//   return (
//     <Card
//       sx={{
//         width: "100%",
//         borderRadius: "20px",
//         border: `3px solid ${themeConfig.colors.border}`,
//         boxShadow: themeConfig.custom.shadow.z1,
//         padding: "16px",
//         fontFamily: "'Roboto', sans-serif",
//         position: "relative",
//       }}
//     >
//       {/* Triangle pointer */}
//       <Box
//         sx={{
//           position: "absolute",
//           top: "-10px",
//           left: "50%",
//           transform: "translateX(-50%)",
//           width: 0,
//           height: 0,
//           borderLeft: "10px solid transparent",
//           borderRight: "10px solid transparent",
//           borderBottom: "10px solid white",
//         }}
//       ></Box>

//       {/* Sign In and Register Buttons */}
//       <Box sx={{ textAlign: "center", mb: 2 }}>
//         <Button
//           variant="contained"
//           fullWidth
//           sx={{
//             backgroundColor: themeConfig.colors.primary.darker,
//             color: themeConfig.colors.background.paper,
//             fontWeight: "bold",
//             textTransform: "none",
//             fontSize: "16px",
//             borderRadius: "10px",
//             "&:hover": {
//               backgroundColor: themeConfig.colors.primary.main,
//             },
//           }}
//           onClick={() => navigate(`/login`)}
//         >
//           SIGN IN
//         </Button>
//         <Button
//           variant="outlined"
//           fullWidth
//           sx={{
//             color: themeConfig.colors.primary.darker,
//             fontWeight: "bold",
//             textTransform: "none",
//             fontSize: "16px",
//             margin: "10px 0 ",
//             borderRadius: "10px",
//           }}
//           onClick={() => navigate(`/signup`)}
//         >
//           REGISTER
//         </Button>
//       </Box>
//       <Divider sx={{ my: 1 }} />

//       {/* Options List */}
//       <List>
//         {/* Main Options */}
//         <ListItem
//           button
//           component={RouterLink}
//           to="/address">
//           <ListItemIcon>
//             <ShoppingBagIcon size={20} />
//           </ListItemIcon>
//           <ListItemText primary="My Orders" />
//         </ListItem>
//         <ListItem button>
//           <ListItemIcon>
//             <MessageSquareText size={20} />
//           </ListItemIcon>
//           <ListItemText primary="Message Center" />
//         </ListItem>
//         <ListItem button>
//           <ListItemIcon>
//             <CreditCard size={20} />
//           </ListItemIcon>
//           <ListItemText primary="Payment" />
//         </ListItem>
//         <ListItem button>
//           <ListItemIcon>
//             <Heart size={20} />
//           </ListItemIcon>
//           <ListItemText primary="Favorite" />
//         </ListItem>
//         <ListItem button>
//           <ListItemIcon>
//             <FileText size={20} />
//           </ListItemIcon>
//           <ListItemText primary="My Quotations" />
//         </ListItem>

//         <Divider sx={{ my: 1 }} />

//         {/* Secondary Options */}
//         <ListItem>
//           <ListItemIcon>
//             <Settings size={20} />
//           </ListItemIcon>
//           <ListItemText primary="Settings" sx={{ color: themeConfig.colors.text.secondary }} />
//         </ListItem>
//         <ListItem>
//           <ListItemIcon>
//             <LogIn size={20} />
//           </ListItemIcon>
//           <ListItemText primary="Vendor Login" sx={{ color: themeConfig.colors.text.secondary }} />
//         </ListItem>
//         <ListItem>
//           <ListItemIcon>
//             <HelpCircle size={20} />
//           </ListItemIcon>
//           <ListItemText primary="Help Center" sx={{ color: themeConfig.colors.text.secondary }} />
//         </ListItem>
//         <ListItem>
//           <ListItemIcon>
//             <Info size={20} />
//           </ListItemIcon>
//           <ListItemText primary="FAQ" sx={{ color: themeConfig.colors.text.secondary }} />
//         </ListItem>
//         <ListItem>
//           <ListItemIcon>
//             <UserPlus size={20} />
//           </ListItemIcon>
//           <ListItemText primary="Sign Out" sx={{ color: themeConfig.colors.text.secondary }} />
//         </ListItem>
//       </List>
//     </Card>
//   );
// }

// export default ProfilePopUp;
