import React from "react";
import PropTypes from "prop-types";
import {
  Box,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import ArrowBackIosNewIcon from "@mui/icons-material/ArrowBackIosNew";
import ArrowForwardIosIcon from "@mui/icons-material/ArrowForwardIos";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import ImageIcon from "@mui/icons-material/Image";
import { resolveVideoThumbnail } from "../../../legacy-pages/Customer/Home/homeSectionUtils.js";

const ImageLightboxModal = ({
  open,
  onClose,
  images = [],
  currentIndex = 0,
  onPrev,
  onNext,
}) => {
  if (!open || !images || images.length === 0) return null;

  const currentItem = images[currentIndex] || {};
  const imageSrc = resolveVideoThumbnail(currentItem);
  const title = currentItem.title || `Image ${currentIndex + 1}`;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      PaperProps={{
        sx: {
          bgcolor: "rgba(15, 23, 42, 0.96)",
          backdropFilter: "blur(12px)",
          color: "#fff",
          borderRadius: "16px",
          overflow: "hidden",
          boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.8)",
        },
      }}
    >
      <DialogTitle
        sx={{
          m: 0,
          p: 2,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderBottom: "1px solid rgba(255, 255, 255, 0.1)",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, overflow: "hidden" }}>
          <ImageIcon sx={{ color: "#38bdf8", fontSize: 24 }} />
          <Typography variant="subtitle1" sx={{ fontWeight: 600, color: "#f8fafc" }} noWrap>
            {title}
          </Typography>
          {images.length > 1 && (
            <Typography variant="body2" sx={{ color: "#94a3b8", ml: 1 }}>
              ({currentIndex + 1} of {images.length})
            </Typography>
          )}
        </Box>

        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          {imageSrc && (
            <IconButton
              component="a"
              href={imageSrc}
              target="_blank"
              rel="noopener noreferrer"
              sx={{
                color: "rgba(255, 255, 255, 0.7)",
                bgcolor: "rgba(255, 255, 255, 0.08)",
                "&:hover": { bgcolor: "rgba(255, 255, 255, 0.18)", color: "#fff" },
              }}
              title="Open full size image in new tab"
            >
              <OpenInNewIcon fontSize="small" />
            </IconButton>
          )}
          <IconButton
            aria-label="close"
            onClick={onClose}
            sx={{
              color: "rgba(255, 255, 255, 0.7)",
              bgcolor: "rgba(255, 255, 255, 0.08)",
              "&:hover": { bgcolor: "rgba(255, 255, 255, 0.18)", color: "#fff" },
            }}
          >
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>
      </DialogTitle>

      <DialogContent
        sx={{
          p: 2,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          minHeight: { xs: 260, sm: 420, md: 540 },
          maxHeight: "80vh",
          bgcolor: "#000",
        }}
      >
        {/* Previous Button */}
        {images.length > 1 && onPrev && (
          <IconButton
            onClick={onPrev}
            sx={{
              position: "absolute",
              left: 16,
              zIndex: 2,
              color: "#fff",
              bgcolor: "rgba(0, 0, 0, 0.5)",
              border: "1px solid rgba(255, 255, 255, 0.2)",
              "&:hover": { bgcolor: "rgba(0, 0, 0, 0.8)" },
            }}
            aria-label="Previous Image"
          >
            <ArrowBackIosNewIcon fontSize="medium" />
          </IconButton>
        )}

        {/* The Image */}
        {imageSrc ? (
          <Box
            component="img"
            src={imageSrc}
            alt={title}
            sx={{
              maxWidth: "100%",
              maxHeight: "75vh",
              objectFit: "contain",
              borderRadius: "8px",
              boxShadow: "0 10px 25px rgba(0,0,0,0.5)",
            }}
          />
        ) : (
          <Typography variant="body1" sx={{ color: "#94a3b8" }}>
            No image preview available
          </Typography>
        )}

        {/* Next Button */}
        {images.length > 1 && onNext && (
          <IconButton
            onClick={onNext}
            sx={{
              position: "absolute",
              right: 16,
              zIndex: 2,
              color: "#fff",
              bgcolor: "rgba(0, 0, 0, 0.5)",
              border: "1px solid rgba(255, 255, 255, 0.2)",
              "&:hover": { bgcolor: "rgba(0, 0, 0, 0.8)" },
            }}
            aria-label="Next Image"
          >
            <ArrowForwardIosIcon fontSize="medium" />
          </IconButton>
        )}
      </DialogContent>
    </Dialog>
  );
};

ImageLightboxModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  images: PropTypes.arrayOf(PropTypes.object),
  currentIndex: PropTypes.number,
  onPrev: PropTypes.func,
  onNext: PropTypes.func,
};

export default ImageLightboxModal;
