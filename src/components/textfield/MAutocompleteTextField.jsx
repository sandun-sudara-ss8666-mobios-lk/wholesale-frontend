// import { Box, TextField, Typography, Autocomplete } from "@mui/material";
// import { Controller } from "react-hook-form";
// import PropTypes from 'prop-types';
// import { useThemeConfig } from "../../context/themeHooks.js";

// const MAutocompleteTextField = ({
//   name,
//   control,
//   label,
//   required,
//   placeholder = "",
//   options,
//   getOptionLabel,
//   value,
//   onChange,
//   error,
//   helperText,
// }) => {
//   const { themeConfig } = useThemeConfig();
//   return (
//   <Box
//     sx={{
//       display: "flex",
//       justifyContent: "start",
//       flexDirection: "column",
//       alignItems: "start",
//       width: "100%",
//     }}
//   >
//     {label && (
//       <Typography
//         variant="subtitle2"
//         fontWeight={400}
//         color={themeConfig.colors.text.primary}
//         sx={{ fontSize: '0.875rem' }}
//       >
//         {label} {required && <Typography component="span" color="error">*</Typography>}
//       </Typography>
//     )}
//     <Controller
//       control={control}
//       name={name}
//       render={({ field, fieldState: { error: fieldError } }) => (
//         <Autocomplete
//           {...field}
//           options={options}
//           getOptionLabel={getOptionLabel}
//           value={value}
//           fullWidth
//           onChange={(event, newValue) => {
//             field.onChange(newValue);
//             if (onChange) {
//               onChange(newValue);
//             }
//           }}
//           renderInput={(params) => (
//             <TextField
//               {...params}
//               placeholder={placeholder}
//               variant="outlined"
//               fullWidth
//               error={!!fieldError || !!error}
//               helperText={fieldError?.message || helperText}
//               sx={{
//                 ".MuiOutlinedInput-root": {
//                   borderRadius: "8px",
//                   mt: label ? 1 : 0,
//                   color: themeConfig.colors.text.primary,
//                   height: '36px',
//                   fontSize: '0.875rem',
//                 },
//                 "& .MuiInputLabel-root": {
//                   color: themeConfig.colors.text.primary,
//                 },
//                 "& .MuiFormHelperText-root": {
//                   color: themeConfig.colors.text.primary,
//                 },
//                 "& .MuiInputBase-input": {
//                   height: "auto",
//                 },
//               }}
//               InputLabelProps={{
//                 style: { color: themeConfig.colors.text.primary },
//               }}
//             />
//           )}
//         />
//       )}
//     />
//   </Box>
// );
// };

// MAutocompleteTextField.propTypes = {
//   name: PropTypes.string.isRequired,
//   control: PropTypes.object.isRequired,
//   label: PropTypes.string.isRequired,
//   required: PropTypes.bool,
//   placeholder: PropTypes.string,
//   options: PropTypes.array.isRequired,
//   getOptionLabel: PropTypes.func.isRequired,
//   value: PropTypes.any,
//   onChange: PropTypes.func,
//   error: PropTypes.bool,
//   helperText: PropTypes.string,
// };

// export default MAutocompleteTextField;