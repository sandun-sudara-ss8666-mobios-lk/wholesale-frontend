// import { Box, Typography } from "@mui/material";
// import React from "react";
// import { useThemeConfig } from "../../context/themeHooks.js";

// export const OrderIssues = ({ title, body }) => {
//   const { themeConfig } = useThemeConfig();
//   return (
//     <>
//       <Box
//         sx={{
//           width: { sm: "601px", md: "601px" },
//           height: "auto",
//           backgroundColor: themeConfig.colors.background.neutral,
//           borderRadius: "20px",
//           padding: 6,
//         }}
//       >
//         <Box sx={{ display: "flex" }} gap={4}>
//           <Box
//             sx={{
//               width: "80px",
//               height: "80px",
//               backgroundColor: themeConfig.colors.background.paper,
//               borderRadius: "10px",
//               display: "flex",
//               justifyContent: "center",
//               alignItems: "center",
//             }}
//           >
//             <img
//               style={{ width: "40px", height: "40px" }}
//               src="#"
//               alt="Order issues"
//             />
//           </Box>
//           <Box>
//             <Typography sx={{ fontWeight: 500, fontSize: "20px" }}>
//               {title}
//             </Typography>
//             <Typography sx={{ color: themeConfig.colors.text.secondary }}>{body} &gt;</Typography>
//             <Typography sx={{ color: themeConfig.colors.text.secondary }}>{body} &gt;</Typography>
//             <Typography sx={{ color: themeConfig.colors.text.secondary }}>{body} &gt;</Typography>
//           </Box>
//         </Box>
//       </Box>
//     </>
//   );
// };
