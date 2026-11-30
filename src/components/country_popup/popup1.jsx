// import React, { useState } from "react";
// import { Card, Button, Typography, Select, MenuItem, Box } from "@mui/material";
// import FlagSL from "../../assets/flag_sri_lanka.png";
// import { useTheme } from "@emotion/react";
// import { useThemeConfig } from "../../context/themeHooks.js";

// function CountryPopUp() {
//   const { themeConfig } = useThemeConfig();
//   const [selectedCountry, setSelectedCountry] = useState("Sri Lanka");
//   const [selectedCurrency, setSelectedCurrency] = useState("LKR");
//   const [selectedLanguage, setSelectedLanguage] = useState("Sri Lanka");
//   const theme = useTheme();
//   const countries = [
//     { currency: "LKR", name: "Sri Lanka", flag: FlagSL, language: "Sri Lanka" },
//   ];
//   const boderColor = theme.palette.grey[300];

//   const handleChangeCountry = (event) => {
//     setSelectedCountry(event.target.value);
//   };
//   const handleChangeCurrency = (event) => {
//     setSelectedCurrency(event.target.value);
//   };
//   const handleChangeLanguage = (event) => {
//     setSelectedLanguage(event.target.value);
//   };

  

//   return (
//     <Card
//       sx={{
//         width: "100%",
//         borderRadius: "20px",
//         padding: "16px",
//         fontFamily: "'Roboto', sans-serif",
//         position: "relative",
//         backgroundColor: themeConfig.colors.background.paper,
//       }}
//     >
//       <Typography
//         sx={{
//           fontSize: "18px",
//           fontWeight: "600",
//           lineHeight: "27px",
//           paddingBottom: "8px",
//         }}
//       >
//         Ship To
//       </Typography>
//       <Select
//         value={selectedCountry}
//         onChange={handleChangeCountry}
//         displayEmpty
//         fullWidth
//         sx={{
//           border: `2px solid ${themeConfig.colors.border}`,
//           borderRadius: "5px",
//           mb: "16px",
//           height: "30px",
//         }}
//       >
//         {countries.map((country) => (
//           <MenuItem key={country.name} value={country.name}>
//             <Box display="flex" alignItems="center" gap="8px">
//               <img
//                 src={country.flag}
//                 alt={country.name}
//                 style={{ width: "24px", height: "16px", objectFit: "cover" }}
//               />
//               <Typography>{country.name}</Typography>
//             </Box>
//           </MenuItem>
//         ))}
//       </Select>

//       <Typography
//         sx={{
//           fontSize: "18px",
//           fontWeight: "600",
//           lineHeight: "27px",
//           paddingBottom: "8px",
//         }}
//       >
//         Currency
//       </Typography>
//       <Select
//         value={selectedCurrency}
//         onChange={handleChangeCurrency}
//         displayEmpty
//         fullWidth
//         sx={{
//           border: `2px solid ${themeConfig.colors.border}`,
//           borderRadius: "5px",
//           mb: "16px",
//           height: "30px",
//         }}
//       >
//         {countries.map((country) => (
//           <MenuItem key={country.currency} value={country.currency}>
//             <Box display="flex" alignItems="center" gap="8px">
//               <Typography>{country.currency}</Typography>
//             </Box>
//           </MenuItem>
//         ))}
//       </Select>

//       <Typography
//         sx={{
//           fontSize: "18px",
//           fontWeight: "600",
//           lineHeight: "27px",
//           paddingBottom: "8px",
//         }}
//       >
//         Language
//       </Typography>
//       <Select
//         value={selectedLanguage}
//         onChange={handleChangeLanguage}
//         displayEmpty
//         fullWidth
//         sx={{
//           border: `2px solid ${themeConfig.colors.border}`,
//           borderRadius: "5px",
//           mb: "16px",
//           height: "30px",
//         }}
//       >
//         {countries.map((country) => (
//           <MenuItem key={country.language} value={country.language}>
//             <Box display="flex" alignItems="center" gap="8px">
//               <Typography>{country.language}</Typography>
//             </Box>
//           </MenuItem>
//         ))}
//       </Select>
      
//       <Button
//         variant="contained"
//         fullWidth
//         sx={{
//           height: "30px",
//         }}
//       >
//         SAVE
//       </Button>
//     </Card>
//   );
// }

// export default CountryPopUp;
