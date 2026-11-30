import React, { lazy } from "react";
import getTemplateName from "../../../utils/getTemplateName.js";
import { useCurrentShopThemeId } from "../../../utils/shopUtils.js";

const components = {
    default: lazy(() => import('./template/OTPVerification.default.jsx')),
    black: lazy(() => import('./template/OTPVerification.black.jsx')),
};

const OTPVerification = () => {
    const templateId = useCurrentShopThemeId();
    const SelectedComponent = components[getTemplateName(templateId)] || components.default;

    return SelectedComponent ? <SelectedComponent /> : null;
};

export default OTPVerification;
