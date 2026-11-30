import PropTypes from "prop-types";

export const bannerPropsType = PropTypes.shape({
    settings: PropTypes.shape({
        showBanner: PropTypes.bool,
        height: PropTypes.number,
        autoPlay: PropTypes.bool,
        borderRadius: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
        showIndicators: PropTypes.bool,
        autoPlayInterval: PropTypes.number,
    }),
});

export const sectionsPropsType = PropTypes.shape({
    sections: PropTypes.arrayOf(
        PropTypes.shape({
            type: PropTypes.string,
            title: PropTypes.string,
        })
    ),
});

export const deliveryFeaturesPropsType = PropTypes.shape({
    props: PropTypes.shape({
        features: PropTypes.arrayOf(
            PropTypes.shape({
                title: PropTypes.string,
                description: PropTypes.string,
                icon: PropTypes.string,
                iconSrc: PropTypes.string,
            })
        ),
        position: PropTypes.string,
    }),
    settings: PropTypes.shape({
        position: PropTypes.string,
        style: PropTypes.string,
        alignment: PropTypes.string,
    }),
});


export const HomeTemplateProps = {
    headerProps: PropTypes.object,
    bannerProps: bannerPropsType,
    sectionsProps: sectionsPropsType,
    deliveryFeaturesProps: deliveryFeaturesPropsType,
    loading: PropTypes.bool,
};




