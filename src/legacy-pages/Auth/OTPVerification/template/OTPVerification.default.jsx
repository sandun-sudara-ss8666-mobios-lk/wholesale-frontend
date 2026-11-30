import {useEffect, useRef, useState} from "react";
import {Box, Button, Link, Typography} from "@mui/material";
import {useNavigate} from "@/lib/router";
import AuthService from "../../../../service/auth/AuthService.js";
import TextField from "../../../../components/textfield/TextField.jsx";
import Swal from "sweetalert2";

import {useDispatch, useSelector} from "react-redux";
import {setEmailDetails} from "../../../../features/userSlice.js";
import FooterVendor from "../../../../components/footer/Footer.jsx";
import DynamicImage from "../../../../components/DynamicImage.jsx";
import {useThemeConfig} from "../../../../context/themeHooks.js";
import PageService from "../../../../service/mainServices/PageService.js";
import LoadingSpinner from "../../../../components/loading-animation/LoadingSpinner.jsx";
import {useCurrentShopSlug} from "../../../../utils/shopUtils.js";

const defaultPageContent = {
    title: "Enter Your OTP",
    subTitle: "A Verification code has been sent to your Email",
    resendText: "Resend OTP",
    verifyBtnText: "Verify",
    resendBtnText: "Resend OTP",
    goBackText: "Go Back to Sign In"
}

