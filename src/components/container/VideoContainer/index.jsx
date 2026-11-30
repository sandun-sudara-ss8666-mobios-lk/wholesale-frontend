import React, { lazy, useEffect, useState } from "react";
import PropTypes from "prop-types";
import getTemplateName from "../../../utils/getTemplateName.js";
import { useCurrentShopThemeId } from "../../../utils/shopUtils.js";
import { VideoContainerTemplateProps } from "./VideoContainer.type.js";

const components = {
  default: lazy(() => import("./template/VideoContainer.default.jsx")),
  black: lazy(() => import("./template/VideoContainer.black.jsx")),
  modern: lazy(() => import("./template/VideoContainer.modern.jsx")),
};

const VideoContainer = ({ content, title, limit, viewAllLink, loading = false }) => {
  const templateId = useCurrentShopThemeId();
  const SelectedComponent = components[getTemplateName(templateId)] || components.default;
  const [videos, setVideos] = useState([]);

  useEffect(() => {
    const rawVideos =
      content?.props?.videos ||
      content?.videos ||
      content?.props?.items ||
      [];

    const normalized = (Array.isArray(rawVideos) ? rawVideos : []).filter(Boolean);
    setVideos(normalized);
  }, [content]);

  const sectionTitle = title || content?.title || "Videos";

  if (!SelectedComponent) return null;

  return (
    <SelectedComponent
      title={sectionTitle}
      videos={videos}
      limit={limit}
      viewAllLink={viewAllLink}
      loading={loading}
    />
  );
};

VideoContainer.propTypes = {
  ...VideoContainerTemplateProps,
  content: PropTypes.object,
};

export default VideoContainer;
