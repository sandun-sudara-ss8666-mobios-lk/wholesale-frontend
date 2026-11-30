import PropTypes from "prop-types";


export const PromotionsType = PropTypes.shape({
    title: PropTypes.string,
    image: PropTypes.string,
});


export const PromotionContainerTemplateProps = {
    title: PropTypes.string,
    promotions: PropTypes.arrayOf(PromotionsType),
};

