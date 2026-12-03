"use client";

import React, { useState, useEffect, useCallback } from "react";
import PropTypes from "prop-types";
import {
  Dialog,
  Box,
  Typography,
  IconButton,
  Button,
  TextField,
  Fade,
  CircularProgress,
  useTheme,
  useMediaQuery,
  Alert,
  Paper,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import { useSelector } from "react-redux";
import { getCurrentVendorId } from "@/utils/shopUtils.js";
import PromotionService, { formatMediaUri } from "@/service/promotion/promotionService.js";
import { DEFAULT_PROMOTION_IMAGE, handleImageError } from "@/utils/mediaUtils.js";

export const PromotionModal = ({
  open,
  onClose,
  config,
  promotionSettings,
  selectedColorPalette,
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const primaryColor =
    selectedColorPalette?.primary ||
    theme.palette?.primary?.main ||
    "#1976D2";

  const reduxVendorId = useSelector((state) => state.shop?.vendorId);
  const reduxPromotionSettings = useSelector((state) => state.shop?.promotionSettings);
  const targetVendorId = reduxVendorId || getCurrentVendorId();
  const activePromotionSettings = promotionSettings || reduxPromotionSettings;
  const promotionType = activePromotionSettings?.type || config?.type;

  const content = config?.content || {};
  const layout = config?.layout || "image_left";
  const contactMethod = content.contactMethod || "phone";

  const [name, setName] = useState("");
  const [contact, setContact] = useState("94");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);
  const [coupon, setCoupon] = useState("");

  // Reset form when modal opens
  useEffect(() => {
    if (open) {
      setName("");
      setContact(content.defaultCountry === "lk" || !content.defaultCountry ? "94" : "");
      setError("");
      setLoading(false);
      setSubmitted(false);
      setCopied(false);
      setCoupon("");
    }
  }, [open, content]);

  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === "Escape") {
        onClose?.();
      }
    },
    [onClose]
  );

  useEffect(() => {
    if (open) {
      window.addEventListener("keydown", handleKeyDown);
      return () => window.removeEventListener("keydown", handleKeyDown);
    }
  }, [open, handleKeyDown]);

  const validateForm = () => {
    if (!name.trim()) {
      setError("Please enter your name");
      return false;
    }

    if (contactMethod === "email") {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!contact.trim() || !emailRegex.test(contact.trim())) {
        setError("Please enter a valid email address");
        return false;
      }
    } else {
      const cleanPhone = (contact || "").replace(/[^0-9]/g, "");
      if (!cleanPhone || cleanPhone.length < 9) {
        setError("Please enter a valid phone number");
        return false;
      }
    }

    setError("");
    return true;
  };

  const handleSubmit = async (e) => {
    e?.preventDefault?.();
    if (!validateForm()) return;

    setLoading(true);
    setError("");

    try {
      const phone = contactMethod === "email" ? "" : (contact || "").trim();
      const email = contactMethod === "email" ? (contact || "").trim() : "";

      let claimCode = "";

      if (promotionType === "DIRECT_OFFER") {
        const res = await PromotionService.claimDirectOffer({
          vendorId: targetVendorId,
          name: name.trim(),
          phone,
          email,
        });

        const data = res?.data || res;
        claimCode =
          data?.code ||
          data?.claim_code ||
          data?.claimCode ||
          data?.couponCode ||
          data?.coupon_code ||
          data?.promo_code ||
          data?.promoCode ||
          data?.offer?.code ||
          data?.offer?.claim_code ||
          res?.code ||
          res?.couponCode;
      } else {
        const leadData = {
          name: name.trim(),
          contact: contact.trim(),
          contactMethod,
          countryCode: content.defaultCountry || "lk",
          submittedAt: new Date().toISOString(),
        };

        if (typeof PromotionService?.submitPromotionLead === "function") {
          const res = await PromotionService.submitPromotionLead(leadData);
          if (res?.couponCode) {
            claimCode = res.couponCode;
          }
        }
      }

      if (claimCode) {
        setCoupon(claimCode);
        setSubmitted(true);
      } else {
        setError("No promotion code was returned from the server.");
      }
    } catch (err) {
      console.error("Direct offer / lead submission error:", err);
      let serverMessage =
        err?.message ||
        err?.details?.message ||
        err?.response?.data?.message ||
        "Failed to claim offer. Please try again.";

      if (Array.isArray(serverMessage)) {
        serverMessage = serverMessage.join(", ");
      } else if (typeof serverMessage === "object") {
        serverMessage = JSON.stringify(serverMessage);
      }

      setError(serverMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyCode = () => {
    if (coupon && navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(coupon);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    }
  };

  const rawBanner = config?.bannerImage?.preview || config?.bannerImage?.url || null;
  const bannerSrc = formatMediaUri ? formatMediaUri(rawBanner) : rawBanner;
  const showBanner = Boolean(bannerSrc) && layout !== "form_only";
  const isImageRight = layout === "image_right";

  return (
    <Dialog
      open={Boolean(open)}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 3,
          overflow: "hidden",
          boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.4)",
          position: "relative",
          margin: { xs: 1.5, sm: 2 },
          maxWidth:
            layout === "form_only" || !showBanner
              ? { xs: "340px", sm: "440px" }
              : isMobile
                ? { xs: "360px", sm: "460px" }
                : { xs: "95%", sm: "750px", md: "850px" },
          backgroundColor: "#FFFFFF",
        },
      }}
      BackdropProps={{
        sx: {
          backdropFilter: "blur(4px)",
          backgroundColor: "rgba(0, 0, 0, 0.72)",
        },
      }}
      TransitionComponent={Fade}
      transitionDuration={300}
    >
      {/* Close Button in corner */}
      <IconButton
        onClick={onClose}
        size="small"
        aria-label="Close promotion modal"
        sx={{
          position: "absolute",
          top: 14,
          right: 14,
          color: "#555",
          backgroundColor: "#f5f5f5",
          border: "1px solid #e0e0e0",
          transition: "all 0.2s ease",
          zIndex: 30,
          "&:hover": {
            backgroundColor: "#eeeeee",
            color: "#000",
            transform: "rotate(90deg)",
          },
        }}
      >
        <CloseIcon fontSize="small" />
      </IconButton>

      <Box
        sx={{
          display: "flex",
          flexDirection: isMobile
            ? "column"
            : isImageRight
              ? "row-reverse"
              : "row",
          minHeight: isMobile ? "auto" : showBanner ? 460 : "auto",
          backgroundColor: "#FFFFFF",
        }}
      >
        {/* Banner Column */}
        {showBanner && (
          <Box
            sx={{
              width: isMobile ? "100%" : "50%",
              minHeight: isMobile ? 220 : 440,
              height: isMobile ? { xs: 240, sm: 280 } : "auto",
              alignSelf: "stretch",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              overflow: "hidden",
              position: "relative",
              backgroundColor: "transparent",
              p: 0,
            }}
          >
            <Box
              component="img"
              src={bannerSrc || DEFAULT_PROMOTION_IMAGE}
              alt={content.offerTitle || "Promotion Banner"}
              onError={handleImageError(DEFAULT_PROMOTION_IMAGE)}
              sx={{
                width: "100%",
                height: "100%",
                maxWidth: "100%",
                maxHeight: "100%",
                objectFit: "cover",
                objectPosition: "center",
                display: "block",
              }}
            />
          </Box>
        )}

        {/* Content & Form Column */}
        <Box
          sx={{
            width: isMobile ? "100%" : !showBanner ? "100%" : "50%",
            p: { xs: 2.5, sm: 3, md: 4 },
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            position: "relative",
            backgroundColor: "#FFFFFF",
            overflowY: "auto",
          }}
        >
          {submitted ? (
            /* Celebration / Coupon Reveal State */
            <Box
              sx={{
                textAlign: "center",
                py: 3,
                px: 1,
              }}
            >
              <CheckCircleOutlineIcon
                sx={{ fontSize: 64, color: primaryColor, mb: 1.5 }}
              />
              <Typography
                variant="h5"
                fontWeight={800}
                color="#212121"
                sx={{ mb: 1 }}
              >
                Congratulations, {name || "Shopper"}!
              </Typography>
              <Typography
                variant="body2"
                color="#666"
                sx={{ mb: 3, px: 2 }}
              >
                Your exclusive promotion voucher is ready. Use this discount code
                at checkout:
              </Typography>

              <Paper
                elevation={0}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  p: 2,
                  border: `2px dashed ${primaryColor}`,
                  backgroundColor: `${primaryColor}0D`,
                  borderRadius: 2,
                  mb: 3,
                }}
              >
                <Typography
                  variant="h5"
                  fontWeight={800}
                  letterSpacing={3}
                  color={primaryColor}
                >
                  {coupon}
                </Typography>
                <Button
                  variant="outlined"
                  size="small"
                  onClick={handleCopyCode}
                  startIcon={<ContentCopyIcon />}
                  sx={{
                    borderColor: primaryColor,
                    color: primaryColor,
                    textTransform: "none",
                    fontWeight: 600,
                    "&:hover": {
                      backgroundColor: `${primaryColor}1A`,
                      borderColor: primaryColor,
                    },
                  }}
                >
                  {copied ? "Copied!" : "Copy"}
                </Button>
              </Paper>

              <Button
                variant="contained"
                fullWidth
                onClick={onClose}
                sx={{
                  backgroundColor: primaryColor,
                  color: "#FFFFFF",
                  py: 1.2,
                  borderRadius: 1.5,
                  fontWeight: 700,
                  textTransform: "none",
                  "&:hover": {
                    backgroundColor: primaryColor,
                    opacity: 0.9,
                  },
                }}
              >
                Start Shopping
              </Button>
            </Box>
          ) : (
            /* Lead Capture Form */
            <Box component="form" onSubmit={handleSubmit} sx={{ mt: 1 }}>
              {/* Offer Title */}
              <Typography
                variant="h4"
                component="h2"
                sx={{
                  fontWeight: 800,
                  color: primaryColor,
                  fontSize: { xs: "1.5rem", md: "1.9rem" },
                  lineHeight: 1.25,
                  mb: 1.5,
                  pr: 3,
                  fontFamily: "'Segoe UI', Roboto, sans-serif",
                  letterSpacing: "-0.5px",
                  textAlign: "left",
                }}
              >
                {content.offerTitle || "Ladies Week is Here!"}
              </Typography>

              {/* Offer Description */}
              <Typography
                variant="body1"
                sx={{
                  color: "#5A5A5A",
                  fontSize: { xs: "0.9rem", md: "0.95rem" },
                  lineHeight: 1.55,
                  mb: 3,
                  textAlign: "left",
                }}
              >
                {content.offerDescription ||
                  "Spin the wheel & unlock your exclusive discount — up to 40% OFF! on Ladies Products."}
              </Typography>

              {error && (
                <Alert severity="error" sx={{ mb: 2, borderRadius: 1.5, fontSize: "0.85rem" }}>
                  {error}
                </Alert>
              )}

              {/* Name Input */}
              <Box sx={{ mb: 2 }}>
                <TextField
                  fullWidth
                  size="small"
                  placeholder={content.namePlaceholder || "Enter your name"}
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (error) setError("");
                  }}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: 1.5,
                      backgroundColor: "#FAFAFA",
                      "&:hover fieldset": {
                        borderColor: primaryColor,
                      },
                      "&.Mui-focused fieldset": {
                        borderColor: primaryColor,
                      },
                    },
                  }}
                />
              </Box>

              {/* Contact Method Input */}
              <Box sx={{ mb: 2.5 }}>
                {contactMethod === "email" ? (
                  <TextField
                    fullWidth
                    size="small"
                    type="email"
                    placeholder="Enter your email address"
                    value={contact}
                    onChange={(e) => {
                      setContact(e.target.value);
                      if (error) setError("");
                    }}
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        borderRadius: 1.5,
                        backgroundColor: "#FAFAFA",
                        "&:hover fieldset": {
                          borderColor: primaryColor,
                        },
                        "&.Mui-focused fieldset": {
                          borderColor: primaryColor,
                        },
                      },
                    }}
                  />
                ) : (
                  <Box
                    sx={{
                      width: "100%",
                      "& .react-tel-input": {
                        fontFamily: "inherit",
                      },
                      "& .react-tel-input .form-control": {
                        width: "100% !important",
                        height: "40px !important",
                        borderRadius: "6px !important",
                        fontSize: "0.92rem !important",
                        backgroundColor: "#FAFAFA !important",
                        borderColor: error ? "#d32f2f !important" : "#ccc !important",
                        "&:hover": {
                          borderColor: `${primaryColor} !important`,
                        },
                        "&:focus": {
                          borderColor: `${primaryColor} !important`,
                          boxShadow: `0 0 0 1px ${primaryColor} !important`,
                        },
                      },
                      "& .react-tel-input .flag-dropdown": {
                        borderRadius: "6px 0 0 6px !important",
                        borderColor: error ? "#d32f2f !important" : "#ccc !important",
                        backgroundColor: "#FAFAFA !important",
                      },
                      "& .react-tel-input .selected-flag:hover, & .react-tel-input .selected-flag:focus": {
                        backgroundColor: "#F0F0F0 !important",
                      },
                    }}
                  >
                    <PhoneInput
                      country={content.defaultCountry || "lk"}
                      value={contact}
                      onChange={(phone) => {
                        setContact(phone);
                        if (error) setError("");
                      }}
                      inputProps={{
                        name: "phone",
                        id: "customer-phone-input",
                        required: true,
                        placeholder: "Enter Phone Number",
                      }}
                      inputStyle={{
                        width: "100%",
                        height: "40px",
                        paddingLeft: "58px",
                        borderRadius: "6px",
                        fontSize: "0.92rem",
                        backgroundColor: "#FAFAFA",
                      }}
                      buttonStyle={{
                        height: "40px",
                        width: "50px",
                        borderRadius: "6px 0 0 6px",
                        backgroundColor: "#FAFAFA",
                      }}
                    />
                  </Box>
                )}
              </Box>

              {/* Submit CTA Button */}
              <Button
                type="submit"
                fullWidth
                variant="contained"
                disabled={loading}
                sx={{
                  backgroundColor: primaryColor,
                  color: "#FFFFFF",
                  py: 1.4,
                  borderRadius: 1.5,
                  fontSize: "1.05rem",
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: "0.5px",
                  boxShadow: `0 6px 20px ${primaryColor}4D`,
                  transition: "all 0.25s ease",
                  "&:hover": {
                    backgroundColor: primaryColor,
                    opacity: 0.92,
                    transform: "translateY(-2px)",
                    boxShadow: `0 8px 24px ${primaryColor}66`,
                  },
                  "&:active": {
                    transform: "translateY(0)",
                  },
                }}
              >
                {loading ? (
                  <CircularProgress size={24} sx={{ color: "#FFFFFF" }} />
                ) : (
                  content.ctaButtonText || (promotionType === "DIRECT_OFFER" ? "Claim Offer" : "Spin Now")
                )}
              </Button>

              {/* Disclaimer / Footer */}
              {content.disclaimerText && (
                <Typography
                  variant="caption"
                  sx={{
                    display: "block",
                    textAlign: "center",
                    color: "#8E8E93",
                    fontSize: "0.78rem",
                    mt: 2.2,
                    lineHeight: 1.4,
                  }}
                >
                  {content.disclaimerText}
                </Typography>
              )}
            </Box>
          )}
        </Box>
      </Box>
    </Dialog>
  );
};

PromotionModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  config: PropTypes.object,
  promotionSettings: PropTypes.object,
  selectedColorPalette: PropTypes.object,
};

export default PromotionModal;
