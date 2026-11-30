import { lazy } from "react";
import getTemplateName from "../../../utils/getTemplateName.js";
import { useStorefrontData } from "../../../context/StorefrontDataContext.jsx";
import { useCurrentShopThemeId } from "../../../utils/shopUtils.js";
import { useMediaQuery } from "@mui/material";

const components = {
    default: lazy(() => import('./template/Home.default.jsx')),
    black: lazy(() => import('./template/Home.black.jsx')),
    classic: lazy(() => import('./template/Home.classic.jsx')),
    minimalist: lazy(() => import('./template/Home.minimalist.jsx')),
    modern: lazy(() => import('./template/Home.modern.jsx')),
};

const Home = () => {
    const templateId = useCurrentShopThemeId();
    const SelectedComponent = components[getTemplateName(templateId)] || components.default;

    const isSmall = useMediaQuery("(max-width: 599px)");
    const isMedium = useMediaQuery("(min-width: 600px) and (max-width: 1199px)");
    const isLarge = useMediaQuery("(min-width: 1200px) and (max-width: 1535px)");
    const isExtraLarge = useMediaQuery("(min-width: 1536px)");

    const getPageLimit = () => {
        if (isSmall) return 4;
        if (isMedium) return 4;
        if (isLarge) return 6;
        if (isExtraLarge) return 6;
        return null;
    };

    const {
        headerProps,
        bannerProps,
        sectionsProps,
        deliveryFeaturesProps,
        loading
    } = useStorefrontData();

    return (
        SelectedComponent
            ? <SelectedComponent
                headerProps={headerProps}
                bannerProps={bannerProps}
                sectionsProps={sectionsProps}
                deliveryFeaturesProps={deliveryFeaturesProps}
                loading={loading}
                getPageLimit={getPageLimit}
            />
            : null
    );
};

export default Home;
