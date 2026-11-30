import React, { useState } from "react";
import { Box, Button, Grid, Skeleton, Typography } from "@mui/material";
import ArrowForwardIosRoundedIcon from "@mui/icons-material/ArrowForwardIosRounded";
import { Link } from "@/lib/router";
import { useThemeConfig } from "../../../../context/themeHooks.js";
import VideoCard from "../VideoCard.jsx";
import VideoPlayerModal from "../VideoPlayerModal.jsx";
import ImageLightboxModal from "../ImageLightboxModal.jsx";
import { VideoContainerTemplateProps } from "../VideoContainer.type.js";

function VideoContainerDefault({
  title = "Videos",
  videos = [],
  limit = 4,
  viewAllLink,
  loading = false,
}) {
  const { themeConfig } = useThemeConfig();
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  // If not loading and there are no valid videos, don't show the section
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
    <section style={{ marginBottom: 25 }}>
      {/* Header with Centered Title and Right Aligned View All */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "1fr auto 1fr",
          alignItems: "center",
          columnGap: 1,
          marginBottom: 2.5,
        }}
      >
        <Box />
        <Typography
          sx={{
            fontSize: { xs: "18px", md: "25px" },
            fontWeight: "700",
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
            size="medium"
            endIcon={<ArrowForwardIosRoundedIcon sx={{ fontSize: "0.75rem !important" }} />}
            sx={{
              justifySelf: "end",
              minWidth: "auto",
              px: { xs: 0.75, sm: 1.25 },
              color: themeConfig.colors?.primary?.main || "#2563eb",
              fontSize: { xs: 14, sm: 18 },
              fontWeight: 700,
              textTransform: "none",
              whiteSpace: "nowrap",
            }}
          >
            View all
          </Button>
        )}
      </Box>

      {/* Grid of Video Cards */}
      <Grid container spacing={2}>
        {loading
          ? Array.from({ length: limit || 4 }).map((_, index) => (
              <Grid item xs={12} sm={6} md={4} lg={3} key={`video-skeleton-${index}`}>
                <Skeleton
                  variant="rectangular"
                  sx={{
                    height: 220,
                    borderRadius: "14px",
                    backgroundColor: themeConfig.colors?.background?.neutral || "#f1f5f9",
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
                  isDark={false}
                />
              </Grid>
            ))}
      </Grid>

      {/* Video Player Modal Dialog */}
      <VideoPlayerModal
        open={Boolean(selectedVideo)}
        onClose={handleClosePlayer}
        video={selectedVideo}
      />

      {/* Image Lightbox Modal Dialog */}
      <ImageLightboxModal
        open={lightboxOpen}
        onClose={handleCloseLightbox}
        images={displayedVideos}
        currentIndex={activeImageIndex}
        onPrev={handlePrevImage}
        onNext={handleNextImage}
      />
    </section>
  );
}

VideoContainerDefault.propTypes = VideoContainerTemplateProps;

export default VideoContainerDefault;
