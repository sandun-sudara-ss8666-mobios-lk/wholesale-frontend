import PropTypes from "prop-types";

export const bannerSettingType = PropTypes.shape({
    height: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
    responsiveHeight: PropTypes.shape({
        desktop: PropTypes.number,
        tablet: PropTypes.number,
        mobile: PropTypes.number,
    }),
    autoPlay: PropTypes.bool,
    showBanner: PropTypes.bool,
    borderRadius: PropTypes.number,
    showIndicators: PropTypes.bool,
    autoPlayInterval: PropTypes.number,
});

export const bannerImageType = PropTypes.oneOfType([
    PropTypes.string,
    PropTypes.shape({
        img: PropTypes.string,
        src: PropTypes.string,
        url: PropTypes.string,
        image: PropTypes.string,
        banner_image: PropTypes.string,
        alt: PropTypes.string,
    }),
]);

export const HeroTemplateProps = {
    title: PropTypes.string,
    subTitle: PropTypes.string,
    subtitle: PropTypes.string,
    bannerImages: PropTypes.arrayOf(bannerImageType),
    bannerSetting: bannerSettingType,
    loading: PropTypes.bool,
};

