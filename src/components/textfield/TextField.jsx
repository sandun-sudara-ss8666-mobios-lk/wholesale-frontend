import React from "react";
import PropTypes from "prop-types"; // ✅ Import PropTypes
import { TextField as MUITextField, Typography, InputAdornment } from "@mui/material";
import { useThemeConfig } from "../../context/themeHooks";
import { useTheme } from "@mui/material/styles";

const TextField = React.forwardRef(
    (
        {
            autoComplete,
            title,
            placeholder,
            message, // ✅ Holds error message
            backgroundColor,
            endAdornment,
            borderRadius = "10px",
            sx,
            InputProps,
            ...props
        },
        ref
    ) => {
        // ✅ Move hooks inside the component
        const theme = useTheme();
        const { themeConfig } = useThemeConfig();
        
        const defaultBackgroundColor = backgroundColor || themeConfig?.colors?.secondary?.main || "transparent";
        const inputTextColor = "#000000";

        return (
            <>
                {title && (
                    <Typography variant="h6" fontWeight={520} color={themeConfig.colors.text.secondary}>
                        {title}
                    </Typography>
                )}

                <MUITextField
                    variant="outlined"
                    type="text"
                    placeholder={placeholder}
                    inputRef={ref}
                    fullWidth
                    autoComplete={autoComplete || ""}
                    InputProps={{
                        ...InputProps,
                        endAdornment: endAdornment ? (
                            <InputAdornment position="end">{endAdornment}</InputAdornment>
                        ) : InputProps?.endAdornment || null,
                    }}
                    sx={[
                        {
                            "& .MuiOutlinedInput-root": {
                                borderRadius: "10px",
                                backgroundColor: defaultBackgroundColor,
                                "& fieldset": {
                                    border: message ? `2px solid ${themeConfig.colors.error.main}` : `2px solid ${themeConfig?.colors?.secondary?.light || theme.palette.primary.main}`,
                                    borderWidth: "2px",
                                },
                                "&:hover fieldset": {
                                    borderColor: message ? themeConfig.colors.error.main : (themeConfig?.colors?.secondary?.dark || theme.palette.secondary.dark),
                                },
                                "&.Mui-focused fieldset": {
                                    borderColor: message ? themeConfig.colors.error.main : (themeConfig?.colors?.primary?.main || theme.palette.primary.main),
                                },
                            },
                            "& .MuiInputBase-input": {
                                color: inputTextColor,
                                WebkitTextFillColor: inputTextColor,
                            },
                            "& input": {
                                padding: "7px",
                                fontSize: "14px",
                                color: inputTextColor,
                                WebkitTextFillColor: inputTextColor,
                                borderRadius: borderRadius || "10px",
                            },
                            "& input::placeholder": {
                                color: "gray",
                                WebkitTextFillColor: "gray",
                            },
                        },
                        ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
                    ]}
                    error={!!message} // ✅ Highlights field in red if error exists
                    helperText={message} // ✅ Shows error message
                    {...props}
                />
            </>
        );
    }
);

TextField.displayName = "CustomTextField";

// ✅ Add PropTypes for validation
TextField.propTypes = {
    title: PropTypes.string, // Title above the input field
    placeholder: PropTypes.string, // Placeholder inside the input field
    message: PropTypes.string, // Error message displayed below the input
    backgroundColor: PropTypes.string, // Background color of input
    endAdornment: PropTypes.node, // End adornment (like eye icon for password field)
};

export default TextField;
