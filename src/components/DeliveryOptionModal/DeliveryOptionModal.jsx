import React, { useState, useEffect } from "react";
import PropTypes from "prop-types";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  Typography,
  Grid,
  Paper,
  Button,
  IconButton,
  Chip,
} from "@mui/material";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import StorefrontOutlinedIcon from "@mui/icons-material/StorefrontOutlined";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import RadioButtonUncheckedIcon from "@mui/icons-material/RadioButtonUnchecked";
import CloseIcon from "@mui/icons-material/Close";
import { useThemeConfig } from "../../context/themeHooks.js";
import { useCurrentShopThemeId } from "../../utils/shopUtils.js";
import getTemplateName from "../../utils/getTemplateName.js";

export default function DeliveryOptionModal({
  open,
  onClose,
  canClose = false,
  selectedOption = null,
  onSelectOption,
  isDeliveryAvailable = true,
  isPickupAvailable = true,
}) {
  const { themeConfig } = useThemeConfig();
  const primaryColor = themeConfig?.colors?.primary?.main || "#2563EB";

  const templateId = useCurrentShopThemeId();
  const templateName = getTemplateName(templateId || themeConfig?.id);
  const isBlack =
    templateName === "black" ||
    themeConfig?.name?.toLowerCase() === "dark" ||
    themeConfig?.name?.toLowerCase() === "black" ||
    themeConfig?.mode === "dark" ||
    themeConfig?.id === 2;

  const onlyDelivery = isDeliveryAvailable && !isPickupAvailable;
  const onlyPickup = !isDeliveryAvailable && isPickupAvailable;
  const isSingleOption = onlyDelivery || onlyPickup;

  const [currentChoice, setCurrentChoice] = useState(() => {
    if (onlyDelivery) return "delivery";
    if (onlyPickup) return "pick up";
    return selectedOption;
  });

  useEffect(() => {
    if (onlyDelivery) {
      setCurrentChoice("delivery");
    } else if (onlyPickup) {
      setCurrentChoice("pick up");
    } else {
      setCurrentChoice(selectedOption);
    }
  }, [selectedOption, open, onlyDelivery, onlyPickup]);

  const handleCardClick = (option, isAvailable) => {
    if (!isAvailable) return;
    setCurrentChoice(option);
  };

  const handleConfirm = () => {
    if (currentChoice) {
      onSelectOption(currentChoice);
    }
  };

  const getSubtitle = () => {
    if (onlyDelivery) {
      return "Only Home Delivery is available for this order.";
    }
    if (onlyPickup) {
      return "Only Store Pick Up is available for this order.";
    }
    if (!isDeliveryAvailable && !isPickupAvailable) {
      return "No delivery options are currently available for this order.";
    }
    return "Please choose how you would like to receive your order to continue.";
  };

  const showDeliveryCard = isDeliveryAvailable || (!isDeliveryAvailable && !isPickupAvailable);
  const showPickupCard = isPickupAvailable || (!isDeliveryAvailable && !isPickupAvailable);
  const colSpan = isSingleOption ? 12 : 6;

  return (
    <Dialog
      open={open}
      onClose={canClose ? onClose : undefined}
      disableEscapeKeyDown={!canClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: "18px",
          p: { xs: 2, sm: 3 },
          boxShadow: isBlack
            ? "0 24px 70px rgba(0, 0, 0, 0.8), 0 0 0 1px rgba(255, 255, 255, 0.12)"
            : "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)",
          backgroundColor: isBlack ? "#121212" : "#FFFFFF",
          color: isBlack ? "#F5EFE2" : "text.primary",
          border: isBlack ? "1px solid rgba(255, 255, 255, 0.12)" : "none",
        },
      }}
    >
      <DialogTitle sx={{ p: 0, mb: 2.5 }}>
        <Box display="flex" alignItems="flex-start" justifyContent="space-between">
          <Box>
            <Typography variant="h6" fontWeight={700} sx={{ color: isBlack ? "#F5EFE2" : "text.primary" }}>
              {isSingleOption ? "Delivery Method" : "Select Delivery Method"}
            </Typography>
            <Typography variant="body2" sx={{ color: isBlack ? "rgba(255, 255, 255, 0.65)" : "text.secondary", mt: 0.5 }}>
              {getSubtitle()}
            </Typography>
          </Box>
          {canClose && (
            <IconButton
              size="small"
              onClick={onClose}
              sx={{
                color: isBlack ? "rgba(255, 255, 255, 0.65)" : "text.secondary",
                mt: -0.5,
                mr: -0.5,
                "&:hover": { color: isBlack ? "#FFFFFF" : "text.primary" },
              }}
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          )}
        </Box>
      </DialogTitle>

      <DialogContent sx={{ p: 0, overflow: "visible" }}>
        <Grid container spacing={2}>
          {/* Home Delivery Option */}
          {showDeliveryCard && (
            <Grid item xs={12} sm={colSpan}>
            <Paper
              elevation={0}
              onClick={() => handleCardClick("delivery", isDeliveryAvailable)}
              sx={{
                p: 2.5,
                borderRadius: "14px",
                border: "2px solid",
                borderColor:
                  currentChoice === "delivery"
                    ? primaryColor
                    : isBlack
                    ? "rgba(255, 255, 255, 0.14)"
                    : "rgba(0, 0, 0, 0.1)",
                backgroundColor:
                  currentChoice === "delivery"
                    ? isBlack
                      ? `${primaryColor}1F`
                      : `${primaryColor}0C`
                    : isDeliveryAvailable
                    ? isBlack
                      ? "#1A1A1A"
                      : "#FFFFFF"
                    : isBlack
                    ? "rgba(255, 255, 255, 0.03)"
                    : "#F3F4F6",
                cursor: isDeliveryAvailable ? "pointer" : "not-allowed",
                opacity: isDeliveryAvailable ? 1 : 0.6,
                transition: "all 0.2s ease-in-out",
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-start",
                height: "100%",
                position: "relative",
                "&:hover": isDeliveryAvailable
                  ? {
                      borderColor: primaryColor,
                      transform: "translateY(-2px)",
                      boxShadow: isBlack
                        ? `0 10px 25px -3px ${primaryColor}26, 0 4px 6px -4px ${primaryColor}1A`
                        : "0 10px 15px -3px rgba(0, 0, 0, 0.08)",
                      backgroundColor:
                        isBlack && currentChoice !== "delivery"
                          ? "#222222"
                          : undefined,
                    }
                  : {},
              }}
            >
              <Box
                display="flex"
                alignItems="center"
                justifyContent="space-between"
                width="100%"
                mb={1.5}
              >
                <Box
                  sx={{
                    width: 44,
                    height: 44,
                    borderRadius: "12px",
                    backgroundColor:
                      currentChoice === "delivery"
                        ? `${primaryColor}26`
                        : isBlack
                        ? "rgba(255, 255, 255, 0.08)"
                        : "rgba(0, 0, 0, 0.04)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color:
                      currentChoice === "delivery"
                        ? primaryColor
                        : isBlack
                        ? "#E6E0D4"
                        : "text.primary",
                  }}
                >
                  <LocalShippingOutlinedIcon />
                </Box>

                {currentChoice === "delivery" ? (
                  <CheckCircleRoundedIcon sx={{ color: primaryColor, fontSize: 24 }} />
                ) : (
                  <RadioButtonUncheckedIcon
                    sx={{
                      color: isBlack ? "rgba(255, 255, 255, 0.38)" : "text.disabled",
                      fontSize: 24,
                    }}
                  />
                )}
              </Box>

              <Typography
                variant="subtitle1"
                fontWeight={700}
                gutterBottom
                sx={{
                  color:
                    currentChoice === "delivery"
                      ? isBlack
                        ? primaryColor
                        : "text.primary"
                      : isBlack
                      ? "#F5EFE2"
                      : "text.primary",
                }}
              >
                Home Delivery
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  flexGrow: 1,
                  mb: 1.5,
                  color: isBlack
                    ? currentChoice === "delivery"
                      ? "rgba(255, 255, 255, 0.88)"
                      : "rgba(255, 255, 255, 0.65)"
                    : "text.secondary",
                }}
              >
                Order will be shipped and delivered directly to your doorstep.
              </Typography>

              {!isDeliveryAvailable ? (
                <Chip
                  label="Not Available"
                  size="small"
                  color="default"
                  sx={{
                    fontSize: "0.75rem",
                    height: 22,
                    backgroundColor: isBlack ? "rgba(255, 255, 255, 0.05)" : undefined,
                    color: isBlack ? "rgba(255, 255, 255, 0.45)" : undefined,
                    border: isBlack ? "1px solid rgba(255, 255, 255, 0.1)" : undefined,
                  }}
                />
              ) : (
                <Chip
                  label="Shipping"
                  size="small"
                  sx={{
                    fontSize: "0.75rem",
                    height: 22,
                    backgroundColor:
                      currentChoice === "delivery"
                        ? `${primaryColor}22`
                        : isBlack
                        ? "rgba(255, 255, 255, 0.08)"
                        : "rgba(0, 0, 0, 0.05)",
                    color:
                      currentChoice === "delivery"
                        ? primaryColor
                        : isBlack
                        ? "rgba(255, 255, 255, 0.75)"
                        : "text.secondary",
                    border: isBlack
                      ? `1px solid ${
                          currentChoice === "delivery"
                            ? `${primaryColor}55`
                            : "rgba(255, 255, 255, 0.12)"
                        }`
                      : "none",
                    fontWeight: 600,
                  }}
                />
              )}
            </Paper>
          </Grid>
          )}

          {/* Store Pick Up Option */}
          {showPickupCard && (
            <Grid item xs={12} sm={colSpan}>
            <Paper
              elevation={0}
              onClick={() => handleCardClick("pick up", isPickupAvailable)}
              sx={{
                p: 2.5,
                borderRadius: "14px",
                border: "2px solid",
                borderColor:
                  currentChoice === "pick up"
                    ? primaryColor
                    : isBlack
                    ? "rgba(255, 255, 255, 0.14)"
                    : "rgba(0, 0, 0, 0.1)",
                backgroundColor:
                  currentChoice === "pick up"
                    ? isBlack
                      ? `${primaryColor}1F`
                      : `${primaryColor}0C`
                    : isPickupAvailable
                    ? isBlack
                      ? "#1A1A1A"
                      : "#FFFFFF"
                    : isBlack
                    ? "rgba(255, 255, 255, 0.03)"
                    : "#F3F4F6",
                cursor: isPickupAvailable ? "pointer" : "not-allowed",
                opacity: isPickupAvailable ? 1 : 0.6,
                transition: "all 0.2s ease-in-out",
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-start",
                height: "100%",
                position: "relative",
                "&:hover": isPickupAvailable
                  ? {
                      borderColor: primaryColor,
                      transform: "translateY(-2px)",
                      boxShadow: isBlack
                        ? `0 10px 25px -3px ${primaryColor}26, 0 4px 6px -4px ${primaryColor}1A`
                        : "0 10px 15px -3px rgba(0, 0, 0, 0.08)",
                      backgroundColor:
                        isBlack && currentChoice !== "pick up"
                          ? "#222222"
                          : undefined,
                    }
                  : {},
              }}
            >
              <Box
                display="flex"
                alignItems="center"
                justifyContent="space-between"
                width="100%"
                mb={1.5}
              >
                <Box
                  sx={{
                    width: 44,
                    height: 44,
                    borderRadius: "12px",
                    backgroundColor:
                      currentChoice === "pick up"
                        ? `${primaryColor}26`
                        : isBlack
                        ? "rgba(255, 255, 255, 0.08)"
                        : "rgba(0, 0, 0, 0.04)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color:
                      currentChoice === "pick up"
                        ? primaryColor
                        : isBlack
                        ? "#E6E0D4"
                        : "text.primary",
                  }}
                >
                  <StorefrontOutlinedIcon />
                </Box>

                {currentChoice === "pick up" ? (
                  <CheckCircleRoundedIcon sx={{ color: primaryColor, fontSize: 24 }} />
                ) : (
                  <RadioButtonUncheckedIcon
                    sx={{
                      color: isBlack ? "rgba(255, 255, 255, 0.38)" : "text.disabled",
                      fontSize: 24,
                    }}
                  />
                )}
              </Box>

              <Typography
                variant="subtitle1"
                fontWeight={700}
                gutterBottom
                sx={{
                  color:
                    currentChoice === "pick up"
                      ? isBlack
                        ? primaryColor
                        : "text.primary"
                      : isBlack
                      ? "#F5EFE2"
                      : "text.primary",
                }}
              >
                Store Pick Up
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  flexGrow: 1,
                  mb: 1.5,
                  color: isBlack
                    ? currentChoice === "pick up"
                      ? "rgba(255, 255, 255, 0.88)"
                      : "rgba(255, 255, 255, 0.65)"
                    : "text.secondary",
                }}
              >
                Collect your order in person directly from the store/vendor.
              </Typography>

              {!isPickupAvailable ? (
                <Chip
                  label="Not Available"
                  size="small"
                  color="default"
                  sx={{
                    fontSize: "0.75rem",
                    height: 22,
                    backgroundColor: isBlack ? "rgba(255, 255, 255, 0.05)" : undefined,
                    color: isBlack ? "rgba(255, 255, 255, 0.45)" : undefined,
                    border: isBlack ? "1px solid rgba(255, 255, 255, 0.1)" : undefined,
                  }}
                />
              ) : (
                <Chip
                  label="Free Collection"
                  size="small"
                  sx={{
                    fontSize: "0.75rem",
                    height: 22,
                    backgroundColor:
                      currentChoice === "pick up"
                        ? `${primaryColor}22`
                        : isBlack
                        ? "rgba(255, 255, 255, 0.08)"
                        : "rgba(0, 0, 0, 0.05)",
                    color:
                      currentChoice === "pick up"
                        ? primaryColor
                        : isBlack
                        ? "rgba(255, 255, 255, 0.75)"
                        : "text.secondary",
                    border: isBlack
                      ? `1px solid ${
                          currentChoice === "pick up"
                            ? `${primaryColor}55`
                            : "rgba(255, 255, 255, 0.12)"
                        }`
                      : "none",
                    fontWeight: 600,
                  }}
                />
              )}
            </Paper>
          </Grid>
          )}
        </Grid>
      </DialogContent>

      <DialogActions sx={{ p: 0, mt: 3 }}>
        <Button
          fullWidth
          variant="contained"
          size="large"
          disabled={!currentChoice}
          onClick={handleConfirm}
          sx={{
            py: 1.4,
            borderRadius: "12px",
            textTransform: "none",
            fontSize: "1rem",
            fontWeight: 700,
            backgroundColor: primaryColor,
            color: isBlack ? "#080808" : "#FFFFFF",
            "&:hover": {
              backgroundColor: primaryColor,
              filter: "brightness(1.08)",
            },
            "&.Mui-disabled": isBlack
              ? {
                  backgroundColor: "rgba(255, 255, 255, 0.12)",
                  color: "rgba(255, 255, 255, 0.35)",
                }
              : {},
          }}
        >
          {currentChoice
            ? `Continue with ${currentChoice === "delivery" ? "Delivery" : "Store Pick Up"}`
            : "Select an Option to Continue"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

DeliveryOptionModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func,
  canClose: PropTypes.bool,
  selectedOption: PropTypes.string,
  onSelectOption: PropTypes.func.isRequired,
  isDeliveryAvailable: PropTypes.bool,
  isPickupAvailable: PropTypes.bool,
};
