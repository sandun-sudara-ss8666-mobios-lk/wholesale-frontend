// import { Avatar, Box, Typography } from "@mui/material";
// import { useThemeConfig } from "../../context/themeHooks.js";

// // eslint-disable-next-line react/prop-types
// function Category({ categoryTitle , categoryImg }) {
//   const { themeConfig } = useThemeConfig();
//   return (
//     <Box
//       sx={{
//         display: "flex",
//         justifyContent: "center",
//         alignItems: "center",
//         flexDirection: "column",
//         background: "none",
//         border: "none",
//       }}
//     >
//       <Box
//         sx={{
//           width: "200px",
//           height: "200px",
//           borderRadius: "100%",
//           backgroundColor: themeConfig.colors.background.neutral,
//           display: "flex",
//           justifyContent: "center",
//           alignItems: "center",
//         }}
//       >
     
//           <img
//             style={{ width: "110px", height: "auto", objectFit: "cover" }}
//             src={categoryImg}   
//           ></img>
//       </Box>

//       <Typography variant="h5" fontWeight={500} color={themeConfig.colors.text.secondary}>
//         {categoryTitle}
//       </Typography>
//     </Box>
//   );
// }

// export default Category;
