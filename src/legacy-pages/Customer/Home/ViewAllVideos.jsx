import React, { useCallback, useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import {
  Box,
  Card,
  Chip,
  CircularProgress,
  Grid,
  InputAdornment,
  Skeleton,
  Tab,
  Tabs,
  TextField,
  Typography,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import VideoLibraryIcon from "@mui/icons-material/VideoLibrary";
import OndemandVideoIcon from "@mui/icons-material/OndemandVideo";
import CollectionsIcon from "@mui/icons-material/Collections";
import Categories from "../../../components/categories/Categories.jsx";
import { useStorefrontData } from "../../../context/StorefrontDataContext.jsx";
import { useThemeConfig } from "../../../context/themeHooks.js";
import { useCurrentVendorId } from "../../../utils/shopUtils.js";
import LoginTemplateService from "../../../service/mainServices/shopThemes.js";
import { isVideoSection, resolveVideoThumbnail } from "./homeSectionUtils.js";
import VideoCard from "../../../components/container/VideoContainer/VideoCard.jsx";
import VideoPlayerModal from "../../../components/container/VideoContainer/VideoPlayerModal.jsx";
import ImageLightboxModal from "../../../components/container/VideoContainer/ImageLightboxModal.jsx";
import { getComponentSections, getTemplateComponents } from "../../../utils/templateApiUtils.js";

function ViewAllVideos({ titleOverride }) {
  const { themeConfig } = useThemeConfig();
  const { sectionsProps, loading: contextLoading } = useStorefrontData();
  const vendorId = useCurrentVendorId();

  const [loading, setLoading] = useState(false);
  const [fetchedSections, setFetchedSections] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [mediaTab, setMediaTab] = useState("ALL"); // 'ALL' | 'VIDEOS' | 'IMAGES'

  // Modals state
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  // If sectionsProps is not yet available, fetch home template
  const fetchSectionsFallback = useCallback(async () => {
    if (sectionsProps?.sections && sectionsProps.sections.length > 0) return;
    if (!vendorId) return;

    try {
      setLoading(true);
      const response = await LoginTemplateService.getHomePage({
        path: "home",
        vendor_id: parseInt(vendorId),
      });
      const components = getTemplateComponents(response);
      const sectionsComponent = components.find(
        (c) => c?.name?.toLowerCase() === "sections"
      );
      if (sectionsComponent) {
        const sections = getComponentSections(sectionsComponent);
        setFetchedSections(sections);
      }
    } catch (err) {
      console.error("Failed to load video section in ViewAllVideos:", err);
    } finally {
      setLoading(false);
    }
  }, [sectionsProps, vendorId]);

  useEffect(() => {
    if (!sectionsProps?.sections || sectionsProps.sections.length === 0) {
      fetchSectionsFallback();
    }
  }, [fetchSectionsFallback, sectionsProps]);

  // Combine sections
  const activeSections = sectionsProps?.sections || fetchedSections || [];

  // Find all video sections
  const videoSections = useMemo(() => {
    return activeSections.filter(isVideoSection);
  }, [activeSections]);

  // Extract all videos from video sections
  const allVideos = useMemo(() => {
    const list = [];
    videoSections.forEach((sec) => {
      const vids = sec?.props?.videos || sec?.videos || sec?.props?.items || [];
      if (Array.isArray(vids)) {
        vids.forEach((v) => {
          if (v && typeof v === "object") {
            list.push({
              ...v,
              sectionTitle: sec.title || "Videos",
            });
          }
        });
      }
    });
    return list;
  }, [videoSections]);

  const displayTitle =
    titleOverride ||
    (videoSections.length > 0 && videoSections[0]?.title) ||
    "Featured Videos & Gallery";

  // Filter videos based on tab and search
  const filteredVideos = useMemo(() => {
    return allVideos.filter((item) => {
      // Search query filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const titleMatch = (item.title || "").toLowerCase().includes(q);
        const sectionMatch = (item.sectionTitle || "").toLowerCase().includes(q);
        if (!titleMatch && !sectionMatch) return false;
      }

      // Media tab filter
      if (mediaTab === "VIDEOS") {
        return Boolean(item.url);
      }
      if (mediaTab === "IMAGES") {
        return Boolean(resolveVideoThumbnail(item));
      }

      return true;
    });
  }, [allVideos, mediaTab, searchQuery]);

  // Handlers for modal interactions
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
    setActiveImageIndex((prev) => (prev > 0 ? prev - 1 : filteredVideos.length - 1));
  };

  const handleNextImage = () => {
    setActiveImageIndex((prev) => (prev < filteredVideos.length - 1 ? prev + 1 : 0));
  };

  const isLoading = contextLoading || loading;

  return (
    <Box sx={{ mt: { xs: 1, md: 2 }, mb: 4 }}>
      <Grid container spacing={3}>
        {/* Categories Sidebar on Desktop */}
        <Grid item md={3} xl={3} sx={{ display: { xs: "none", md: "block" } }}>
          <Box
            sx={{
              position: "sticky",
              top: { xs: "auto", sm: "145px", md: "160px" },
              maxHeight: { sm: "calc(100vh - 170px)", md: "calc(100vh - 185px)" },
              alignSelf: "flex-start",
              zIndex: 10,
            }}
          >
            <Categories headerTitle="All Categories" vendorId={vendorId} />
          </Box>
        </Grid>

        {/* Main Content Area */}
        <Grid item xs={12} md={9} xl={9}>
          {/* Header & Stats Banner */}
          <Box
            sx={{
              display: "flex",
              flexDirection: { xs: "column", sm: "row" },
              justifyContent: "space-between",
              alignItems: { xs: "flex-start", sm: "center" },
              gap: 2,
              mb: 3,
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
              <VideoLibraryIcon
                sx={{
                  fontSize: { xs: 28, md: 34 },
                  color: themeConfig.colors?.primary?.main || "#ef4444",
                }}
              />
              <Box>
                <Typography
                  variant="h4"
                  sx={{
                    fontWeight: 700,
                    fontSize: { xs: "1.35rem", sm: "1.65rem", md: "1.9rem" },
                    color: themeConfig.colors?.text?.primary || "inherit",
                    textTransform: "capitalize",
                  }}
                >
                  {displayTitle}
                </Typography>
                <Typography variant="body2" sx={{ color: "text.secondary", mt: 0.25 }}>
                  {filteredVideos.length}{" "}
                  {filteredVideos.length === 1 ? "media item" : "media items"} available
                </Typography>
              </Box>
            </Box>

            {/* Search Input */}
            <TextField
              size="small"
              placeholder="Search videos & images..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" sx={{ color: "text.secondary" }} />
                  </InputAdornment>
                ),
              }}
              sx={{
                width: { xs: "100%", sm: 260 },
                "& .MuiOutlinedInput-root": {
                  borderRadius: "10px",
                  bgcolor: themeConfig.colors?.background?.paper || "#fff",
                },
              }}
            />
          </Box>

          {/* Filter Tabs */}
          <Box
            sx={{
              borderBottom: 1,
              borderColor: "divider",
              mb: 3,
            }}
          >
            <Tabs
              value={mediaTab}
              onChange={(_, val) => setMediaTab(val)}
              textColor="primary"
              indicatorColor="primary"
              variant="scrollable"
              scrollButtons="auto"
            >
              <Tab
                value="ALL"
                label={`All Media (${allVideos.length})`}
                icon={<CollectionsIcon fontSize="small" />}
                iconPosition="start"
                sx={{ textTransform: "none", fontWeight: 600 }}
              />
              <Tab
                value="VIDEOS"
                label="Videos Only"
                icon={<OndemandVideoIcon fontSize="small" />}
                iconPosition="start"
                sx={{ textTransform: "none", fontWeight: 600 }}
              />
              <Tab
                value="IMAGES"
                label="Image Gallery"
                icon={<CollectionsIcon fontSize="small" />}
                iconPosition="start"
                sx={{ textTransform: "none", fontWeight: 600 }}
              />
            </Tabs>
          </Box>

          {/* Media Grid */}
          <Grid container spacing={2.5}>
            {isLoading ? (
              Array.from({ length: 6 }).map((_, index) => (
                <Grid item xs={12} sm={6} md={4} key={`view-all-skeleton-${index}`}>
                  <Skeleton
                    variant="rectangular"
                    sx={{
                      height: 240,
                      borderRadius: "14px",
                      bgcolor: themeConfig.colors?.background?.neutral || "#f1f5f9",
                    }}
                  />
                </Grid>
              ))
            ) : filteredVideos.length > 0 ? (
              filteredVideos.map((video, index) => (
                <Grid item xs={12} sm={6} md={4} key={video.id || `video-${index}`}>
                  <VideoCard
                    video={video}
                    index={index}
                    onPlay={handlePlayVideo}
                    onViewImage={handleOpenLightbox}
                    isDark={false}
                  />
                </Grid>
              ))
            ) : (
              <Grid item xs={12}>
                <Card
                  sx={{
                    py: 8,
                    px: 3,
                    textAlign: "center",
                    borderRadius: "16px",
                    bgcolor: themeConfig.colors?.background?.paper || "#fff",
                    boxShadow: "0 4px 20px rgba(0,0,0,0.05)",
                    border: "1px dashed rgba(0,0,0,0.15)",
                  }}
                >
                  <VideoLibraryIcon
                    sx={{ fontSize: 56, color: "text.disabled", mb: 1.5 }}
                  />
                  <Typography variant="h6" sx={{ fontWeight: 600, mb: 0.5 }}>
                    No media items found
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {searchQuery
                      ? `No results match "${searchQuery}". Try a different search keyword.`
                      : "There are no videos or images uploaded for this section yet."}
                  </Typography>
                </Card>
              </Grid>
            )}
          </Grid>
        </Grid>
      </Grid>

      {/* Video Player Modal */}
      <VideoPlayerModal
        open={Boolean(selectedVideo)}
        onClose={handleClosePlayer}
        video={selectedVideo}
      />

      {/* Lightbox Modal for Images */}
      <ImageLightboxModal
        open={lightboxOpen}
        onClose={handleCloseLightbox}
        images={filteredVideos}
        currentIndex={activeImageIndex}
        onPrev={handlePrevImage}
        onNext={handleNextImage}
      />
    </Box>
  );
}

ViewAllVideos.propTypes = {
  titleOverride: PropTypes.string,
};

export default ViewAllVideos;
