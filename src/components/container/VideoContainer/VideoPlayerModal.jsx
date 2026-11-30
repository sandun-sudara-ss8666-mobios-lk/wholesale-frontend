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
import YouTubeIcon from "@mui/icons-material/YouTube";
import { getYouTubeEmbedUrl } from "../../../legacy-pages/Customer/Home/homeSectionUtils.js";

const VideoPlayerModal = ({ open, onClose, video }) => {
  if (!video) return null;

  const embedUrl = getYouTubeEmbedUrl(video.url);
  const isDirectVideo = video.url && !embedUrl && /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(video.url);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          bgcolor: "#0f172a",
          color: "#fff",
          borderRadius: "16px",
          overflow: "hidden",
          boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.7)",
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
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, pr: 2, overflow: "hidden" }}>
          <YouTubeIcon sx={{ color: "#ef4444", fontSize: 26 }} />
          <Typography
            variant="subtitle1"
            component="span"
            noWrap
            sx={{ fontWeight: 600, color: "#f8fafc" }}
          >
            {video.title || "Video Player"}
          </Typography>
        </Box>
        <IconButton
          aria-label="close"
          onClick={onClose}
          sx={{
            color: "rgba(255, 255, 255, 0.7)",
            bgcolor: "rgba(255, 255, 255, 0.08)",
            "&:hover": {
              bgcolor: "rgba(255, 255, 255, 0.18)",
              color: "#fff",
            },
          }}
        >
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ p: 0, bgcolor: "#000" }}>
        <Box
          sx={{
            position: "relative",
            width: "100%",
            pt: "56.25%", // 16:9 Aspect Ratio
            bgcolor: "#000",
          }}
        >
          {embedUrl ? (
            <Box
              component="iframe"
              src={embedUrl}
              title={video.title || "Embedded Video"}
              sx={{
                position: "absolute",
                top: 0,
                left: 0,
                width: "100%",
                height: "100%",
                border: 0,
              }}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          ) : isDirectVideo ? (
            <Box
              component="video"
              controls
              autoPlay
              src={video.url}
              sx={{
                position: "absolute",
                top: 0,
                left: 0,
                width: "100%",
                height: "100%",
                objectFit: "contain",
              }}
            />
          ) : (
            <Box
              sx={{
                position: "absolute",
                top: 0,
                left: 0,
                width: "100%",
                height: "100%",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                p: 3,
                textAlign: "center",
              }}
            >
              <Typography variant="body1" sx={{ color: "#94a3b8" }}>
                No playable video stream or valid YouTube URL found.
              </Typography>
            </Box>
          )}
        </Box>
      </DialogContent>
    </Dialog>
  );
};

VideoPlayerModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  video: PropTypes.shape({
    title: PropTypes.string,
    url: PropTypes.string,
  }),
};

export default VideoPlayerModal;
