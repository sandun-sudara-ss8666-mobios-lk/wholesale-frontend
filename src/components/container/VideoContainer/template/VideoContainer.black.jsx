import React, { useState } from "react";
import { Box, Button, Grid, Skeleton, Typography } from "@mui/material";
import ArrowForwardIosRoundedIcon from "@mui/icons-material/ArrowForwardIosRounded";
import { Link } from "@/lib/router";
import { useThemeConfig } from "../../../../context/themeHooks.js";
import VideoCard from "../VideoCard.jsx";
import VideoPlayerModal from "../VideoPlayerModal.jsx";
import ImageLightboxModal from "../ImageLightboxModal.jsx";
import { VideoContainerTemplateProps } from "../VideoContainer.type.js";

const VideoContainerBlack = ({
  title = "Videos",
  videos = [],
  limit = 4,
  viewAllLink,
  loading = false,
}) => {
  const { themeConfig } = useThemeConfig();
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  if (!loading && (!Array.isArray(videos) || videos.length === 0)) {
    return null;
  }

  const displayedVideos = limit ? videos.slice(0, limit) : videos;

  const handlePlayVideo = (video) => {
    setSelectedVideo(video);
  };

  const handleClosePlayer = () => {
    setSelectedVideo(null);
  };

  const handleOpenLightbox = (video, index) => {
    setActiveImageIndex(index);
    setLightboxOpen(true);
  };

  const handleCloseLightbox = () => {
    setLightboxOpen(false);
  };

  const handlePrevImage = () => {
    setActiveImageIndex((prev) => (prev > 0 ? prev - 1 : displayedVideos.length - 1));
  };

  const handleNextImage = () => {
    setActiveImageIndex((prev) => (prev < displayedVideos.length - 1 ? prev + 1 : 0));
  };

  return (
    <Box marginY={"1rem"}>
      {/* Header */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "1fr auto 1fr",
          alignItems: "center",
          columnGap: 1,
          marginBottom: "1rem",
        }}
      >
        <Box />
        <Typography
          sx={{
            fontSize: { xs: "16px", md: "24px" },
            color: "goldenrod",
            fontWeight: "700",
            textTransform: "capitalize",
            textAlign: "center",
          }}
        >
          {title}
        </Typography>

        {viewAllLink && (
          <Button
            component={Link}
            to={viewAllLink}
            state={{ type: "VIDEO", sectionTitle: title }}
            size="small"
            endIcon={<ArrowForwardIosRoundedIcon sx={{ fontSize: "0.75rem !important" }} />}
            sx={{
              justifySelf: "end",
              minWidth: "auto",
              px: { xs: 0.75, sm: 1.25 },
              color: themeConfig.colors?.primary?.main || "goldenrod",
              fontSize: { xs: 12, sm: 13 },
              fontWeight: 700,
              textTransform: "none",
              whiteSpace: "nowrap",
            }}
          >
            View all
          </Button>
        )}
      </Box>

      {/* Grid */}
      <Grid container spacing={2}>
        {loading
          ? Array.from({ length: limit || 4 }).map((_, index) => (
              <Grid item xs={12} sm={6} md={4} lg={3} key={`video-skeleton-${index}`}>
                <Skeleton
                  variant="rectangular"
                  sx={{
                    height: 220,
                    borderRadius: "14px",
                    backgroundColor: themeConfig.colors?.background?.neutral || "#27272a",
                  }}
                />
              </Grid>
            ))
          : displayedVideos.map((video, index) => (
              <Grid item xs={12} sm={6} md={4} lg={3} key={video.id || `video-${index}`}>
                <VideoCard
                  video={video}
                  index={index}
                  onPlay={handlePlayVideo}
                  onViewImage={handleOpenLightbox}
                  isDark={true}
                />
              </Grid>
            ))}
      </Grid>

      {/* Video Player Modal */}
      <VideoPlayerModal
        open={Boolean(selectedVideo)}
        onClose={handleClosePlayer}
        video={selectedVideo}
      />

      {/* Image Lightbox Modal */}
      <ImageLightboxModal
        open={lightboxOpen}
        onClose={handleCloseLightbox}
        images={displayedVideos}
        currentIndex={activeImageIndex}
        onPrev={handlePrevImage}
        onNext={handleNextImage}
      />
    </Box>
  );
};

VideoContainerBlack.propTypes = VideoContainerTemplateProps;

export default VideoContainerBlack;
