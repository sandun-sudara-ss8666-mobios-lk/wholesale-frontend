import React, { lazy } from "react";
import getTemplateName from "../../../utils/getTemplateName.js";
import { useCurrentShopThemeId } from "../../../utils/shopUtils.js";

const components = {
    default: lazy(() => import('./template/Email.default.jsx')),
    black: lazy(() => import('./template/Email.black.jsx')),
};

const Email = () => {
    const templateId = useCurrentShopThemeId();
    const SelectedComponent = components[getTemplateName(templateId)] || components.default;

    return SelectedComponent ? <SelectedComponent /> : null;
};

export default Email;
