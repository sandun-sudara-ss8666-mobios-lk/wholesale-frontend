import PropTypes from "prop-types";

export const featureType = PropTypes.shape({
    title: PropTypes.string,
    description: PropTypes.string,
    iconSrc: PropTypes.string,
    icon: PropTypes.string,
});

export const FeatureContainerTemplateProps = {
    title: PropTypes.string,
    features: PropTypes.arrayOf(featureType),
};

