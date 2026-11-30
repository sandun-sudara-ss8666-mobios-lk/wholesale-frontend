import useFormatPrice from "@/hooks/useShopCurrency.js";
import {
  Box,
  Typography,
  Modal,
  Button,
  TextField,
  IconButton,
  Grid,
  Stack,
} from "@mui/material";
import { useEffect, useState } from "react";
import { useLocation } from "@/lib/router";
import Swal from "sweetalert2";
import ShareIcon from "../../assets/icons/share.png";
import DelivaryIcon from "../../assets/icons/delivery.png";
import { useTheme } from "@mui/material";
import { format, addDays } from "date-fns";
import FacebookIcon from "@mui/icons-material/Facebook";
import TwitterIcon from "@mui/icons-material/Twitter";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import { useThemeConfig } from "../../context/themeHooks.js";

function DelivaryCard({
  freeShiping,
  shippingCost,
  shippingDays,
  is_shipping_available,
  is_pickup_available,
}) {
  const formatPrice = useFormatPrice();
  const [openModal, setOpenModal] = useState(false);
  const location = useLocation();
  const theme = useTheme();
  const { themeConfig } = useThemeConfig();

  const currentUrl = window.location.origin + location.pathname;

  // Get only the available delivery options
  const getDeliveryOptions = () => {
    const options = [];

    // Only add shipping if it's NOT available (based on the original logic)
    if (is_shipping_available) {
      options.push({
        type: "Shipping Available",
        cost: shippingCost,
      });
    }

    // Only add pickup if it's NOT available (based on the original logic)
    if (is_pickup_available) {
      options.push({
        type: "Pickup Available",
        cost: 0,
      });
    }

    // Add free shipping if enabled
    if (freeShiping) {
      options.push({
        type: "Free Delivery",
        cost: 0,
      });
    }

    return options;
  };

  const handleOpenModal = () => {
    setOpenModal(true);
  };

  const handleCloseModal = () => {
    setOpenModal(false);
  };

  const showCopySuccess = () => {
    Swal.fire({
      title: "Link Copied!",
      text: "Product link has been copied to clipboard",
      icon: "success",
      showConfirmButton: false,
      timer: 1500,
      customClass: {
        popup: "my-custom-popup-class",
        title: "my-custom-title-class",
      },
      toast: true,
      position: "top-end",
      timerProgressBar: true,
      background: theme.palette.primary.light,
      color: "#fff",
    });
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(currentUrl);
      handleCloseModal();
      showCopySuccess();
    } catch (err) {
      const textArea = document.createElement("textarea");
      textArea.value = currentUrl;
      document.body.appendChild(textArea);
      textArea.select();
      try {
        document.execCommand("copy");
        handleCloseModal();
        showCopySuccess();
      } catch (err) {
        console.error("Failed to copy URL:", err);
        Swal.fire({
          title: "Error!",
          text: "Failed to copy link",
          icon: "error",
          toast: true,
          position: "top-end",
          showConfirmButton: false,
          timer: 3000,
        });
      }
      document.body.removeChild(textArea);
    }
  };

  const handleSocialShare = (platform) => {
    const text = "Check out this amazing product!";
    const hashtags = "shopping,deals";

    const shareUrls = {
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
        currentUrl
      )}`,
      twitter: `https://twitter.com/intent/tweet?url=${encodeURIComponent(
        currentUrl
      )}&text=${encodeURIComponent(text)}&hashtags=${hashtags}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
        currentUrl
      )}`,
      whatsapp: `https://api.whatsapp.com/send?text=${encodeURIComponent(
        text + " " + currentUrl
      )}`,
    };

    window.open(shareUrls[platform], "_blank", "width=600,height=400");
  };

  const socialButtons = [
    { icon: <FacebookIcon />, name: "facebook", color: "#1877F2" },
    { icon: <TwitterIcon />, name: "twitter", color: "#1DA1F2" },
    { icon: <WhatsAppIcon />, name: "whatsapp", color: "#25D366" },
  ];

  const currentDate = new Date();
  const isValidShippingDays =
    typeof shippingDays === "number" && shippingDays > 0;
  let startDate = format(currentDate, "MMM d");
  let endDate = isValidShippingDays
    ? format(addDays(currentDate, shippingDays), "MMM d")
    : null;

  const deliveryOptions = getDeliveryOptions();

  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "space-between",
        flexDirection: "column",
        gap: 2,
        background: themeConfig.colors.background.neutral,
        borderRadius: "15px",
        p: 2,
      }}
    >
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: 2,
          padding: "5px 5px",
          borderRadius: "12px",
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 2,
          }}
        >
          <img src={DelivaryIcon.src} alt="Delivery" width="28px" height="28px" />
          <Typography variant="body1" fontWeight="bold" color="text.primary">
            Available Delivery Options
          </Typography>
        </Box>

        {/* <Stack >
          {deliveryOptions.map((option, index) => (
            console.log("deliveryOption",option),
            
            <Box
              key={index}
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                pt: 1,
                borderBottom: index !== deliveryOptions.length - 1 ? `1px solid ${themeConfig.colors.border}` : "none"
              }}
            >
              if (option.type ==="Shipping Available" && option.cost === 0) {
                
              }
              <Typography variant="body1">
                {option.type}
              </Typography>
              <Typography variant="body1" fontWeight="bold" color="text.primary">
                {option.cost === 0 ? "Free" : formatPrice(option.cost)}
              </Typography>
            </Box>
          ))}
        </Stack> */}
        <Stack>
          {[
            ...new Map(
              deliveryOptions.map((option) => {
                let label;
                

                if (
                  (option.type === "Shipping Available" && option.cost === 0) ||
                  option.type === "Free Delivery"
                ) {
                  label = "Free Delivery";
                  
                } else if (option.type === "Pickup") {
                  label = "Pickup Available";
                } else {
                  label = option.type;
                }

                return [label, { label, cost: option.cost }];
              })
            ).values(),
          ].map((item, index, array) => (
            <Box
              key={index}
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                pt: 1,
                borderBottom:
                  index !== array.length - 1 ? `1px solid ${themeConfig.colors.border}` : "none",
              }}
            >
              <Typography variant="body1">{item.label}</Typography>
              <Typography
                variant="body1"
                fontWeight="bold"
                color="text.primary"
              >
                {item.cost === 0 ? "Free" : formatPrice(item.cost)}
              </Typography>
            </Box>
          ))}
        </Stack>

        {endDate ? (
          <Typography variant="body2" color="text.secondary">
            Estimated delivery: {startDate} - {endDate}
          </Typography>
        ) : null}
      </Box>

      {/* Modal code remains the same */}
      <Modal
        open={openModal}
        onClose={handleCloseModal}
        aria-labelledby="share-modal-title"
        aria-describedby="share-modal-description"
      >
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: { xs: "90%", sm: 400 },
            bgcolor: "background.paper",
            borderRadius: 2,
            boxShadow: 24,
            p: 4,
          }}
        >
          <Typography id="share-modal-title" variant="h6" component="h2" mb={3}>
            Share this Product
          </Typography>

          <Grid container spacing={2} sx={{ mb: 3 }}>
            {socialButtons.map((button) => (
              <Grid item xs={3} key={button.name}>
                <IconButton
                  onClick={() => handleSocialShare(button.name)}
                  sx={{
                    color: button.color,
                    "&:hover": {
                      backgroundColor: `${button.color}20`,
                    },
                  }}
                >
                  {button.icon}
                </IconButton>
              </Grid>
            ))}
          </Grid>

          <Box sx={{ mb: 3 }}>
            <TextField
              fullWidth
              value={currentUrl}
              InputProps={{
                readOnly: true,
                sx: {
                  bgcolor: themeConfig.colors.background.neutral,
                  "& .MuiInputBase-input": {
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  },
                },
              }}
              size="small"
            />
          </Box>

          <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 2 }}>
            <Button
              onClick={handleCloseModal}
              variant="outlined"
              sx={{
                borderColor: "primary.main",
                color: "primary.main",
                "&:hover": {
                  borderColor: themeConfig.colors.primary.dark,
                  backgroundColor: "rgba(43, 52, 139, 0.04)",
                },
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleCopyUrl}
              variant="contained"
              sx={{
                bgcolor: "primary.main",
                "&:hover": {
                  bgcolor: "primary.light",
                },
              }}
            >
              Copy Link
            </Button>
          </Box>
        </Box>
      </Modal>

      <style>
        {`
          .my-custom-popup-class {
            border-radius: 8px !important;
          }
          .my-custom-title-class {
            color: #fff !important;
            font-size: 16px !important;
          }
        `}
      </style>
    </Box>
  );
}

export default DelivaryCard;
