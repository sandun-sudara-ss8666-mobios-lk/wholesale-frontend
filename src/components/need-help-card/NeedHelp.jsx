// import { Box, Typography } from "@mui/material";
// import React from "react";
// import NeedHelpIcon from "../../assets/img/ContactUs/chatIcon.png";
// import { useThemeConfig } from "../../context/themeHooks.js";

// export const NeedHelp = () => {
//   const { themeConfig } = useThemeConfig();
//   return (
//     <>
//       <Box
//         sx={{
//           width: { sm: "601px", md: "601px" },
//           height: "auto",
//           backgroundColor: themeConfig.colors.background.neutral,
//           borderRadius: "20px",
//           padding: 4,
//         }}
//       >
//         <Box sx={{ display: "flex" }} gap={4}>
//           <Box
//             sx={{
//               width: "80px",
//               height: "80px",
//               backgroundColor: themeConfig.colors.primary.darker,
//               borderRadius: "10px",
//               display: "flex",
//               justifyContent: "center",
//               alignItems: "center",
//             }}
//           >
//             <img
//               style={{ width: "40px", height: "40px" }}
//               src={NeedHelpIcon}
//               alt="chat Icon"
//             />
//           </Box>
//           <Box>
//             <Typography sx={{ fontWeight: 500, fontSize: "20px" }}>
//               Need help ?
//             </Typography>
//             <Typography sx={{ color: themeConfig.colors.text.secondary }}>
//               You can contact Lorem customer service for help.
//             </Typography>
//             <Typography
//               component="a"
//               href="#"
//               sx={{
//                 fontSize: "13px",
//                 color: themeConfig.colors.primary.darker,
//                 cursor: "poiner",
//                 textDecoration: "none",
//                 "&:hover": { textDecoration: "underline" },
//               }}
//             >
//               Contact Us &gt;
//             </Typography>
//           </Box>
//         </Box>
//       </Box>
//     </>
//   );
// };
