import React, { lazy } from "react";
import getTemplateName from "../../../utils/getTemplateName.js";
import { useCurrentShopThemeId } from "../../../utils/shopUtils.js";

const components = {
    default: lazy(() => import('./template/ResetPassword.default.jsx')),
    black: lazy(() => import('./template/ResetPassword.black.jsx')),
};

const ResetPassword = () => {
    const templateId = useCurrentShopThemeId();
    const SelectedComponent = components[getTemplateName(templateId)] || components.default;

    return SelectedComponent ? <SelectedComponent /> : null;
};

export default ResetPassword;
