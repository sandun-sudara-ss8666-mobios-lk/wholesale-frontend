import React, { useEffect, useState } from "react";
import {
  Typography,
  InputAdornment,
  IconButton,
  Box,
  LinearProgress,
} from "@mui/material";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import TextField from "../textfield/TextField";
import { useThemeConfig } from "../../context/themeHooks.js";
const PasswordInput = ({
  // eslint-disable-next-line react/prop-types
  label,
  // eslint-disable-next-line react/prop-types
  name,
  // eslint-disable-next-line react/prop-types
  register,
  // eslint-disable-next-line react/prop-types
  errors,
  disableCopyPaste,
  placeholder,
  autoComplete,
  showStrengthIndicator = false, // New prop to control strength indicator
}) => {
  const { themeConfig } = useThemeConfig();
  const [showPassword, setShowPassword] = React.useState(false);
  const [password, setPassword] = useState("");
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [strengthLabel, setStrengthLabel] = useState("");
  
  const handleClickShowPassword = () => setShowPassword(!showPassword);
  const handleMouseDownPassword = (event) => event.preventDefault();

  const togglePasswordVisibility = () => {
    setShowPassword((prev) => !prev);
  };

  useEffect(() => {
    if (autoComplete == "new-password") {
      setPassword(generatePassword()); // Auto-generate a secure password
    }
  }, [autoComplete]);

  const generatePassword = (length = 12) => {
    const charset =
      "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@$!%*?&#";
    let password = "";
    for (let i = 0; i < length; i++) {
      password += charset.charAt(Math.floor(Math.random() * charset.length));
    }
    return password;
  };

  // Password strength calculation function
  const calculatePasswordStrength = (password) => {
    if (!password) return { strength: 0, label: "" };
    
    let score = 0;
    let label = "";
    
    // Length criteria
    if (password.length >= 8) score += 25;
    if (password.length >= 12) score += 15;
    
    // Character variety criteria
    if (/[a-z]/.test(password)) score += 15; // lowercase
    if (/[A-Z]/.test(password)) score += 15; // uppercase
    if (/[0-9]/.test(password)) score += 15; // numbers
    if (/[^A-Za-z0-9]/.test(password)) score += 15; // special characters
    
    // Determine label and color
    if (score < 40) {
      label = "Weak";
    } else if (score < 70) {
      label = "Fair";
    } else if (score < 85) {
      label = "Good";
    } else {
      label = "Strong";
    }
    
    return { strength: Math.min(score, 100), label };
  };

  // Get color based on strength
  const getStrengthColor = (strength) => {
    if (strength < 40) return themeConfig.colors.error.main;
    if (strength < 70) return themeConfig.colors.warning.main;
    if (strength < 85) return themeConfig.colors.info.main;
    return themeConfig.colors.success.main;
  };

  return (
    <div>
      <Typography variant="subtitle2" fontWeight={400} >
        {label} <span style={{ color: themeConfig.colors.error.main }}>*</span>
      </Typography>
      <TextField
        autoComplete={autoComplete || ""}    
        placeholder={placeholder || `Minimum 8 character long ${label.toLowerCase()}`}
        type={showPassword ? "text" : "password"}

        // sx={{
        //   flex: 1,
        //   fontSize: "16px",
        //   border: "1.5px solid #D9D9D9",
        //   borderRadius: "10px",
        //   backgroundColor: "#E5BABA",
        //   "& input::placeholder": {
        //     // padding: " 8px",
        //     fontSize: "16px",
        //     color: "#BDBDBD",
        //   },
        //   "& input": {
        //     padding: " 6px",
        //     fontSize: "16px",
        //     color: "#757575",
        //     // borderRadius: 10,
        //   },
        // }}
        {...register(name)}
        fullWidth
        onChange={(e) => {
          if (showStrengthIndicator) {
            const newPassword = e.target.value;
            setPassword(newPassword);
            const { strength, label } = calculatePasswordStrength(newPassword);
            setPasswordStrength(strength);
            setStrengthLabel(label);
          }
        }}
        InputProps={{
          endAdornment: (
            <InputAdornment position="end">
              <IconButton onClick={togglePasswordVisibility} color="primary">
                {showPassword ? <Visibility /> : <VisibilityOff />}
              </IconButton>
            </InputAdornment>
          ),
          onPaste: disableCopyPaste
            ? (e) => {
                e.preventDefault();
                // alert("Pasting is not allowed in this field.");
              }
            : undefined,
          onCopy: disableCopyPaste
            ? (e) => {
                e.preventDefault();
                // alert("Copying is not allowed in this field.");
              }
            : undefined,
        }}
      />
      
      {/* Password Strength Indicator */}
      {showStrengthIndicator && password && (
        <Box sx={{ mt: 1 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
            <Typography variant="caption" sx={{ color: themeConfig.colors.text.secondary }}>
              Password Strength:
            </Typography>
            <Typography 
              variant="caption" 
              sx={{ 
                color: getStrengthColor(passwordStrength),
                fontWeight: 600 
              }}
            >
              {strengthLabel}
            </Typography>
          </Box>
          <LinearProgress
            variant="determinate"
            value={passwordStrength}
            sx={{
              height: 5,
              borderRadius: 3,
              backgroundColor: themeConfig.colors.border,
              '& .MuiLinearProgress-bar': {
                backgroundColor: getStrengthColor(passwordStrength),
                borderRadius: 3,
              },
            }}
          />
          <Box sx={{ mt: 0.2}}>
            <Typography variant="caption" sx={{ color: themeConfig.colors.text.secondary, fontSize: '10px' }}>
              Use 8+ characters with a mix of letters, numbers & symbols
            </Typography>
          </Box>
        </Box>
      )}
      
      <p style={{ color: themeConfig.colors.error.main }}>{errors[name]?.message}</p>
    </div>
  );
};

export default PasswordInput;
