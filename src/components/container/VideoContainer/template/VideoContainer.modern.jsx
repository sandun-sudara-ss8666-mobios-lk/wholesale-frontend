import React, { useState } from "react";
import { alpha, Box, Button, Grid, Skeleton, Typography } from "@mui/material";
import { ArrowForward } from "@mui/icons-material";
import { Link } from "@/lib/router";
import { useThemeConfig } from "../../../../context/themeHooks.js";
import VideoCard from "../VideoCard.jsx";
import VideoPlayerModal from "../VideoPlayerModal.jsx";
import ImageLightboxModal from "../ImageLightboxModal.jsx";
import { VideoContainerTemplateProps } from "../VideoContainer.type.js";

const VideoContainerModern = ({
    title = "Videos",
    videos = [],
    limit = 4,
    viewAllLink,
    loading = false,
}) => {
    const { themeConfig } = useThemeConfig();
    const palette = themeConfig?.palette || themeConfig?.selectedPalette;
    const primaryColor = palette?.primary || themeConfig?.colors?.primary?.main || "#0EA5E9";
    const accentColor = palette?.accent || themeConfig?.colors?.accent?.main || "#0369A1";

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
        <Box
            sx={{
                mb: { xs: 3.5, md: 5 },
                borderRadius: "24px",
                border: "1.5px solid rgba(226, 232, 240, 0.85)",
                boxShadow: "0 10px 30px -10px rgba(15, 23, 42, 0.05)",
                bgcolor: "#FFFFFF",
                p: { xs: 2, sm: 3 },
            }}
        >
            {/* Modern Header */}
            <Box
                sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 1.5,
                    mb: 2.5,
                    pb: 1.5,
                    borderBottom: "1.5px solid rgba(226, 232, 240, 0.7)",
                }}
            >
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.2 }}>
                    <Box
                        sx={{
                            width: 6,
                            height: 24,
                            borderRadius: "4px",
                            background: `linear-gradient(180deg, ${primaryColor} 0%, ${accentColor} 100%)`,
                        }}
                    />
                    <Typography
                        variant="h5"
                        sx={{
                            fontWeight: 900,
                            letterSpacing: "-0.02em",
                            color: "#0F172A",
                            fontSize: { xs: "1.25rem", sm: "1.5rem" },
                        }}
                    >
                        {title}
                    </Typography>
                </Box>

                {viewAllLink && (
                    <Button
                        component={Link}
                        to={viewAllLink}
                        state={{ type: "VIDEO", sectionTitle: title }}
                        size="small"
                        endIcon={<ArrowForward sx={{ fontSize: 16 }} />}
                        sx={{
                            borderRadius: "50px",
                            px: 2.2,
                            py: 0.6,
                            fontSize: "0.82rem",
                            fontWeight: 700,
                            color: primaryColor,
                            bgcolor: alpha(primaryColor, 0.08),
                            textTransform: "none",
                            transition: "all 0.25s ease",
                            "&:hover": {
                                bgcolor: alpha(primaryColor, 0.16),
                                transform: "translateX(2px)",
                            },
                        }}
                    >
                        View All
                    </Button>
                )}
            </Box>

            {/* Grid */}
            <Grid container spacing={{ xs: 2, sm: 2.5 }}>
                {loading
                    ? Array.from({ length: limit || 4 }).map((_, index) => (
                        <Grid item xs={12} sm={6} md={4} lg={3} key={`video-skeleton-${index}`}>
                            <Skeleton
                                variant="rectangular"
                                sx={{
                                    height: 220,
                                    borderRadius: "18px",
                                    backgroundColor: "rgba(226, 232, 240, 0.6)",
                                }}
                            />
                        </Grid>
                    ))
                    : displayedVideos.map((video, index) => (
                        <Grid item xs={12} sm={6} md={4} lg={3} key={video.id || `video-${index}`}>
                            <Box
                                sx={{
                                    borderRadius: "18px",
                                    overflow: "hidden",
                                    transition: "all 0.35s ease",
                                    "&:hover": {
                                        transform: "translateY(-4px)",
                                        boxShadow: `0 14px 28px -6px ${alpha(primaryColor, 0.25)}`,
                                    },
                                }}
                            >
                                <VideoCard
                                    video={video}
                                    index={index}
                                    onPlay={handlePlayVideo}
                                    onViewImage={handleOpenLightbox}
                                    isDark={false}
                                />
                            </Box>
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

VideoContainerModern.propTypes = VideoContainerTemplateProps;

export default VideoContainerModern;
