import React, {lazy, useEffect, useState} from "react";
import PropTypes from "prop-types";
import getTemplateName from "../../../utils/getTemplateName.js";
import {PromotionContainerTemplateProps} from "./PromotionContainer.type.js";
import {useCurrentShopThemeId} from "../../../utils/shopUtils.js";

const components = {
    default: lazy(() => import("./template/PromotionContainer.default.jsx")),
    black: lazy(() => import("./template/PromotionContainer.black.jsx")),
    modern: lazy(() => import("./template/PromotionContainer.modern.jsx")),
};

const PromotionContainer = ({content}) => {
    const templateId = useCurrentShopThemeId()
    const SelectedComponent = components[getTemplateName(templateId)] || components.default;
    const [promotions, setPromotions] = useState([]);

    useEffect(() => {
        const data =
            content?.props?.images ??
            content?.props?.promotions ??
            [];

        setPromotions(
            (Array.isArray(data) ? data : []).map((item) => ({
                title: item?.title,
                image: item?.image ?? item,
            }))
        );
    }, [content]);


    return SelectedComponent ? <SelectedComponent
        title={content?.title || ""}
        promotions={promotions}

    /> : null;
};

PromotionContainer.propTypes = {
    ...PromotionContainerTemplateProps,
    templateId: PropTypes.number,
};

export default PromotionContainer;
