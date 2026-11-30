import PropTypes from "prop-types";

export const VideoContainerTemplateProps = {
  title: PropTypes.string,
  videos: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.any,
      title: PropTypes.string,
      url: PropTypes.string,
      thumbnail: PropTypes.string,
      customImage: PropTypes.any,
    })
  ),
  limit: PropTypes.number,
  viewAllLink: PropTypes.string,
  loading: PropTypes.bool,
};
