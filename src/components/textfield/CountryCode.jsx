import React, { useState, useEffect, useImperativeHandle } from "react";
import { Box, MenuItem, Select, Typography, Autocomplete } from "@mui/material";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import { countryCodes } from "../../utils/countryCodes";
import TextField from "./TextField";
import { useThemeConfig } from "../../context/themeHooks";
import { useTheme } from "@mui/material/styles";

countryCodes.sort((a, b) => parseInt(a.code) - parseInt(b.code)); // Sort by country code from smallest to largest number

const CountryCode = React.forwardRef(
  (
    {
      fullWidth = false,
      message,
      onChange,
      value,
      backgroundColor,
      fontColor,
      // fieldName,
      title,
      disableHover,
      ...props
    },
    ref
  ) => {
    const [selectedCountry, setSelectedCountry] = useState(
      countryCodes.find(country => country.code === "94") || countryCodes[0]
    );
    const [phoneNumber, setPhoneNumber] = useState("");
    const inputRef = React.useRef(null);
    const theme = useTheme();
    const { themeConfig } = useThemeConfig();

    const defaultBackgroundColor = backgroundColor || themeConfig?.colors?.secondary?.main || "transparent";

    // Create a combined value for external access
    const getCombinedValue = () => `${selectedCountry.code}${phoneNumber}`;

    // Use imperative handle to expose custom methods through the ref
    useImperativeHandle(ref, () => ({
      // Forward all native properties/methods of the input
      ...inputRef.current,
      // Add custom property to get combined value
      get value() {
        return getCombinedValue();
      },
      // Original input value is still accessible
      get inputValue() {
        return phoneNumber;
      },
      // Country code is accessible
      get countryCode() {
        return selectedCountry.code;
      },
      // Allow setting the combined value
      set value(val) {
        // Try to extract country code
        const countryCode = countryCodes.find((country) =>
          val.startsWith(country.code)
        );

        if (countryCode) {
          setSelectedCountry(countryCode);
          setPhoneNumber(val.substring(countryCode.code.length));
        } else {
          // If no country code match, just set the phone number
          setPhoneNumber(val);
        }
      },
      // Focus method should still work
      focus: () => {
        inputRef.current?.focus();
      },
    }));

    // Combine country code and phone number without + symbol
    const handlePhoneChange = (event) => {
      const newPhoneNumber = event.target.value;
      const numericValue = newPhoneNumber.replace(/\D/g, ""); // Remove all non-digit characters
      setPhoneNumber(numericValue);

      // Call the parent's onChange with combined value
      if (onChange) {
        const combinedValue = `${selectedCountry.code}${newPhoneNumber}`;
        onChange({
          target: {
            name: props.name || "phone",
            value: combinedValue,
          },
        });
      }
    };

    const handleCountryChange = (event) => {
      const selected = countryCodes.find(
        (country) => country.code === event.target.value
      );
      setSelectedCountry(selected);

      // Update combined value when country changes too
      if (onChange && phoneNumber) {
        const combinedValue = `${selected.code}${phoneNumber}`;
        onChange({
          target: {
            name: props.name || "phone",
            value: combinedValue,
          },
        });
      }
    };

    // Initialize with the value if provided
    useEffect(() => {
      if (value) {
        // Try to find the country code in the value
        const countryCode = countryCodes.find((country) =>
          value.startsWith(country.code)
        );

        if (countryCode) {
          setSelectedCountry(countryCode);
          setPhoneNumber(value.substring(countryCode.code.length));
        } else {
          // If no country code match, just set the phone number
          setPhoneNumber(value);
        }
      }
    }, []);

    return (
      <Box>
        {/* <Typography variant="subtitle2" fontWeight={400} color="#757575">
          {fieldName} <span style={{ color: "red" }}>*</span>
        </Typography> */}
        {title && (
          <Typography variant="subtitle2" fontWeight={400} color={themeConfig.colors.text.primary}>
            {title}
          </Typography>
        )}

        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            border: message ? `2px solid ${themeConfig.colors.error.main}` : `2px solid ${themeConfig?.colors?.secondary?.light || theme.palette.primary.main}`,
            borderRadius: "10px",
            overflow: "hidden",
            backgroundColor: defaultBackgroundColor,
            width: fullWidth ? "100%" : "auto",
            height: "34px",
            transition: "border-color 0.2s ease", // ✅ Smooth transition for hover/focus
            "&:hover": {
                borderColor: message ? themeConfig.colors.error.main : (themeConfig?.colors?.secondary?.dark || theme.palette.secondary.dark),
            },
            "&:focus-within": {
              borderColor: message ? themeConfig.colors.error.main : (themeConfig?.colors?.primary?.main || theme.palette.primary.main),
            },
          }}
        >
          {/* Country Dropdown */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              flex: "0 0 90px",
            }}
          >
            {/* Dropdown Select */}
            <Select
              value={selectedCountry.code}
              onChange={handleCountryChange}
              IconComponent={ArrowDropDownIcon}
              MenuProps={{
                PaperProps: {
                  style: {
                    maxHeight: 200, // Limit dropdown height
                    width: 100, // Set a reasonable width
                  },
                },
              }}
              sx={{
                width: "90%",
                height: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: defaultBackgroundColor, // ✅ Use consistent background color
                "& .MuiSelect-select": {
                  // display: "flex",
                  py: 0.5,
                  px: 0.4,
                  border: "none",
                },
                "& .MuiOutlinedInput-notchedOutline": {
                  borderStyle: "none",
                },
              }}
            >
              {countryCodes.map((country) => (
                <MenuItem key={country.code} value={country.code}>
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: "4px",
                    }}
                  >
                    <img
                      src={country.flag}
                      alt={`${country.label} Flag`}
                      style={{ width: "20px", height: "15px" }}
                    />
                    <Typography sx={{ fontSize: "13px" }}>
                      +{country.code}
                    </Typography>
                  </Box>
                </MenuItem>
              ))}
            </Select>
          </Box>

          {/* Phone Number Input */}
          <TextField
            inputRef={inputRef}
            variant="standard"
            fullWidth={fullWidth}
            placeholder="Enter phone number"
            value={phoneNumber}
            onChange={handlePhoneChange}
            inputProps={{
              inputMode: "numeric", // Brings up number keyboard on mobile
              pattern: "[0-9]*", // Accepts only digits
            }}
            InputProps={{
              disableUnderline: true,
            }}
            // sx={{
            //   fullWidth,
            //   "& .MuiOutlinedInput-root": {
            //     borderRadius: "10px",
            //     "& fieldset": {
            //       borderColor: "#D9D9D9",
            //       borderWidth: "2px",
            //     },
            //     "&:hover fieldset": {
            //       borderColor: "#1A237E",
            //     },
            //     "&.Mui-focused fieldset": {
            //       borderColor: "#1A237E",
            //     },
            //   },
            //   "& input": {
            //     padding: "8px",
            //     fontSize: "16px",
            //     color: "#757575",
            //     backgroundColor: backgroundColor || "transparent",
            //   },
            //   "& input::placeholder": {
            //     color: "#BDBDBD",
            //   },
            // }}
            {...props}
          />
        </Box>
        {message && (
          <Typography variant="body2" color="error" sx={{ ml: 2, mt: 1 }}>
            {message}
          </Typography>
        )}
      </Box>
    );
  }
);

CountryCode.displayName = "CountryCode";

export default CountryCode;
