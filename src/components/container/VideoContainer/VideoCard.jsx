import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import {
  Box,
  Card,
  CardContent,
  Chip,
  IconButton,
  Tooltip,
  Typography,
} from "@mui/material";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import YouTubeIcon from "@mui/icons-material/YouTube";
import ZoomInIcon from "@mui/icons-material/ZoomIn";
import { resolveVideoThumbnail, getYouTubeVideoId } from "../../../legacy-pages/Customer/Home/homeSectionUtils.js";
import { useThemeConfig } from "../../../context/themeHooks.js";

const VideoCard = ({ video, index, onPlay, onViewImage, isDark = false }) => {
  const { themeConfig } = useThemeConfig();
  const thumbnailSrc = resolveVideoThumbnail(video);
  const [thumbError, setThumbError] = useState(false);
  const isYouTube = Boolean(getYouTubeVideoId(video?.url));

  useEffect(() => {
    setThumbError(false);
  }, [thumbnailSrc]);

  const handleCardClick = () => {
    if (onPlay) {
      onPlay(video);
    }
  };

  const handleImageClick = (e) => {
    e.stopPropagation();
    if (onViewImage) {
      onViewImage(video, index);
    }
  };

  return (
    <Card
      onClick={handleCardClick}
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        borderRadius: "14px",
        overflow: "hidden",
        cursor: "pointer",
        position: "relative",
        bgcolor: isDark
          ? themeConfig.colors?.background?.paper || "#18181b"
          : themeConfig.colors?.background?.paper || "#ffffff",
        border: `1px solid ${
          isDark
            ? "rgba(255, 255, 255, 0.1)"
            : "rgba(0, 0, 0, 0.08)"
        }`,
        boxShadow: isDark
          ? "0 4px 12px rgba(0,0,0,0.4)"
          : "0 4px 16px rgba(0,0,0,0.06)",
        transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        "&:hover": {
          transform: "translateY(-6px)",
          boxShadow: isDark
            ? "0 12px 28px rgba(0,0,0,0.7)"
            : "0 12px 28px rgba(0,0,0,0.12)",
          "& .video-thumbnail": {
            transform: "scale(1.05)",
          },
          "& .play-btn-circle": {
            transform: "scale(1.12)",
            bgcolor: "#ef4444",
            boxShadow: "0 0 20px rgba(239, 68, 68, 0.6)",
          },
          "& .play-icon": {
            color: "#ffffff",
          },
        },
      }}
    >
      {/* 16:9 Media Area */}
      <Box
        sx={{
          position: "relative",
          width: "100%",
          pt: "56.25%", // 16:9 aspect ratio
          bgcolor: isDark ? "#09090b" : "#f1f5f9",
          overflow: "hidden",
        }}
      >
        {thumbnailSrc && !thumbError ? (
          <Box
            component="img"
            src={thumbnailSrc}
            alt={video.title || "Video thumbnail"}
            className="video-thumbnail"
            onError={() => setThumbError(true)}
            sx={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transition: "transform 0.4s ease",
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
              alignItems: "center",
              justifyContent: "center",
              bgcolor: isDark ? "#1e293b" : "#e2e8f0",
            }}
          >
            <YouTubeIcon sx={{ fontSize: 48, color: "#94a3b8", opacity: 0.5 }} />
          </Box>
        )}

        {/* Gradient Overlay for Readability */}
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(to top, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0.1) 50%, rgba(0,0,0,0.3) 100%)",
            pointerEvents: "none",
          }}
        />

        {/* Top Badges & Actions */}
        <Box
          sx={{
            position: "absolute",
            top: 10,
            left: 10,
            right: 10,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            zIndex: 2,
          }}
        >
          {isYouTube ? (
            <Chip
              icon={<YouTubeIcon sx={{ "&&": { color: "#ef4444", fontSize: "16px" } }} />}
              label="YouTube"
              size="small"
              sx={{
                bgcolor: "rgba(0, 0, 0, 0.7)",
                backdropFilter: "blur(4px)",
                color: "#ffffff",
                fontWeight: 600,
                fontSize: "0.72rem",
                height: "24px",
                border: "1px solid rgba(255, 255, 255, 0.15)",
              }}
            />
          ) : (
            <Chip
              label="Video"
              size="small"
              sx={{
                bgcolor: "rgba(0, 0, 0, 0.7)",
                backdropFilter: "blur(4px)",
                color: "#ffffff",
                fontWeight: 600,
                fontSize: "0.72rem",
                height: "24px",
                border: "1px solid rgba(255, 255, 255, 0.15)",
              }}
            />
          )}

          {thumbnailSrc && (
            <Tooltip title="View full image" arrow>
              <IconButton
                size="small"
                onClick={handleImageClick}
                sx={{
                  bgcolor: "rgba(0, 0, 0, 0.6)",
                  backdropFilter: "blur(4px)",
                  color: "#ffffff",
                  border: "1px solid rgba(255, 255, 255, 0.2)",
                  "&:hover": {
                    bgcolor: "rgba(0, 0, 0, 0.85)",
                    color: "#38bdf8",
                  },
                }}
              >
                <ZoomInIcon sx={{ fontSize: "17px" }} />
              </IconButton>
            </Tooltip>
          )}
        </Box>

        {/* Centered Play Button Overlay */}
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 2,
          }}
        >
          <Box
            className="play-btn-circle"
            sx={{
              width: 52,
              height: 52,
              borderRadius: "50%",
              bgcolor: "rgba(0, 0, 0, 0.65)",
              backdropFilter: "blur(8px)",
              border: "2px solid rgba(255, 255, 255, 0.3)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
            }}
          >
            <PlayArrowIcon
              className="play-icon"
              sx={{
                fontSize: 30,
                color: "#ffffff",
                ml: "3px",
                transition: "color 0.3s ease",
              }}
            />
          </Box>
        </Box>
      </Box>

      {/* Card Content - Title */}
      <CardContent sx={{ p: 2, "&:last-child": { pb: 2 } }}>
        <Typography
          variant="subtitle1"
          sx={{
            fontWeight: 700,
            fontSize: { xs: "0.92rem", sm: "1rem" },
            color: isDark ? "#f1f5f9" : "#1e293b",
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
            lineHeight: 1.4,
            minHeight: "2.8em",
          }}
        >
          {video.title || "Featured Video"}
        </Typography>

        <Box sx={{ mt: 1, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Typography
            variant="caption"
            sx={{
              color: isDark ? "rgba(255, 255, 255, 0.6)" : "text.secondary",
              fontWeight: 500,
              display: "flex",
              alignItems: "center",
              gap: 0.5,
            }}
          >
            Click to watch
          </Typography>

          {thumbnailSrc && (
            <Typography
              variant="caption"
              onClick={handleImageClick}
              sx={{
                color: themeConfig.colors?.primary?.main || (isDark ? "goldenrod" : "#2563eb"),
                fontWeight: 600,
                cursor: "pointer",
                "&:hover": { textDecoration: "underline" },
              }}
            >
              View image
            </Typography>
          )}
        </Box>
      </CardContent>
    </Card>
  );
};

VideoCard.propTypes = {
  video: PropTypes.shape({
    id: PropTypes.any,
    title: PropTypes.string,
    url: PropTypes.string,
    thumbnail: PropTypes.string,
    customImage: PropTypes.any,
  }).isRequired,
  index: PropTypes.number.isRequired,
  onPlay: PropTypes.func,
  onViewImage: PropTypes.func,
  isDark: PropTypes.bool,
};

export default VideoCard;
