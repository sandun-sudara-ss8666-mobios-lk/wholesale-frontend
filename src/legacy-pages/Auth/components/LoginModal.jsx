import { useRef, useState } from "react";
import {
  Box,
  Button,
  Checkbox,
  Grid,
  IconButton,
  Link,
  Modal,
  Typography,
  useTheme,
} from "@mui/material";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import Close from "@mui/icons-material/Close";
import AuthService from "../../../service/auth/AuthService.js";
import { setUser } from "../../../features/userSlice.js";
import { useDispatch } from "react-redux";
import { useNavigate } from "@/lib/router";
import Swal from "sweetalert2";
import Logo from "../../../../public/Logo.png";
import LoginImage from "../../../assets/CustomerImg.png";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import SigninSchema from "../../../schema/signin.schema.js";
import FooterVendor from "../../../components/footer/Footer.jsx";
import Captchar from "../../Login/Captcha.jsx";
import PropTypes from "prop-types";
import DynamicImage from "../../../components/DynamicImage.jsx";
import { useThemeConfig } from "../../../context/themeHooks.js";
import { getCurrentVendorId } from "../../../utils/shopUtils.js";
import { use } from "react";
import TextField from "../../../components/textfield/TextField.jsx";
import { clearGuestToken } from "../../../utils/guestSession.js";
// import ReCAPTCHA from "react-google-recaptcha";

LoginModal.propTypes = {
  //   config: PropTypes.object.isRequired,
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onConfigUpdated: PropTypes.func.isRequired,
};

export default function LoginModal({ config, open, onClose, onConfigUpdated }) {
  const formRef = useRef({});
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [captchaToken, setCaptchaToken] = useState(null); // State for storing CAPTCHA token
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { themeConfig } = useThemeConfig();
  const theme = useTheme();
  const [resetCaptcha, setResetCaptcha] = useState(false);
  const [formData, setFormData] = useState(null);

  const vendorId = getCurrentVendorId();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    mode: "onSubmit",
    defaultValues: {
      email: "",
      password: "",
    },
    resolver: yupResolver(SigninSchema),
  });

  const togglePasswordVisibility = () => {
    setShowPassword((prev) => !prev);
  };

  const Toast = Swal.mixin({
    toast: true,
    position: "top-end",
    showConfirmButton: false,
    timer: 3000,
    timerProgressBar: true,
    didOpen: (toast) => {
      toast.onmouseenter = Swal.stopTimer;
      toast.onmouseleave = Swal.resumeTimer;
    },
  });

  const onSubmit = async (formData) => {
    const isCaptchaValid = Boolean(
      formRef.current?.isVerified ||
      formRef.current?.captcha === "VALIDATED" ||
      formRef.current?.captchaID === "PUZZLE_CAPTCHA"
    );

    if (!isCaptchaValid) {
      setResetCaptcha(!resetCaptcha);
      return Toast.fire({
        icon: "error",
        title: "Please complete the puzzle verification.",
      });
    }

    try {
      const response = await AuthService.getCaptchaValidate({
        captchaId: formRef.current.captchaID,
        captchaText: formRef.current.captcha,
      });
      console.log("CAPTCHA Response:", response);
      if (response.data == "VALIDATED") {
        try {
          const response = await AuthService.getUserLogin({
            email: formData.email, 
            password: formData.password, 
            vendor_id: vendorId ? parseInt(vendorId) : null
          });
          const user = response.data;

          dispatch(setUser({ user }));
          localStorage.setItem("userData", JSON.stringify(user));
          clearGuestToken();

          // console.log(localStorage.getItem("userData"))
          Toast.fire({
            icon: "success",
            title: "Login successful!",
          });
          onClose();
          //   navigate("/");
        } catch (error) {
          setResetCaptcha(!resetCaptcha);
          Toast.fire({
            icon: "error",
            title:
              error.response?.data?.message ||
              "Login failed. Please try again.",
          });
        }
      } else {
        console.log("error", response.status);

        throw new Error("Invalid CAPTCHA. Please try again.", response.status);
      }
    } catch (error) {
      console.error("Error during login:", error);
      setResetCaptcha(!resetCaptcha);
      Toast.fire({
        icon: "error",
        title:
          error.response?.data?.message ||
          error.message ||
          "Login failed. Please try again.",
      });
    }
  };

  return (
    <Modal open={open} onClose={onClose} aria-labelledby="edit-category-modal">
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "100vh",
          p: 2,
        }}
      >
        <Box
          sx={{
            backgroundColor: themeConfig.colors.background.paper,
            width: { xs: "95%", sm: "500px" },
            maxWidth: "500px",
            maxHeight: "90vh",
            overflowY: "auto",
            borderRadius: "15px",
            boxShadow: themeConfig.custom.shadow.z8,
            padding: { xs: 2.5, sm: 4 },
            position: "relative",
          }}
        >
          {/* Close Button */}
          <IconButton
            onClick={onClose}
            sx={{
              position: "absolute",
              top: 10,
              right: 10,
              color: themeConfig.colors.text.primary,
            }}
          >
            <Close />
          </IconButton>

          {/* Header */}
          <Box textAlign="center" mb={3}>
            <DynamicImage
              src={themeConfig.logo}
              alt={themeConfig.brandName}
              sx={{
                width: { xs: 60, sm: 70, md: 80 },
                height: { xs: 60, sm: 70, md: 80 },
                borderRadius: themeConfig?.logoRadius || undefined,
                margin: "0 auto",
                objectFit: "contain",
              }}
            />
            <Typography variant="h5" fontWeight="bold" mt={1}>
              WELCOME
            </Typography>
            <Typography variant="body2" sx={{ color: themeConfig.colors.text.secondary, mt: 1 }}>
              Sign in to access your account and explore endless shopping
              possibilities.
            </Typography>
          </Box>

          {/* Form Section */}
          <Box component="form" onSubmit={handleSubmit(onSubmit)}>
            {/* Email Input */}
            <TextField
              label="Email Address"
              placeholder="Enter your email address"
              fullWidth
              {...register("email")}
              error={!!errors.email}
              helperText={errors.email?.message}
              sx={{ mb: 2 }}
            />

            {/* Password Input */}
            <TextField
              label="Password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              fullWidth
              {...register("password")}
              error={!!errors.password}
              helperText={errors.password?.message}
              sx={{ mb: 2 }}
              InputProps={{
                endAdornment: (
                  <IconButton onClick={togglePasswordVisibility}>
                    {showPassword ? <Visibility /> : <VisibilityOff />}
                  </IconButton>
                ),
              }}
            />

            {/* CAPTCHA */}
            <Box sx={{ mt: 2 }}>
              <Captchar formRef={formRef} resetCaptcha={resetCaptcha} />
            </Box>

            {/* Submit Button */}
            <Button
              fullWidth
              variant="contained"
              sx={{
                mt: 3,
                backgroundColor: themeConfig?.colors?.primary?.main,
                color: themeConfig.colors.background.paper,
                fontWeight: "bold",
                textTransform: "none",
                fontSize: "16px",
                borderRadius: "15px",
                "&:hover": {
                  backgroundColor: themeConfig?.colors?.primary?.main?.darker
                },
              }}
              type="submit"
            >
              Sign In
            </Button>
          </Box>
        </Box>
      </Box>
    </Modal>
  );
}