const OTPVerificationDefault = () => {
    const shopSlug = useCurrentShopSlug();
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [countdown, setCountdown] = useState(60);
  const [isResendDisabled, setIsResendDisabled] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const userEmailDetails = useSelector((state) => state.user.userEmail);
  const inputRefs = useRef([]);
  const { themeConfig } = useThemeConfig();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [isOtpComplete, setIsOtpComplete] = useState(false);
    const [pageContent, setPageContent] = useState(null);
    const [pageLoading, setPageLoading] = useState(true);

  console.log("user email details : ", userEmailDetails);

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

  useEffect(() => {
    let timer;
    if (isResendDisabled) {
      timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev === 1) {
            clearInterval(timer);
            setIsResendDisabled(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isResendDisabled]);


  const handleVerify = async () => {
    console.log("global otp in verify function : ", otp);
    console.log("OTP:", otp.join(""));
    let globalyOtp = otp.join("");
    try {
      const response = await AuthService.verifyOTP({
        emailOrPhone: userEmailDetails.userEmail,
        role: userEmailDetails.userRole,
        otp: globalyOtp,
      });
      console.log("otp verify response : ", response);

      if (response.status === 200 || response.status === 201) {
        const updatedPin = {
          ...userEmailDetails,
          Otp: globalyOtp,
        };
        dispatch(setEmailDetails(updatedPin));
          navigate(`/reset-password`);
        Toast.fire({
          icon: "success",
          title: "OTP Verification Successful!",
        });
      } else {
        console.error("OTP Verification failed!");
        Toast.fire({
          icon: "error",
          title: error.response?.data?.message || "OTP Verification failed!",
        });
      }
    } catch (error) {
      console.error("OTP Verification failed!");
      Toast.fire({
        icon: "error",
        title: error.response?.data?.message || "OTP Verification failed!",
      });
    }

  };

  const handleResendOtp = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await AuthService.forgotPassword({
        emailOrPhone: userEmailDetails.userEmail,
        role: userEmailDetails.userRole,
      });
      setOtp(["", "", "", "", "", ""]);

      Toast.fire({
        icon: "success",
        title: "OTP sent successfully!",
      });

      console.log("OTP sent successfully:", response.data);
      setCountdown(60);
      setIsResendDisabled(true);
    } catch (error) {
      console.error("OTP send error:", error);
      setError(
        error.response?.data?.message || "Failed to send OTP. Please try again."
      );
      Toast.fire({
        icon: "error",
        title:
          error.response?.data?.message ||
          "Failed to send OTP. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData("text").trim();

    if (!/^\d{6}$/.test(pasteData)) return;

    const newOtp = pasteData.split("");
    setOtp(newOtp);

    setIsOtpComplete(true);

    inputRefs.current[5]?.focus();
  };

  const handleOtpChange = (index, value) => {
    if (value.match(/^[0-9]*$/)) {
      const newOtp = [...otp];
      newOtp[index] = value;
      setOtp(newOtp);

      setIsOtpComplete(newOtp.every((digit) => digit.length === 1));

      if (value.length === 1 && index < 5) {
        inputRefs.current[index + 1]?.focus();
      }
    }

    if (value === "") {
      setIsOtpComplete(false);
    }

    if (value === "" && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleKeyDown = (index, event) => {
    if (event.key === "Backspace") {
      event.preventDefault();
      const newOtp = [...otp];

      if (newOtp[index] !== "") {
        newOtp[index] = "";
      } else if (index > 0) {
        newOtp[index - 1] = "";
        inputRefs.current[index - 1]?.focus();
      }
      setOtp(newOtp);

      setIsOtpComplete(newOtp.every((digit) => digit.length === 1));
    }
  };

    const fetchPageContent = async () => {
        try{
            const response = await PageService.getPageContent({slug: "forgot-password"});
            if (response.components) {
                const otp = response?.components?.find(c => c.type === 'Otp');
                setPageContent(otp?.props);
            } else {
                setPageContent(defaultPageContent)
            }

        }catch(error){
            setPageContent(defaultPageContent)
        }finally {
            setPageLoading(false)
        }
    }

    useEffect(() => {
        fetchPageContent();
    },[])

  return (
      pageLoading  ? <LoadingSpinner/> :
    <>
      <Box sx={{
        p: { xs: 2 },
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "100vh",
        backgroundColor: { xs: "transparent", md: themeConfig.colors.background.neutral },
      }}>
        <Box sx={{
          width: "100%",
          maxWidth: "550px",
          padding: { xs: "24px 16px", md: "35px" },
          borderRadius: "10px",
          backgroundColor: themeConfig.colors.background.paper,
          border: { xs: `1px solid ${themeConfig.colors.border}`, md: `3px solid ${themeConfig.colors.border}` },
        }}>
          <Box sx={{
            textAlign: "center",
            marginBottom: "20px",
          }}>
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
            <Typography variant="h4" fontWeight="bold" sx={{ fontSize: { xs: "1.5rem", sm: "2.125rem" } }}>
                {pageContent.title}
            </Typography>
            <Typography
              variant="body2"
              sx={{
                margin: "10px 0",
              }}
            >
                {pageContent.subTitle}
            </Typography>
          </Box>

          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              gap: { xs: 0.8, sm: 1.5 },
              marginBottom: "20px",
            }}
          >
            {otp.map((digit, index) => (
              <TextField
                key={index}
                value={digit}
                onChange={(e) => handleOtpChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                onPaste={handlePaste}
                variant="outlined"
                size="medium"
                inputProps={{ maxLength: 1 }}
                inputRef={(ref) => (inputRefs.current[index] = ref)}
                sx={{
                  width: { xs: "42px", sm: "60px", md: "80px" },
                  "& .MuiInputBase-input": {
                    textAlign: "center",
                    p: { xs: "10px 0", sm: "14px 14px" },
                  },
                }}
              />

            ))}
          </Box>

          <Box sx={{ textAlign: "center", marginBottom: "10px" }}>
            {isResendDisabled ? (
              <Typography variant="body2" color="textSecondary">
                  {pageContent?.resendText} {countdown}s
              </Typography>
            ) : (
              <Typography variant="body2" color="textSecondary">
                You can now resend the OTP
              </Typography>
            )}
          </Box>

          <Button
            fullWidth
            variant="contained"
            disabled={!isOtpComplete}
            onClick={handleVerify}
            sx={{
              backgroundColor: themeConfig.colors.primary.main,
              color: themeConfig.colors.background.paper,
              fontWeight: "bold",
              textTransform: "none",
              fontSize: "16px",
              borderRadius: "15px",
              "&:hover": {
                backgroundColor: themeConfig.colors.primary.dark,
              },
              marginBottom: "10px",
            }}
          >
              {pageContent?.verifyBtnText}
          </Button>

          <Button
            fullWidth
            variant="outlined"
            onClick={handleResendOtp}
            disabled={isResendDisabled}
            sx={{
              backgroundColor: isResendDisabled
                ? themeConfig.colors.text.disabled
                : null,
              color: "primary",
              fontWeight: "bold",
              textTransform: "none",
              fontSize: "16px",
              borderRadius: "15px",
              "&:hover": {
                backgroundColor: isResendDisabled
                  ? themeConfig.colors.text.disabled
                  : themeConfig.colors.primary.dark,
              },
            }}
          >
              {pageContent?.resendBtnText}
          </Button>

          <Box
            sx={{ display: "flex", justifyContent: "center", marginTop: "10px" }}
            gap={1}
          >
            <Link href={`/login`} variant="body2" color="primary">
                {pageContent?.goBackText}
            </Link>
          </Box>
        </Box>
      </Box>
      <FooterVendor />
    </>
  );
};

export default OTPVerificationDefault;
