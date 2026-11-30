import {lazy} from "react";
import getTemplateName from "../../../utils/getTemplateName.js";
import {FeatureContainerTemplateProps} from "./FeatureContainer.type.js";
import {useCurrentShopThemeId} from "../../../utils/shopUtils.js";

const components = {
    default: lazy(() => import("./template/FeatureContainer.default.jsx")),
    black: lazy(() => import("./template/FeatureContainer.black.jsx")),
    classic: lazy(() => import("./template/FeatureContainer.classic.jsx")),
    modern: lazy(() => import("./template/FeatureContainer.modern.jsx")),
    minimalist: lazy(() => import("./template/FeatureContainer.minimalist.jsx")),
};

const FeatureContainer = ({ features}) => {
    const templateId =  useCurrentShopThemeId()
    const SelectedComponent = components[getTemplateName(templateId)] || components.default;

    return SelectedComponent ? <SelectedComponent features={features}/> : null;
};

FeatureContainer.propTypes = FeatureContainerTemplateProps;

export default FeatureContainer;

