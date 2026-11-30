import PropTypes from "prop-types";
import {lazy, useEffect, useState} from "react";
import LoadingSpinner from "../loading-animation/LoadingSpinner.jsx";
import getTemplateName from "../../utils/getTemplateName.js";
import {getCurrentVendorId, useCurrentShopThemeId} from "../../utils/shopUtils.js";
import pageService from "../../service/mainServices/PageService.js";

const components = {
    default: lazy(() => import("./template/Error.default.jsx")),
    black: lazy(() => import("./template/Error.black.jsx")),
};

const defaultPageContent = {
    title_1: "Oops...",
    title_2: "404",
    title_3: "Not Found",
    image: null,
};

const Error = ({ message, useDefaultImage = false }) => {
    const templateId = useCurrentShopThemeId();
    const SelectedComponent = components[getTemplateName(templateId)] || components.default;

    const [pageContent, setPageContent] = useState(null);
    const [pageLoading, setPageLoading] = useState(true);
    const vendor_id = getCurrentVendorId();

    const fetchPageContent = async () => {
        if (useDefaultImage) {
            setPageContent(defaultPageContent);
            setPageLoading(false);
            return;
        }
        try {
            const response = await pageService.getPageContent({
                slug: "404",
                vendor_id: vendor_id,
            });
            if (response.components) {
                const main = response.components.find(c => c.type === 'Main');
                const image = response.components.find(c => c.type === 'Image');
                setPageContent({
                    title_1: main?.props?.title_1,
                    title_2: main?.props?.title_2,
                    title_3: main?.props?.title_3,
                    image: image?.props?.image,
                });
            } else {
                setPageContent(defaultPageContent);
            }
        } catch (e) {
            setPageContent(defaultPageContent);
        } finally {
            setPageLoading(false);
        }
    };

    useEffect(() => {
        fetchPageContent();
    }, [useDefaultImage]);

    if (pageLoading) return <LoadingSpinner />;

    return SelectedComponent ? (
        <SelectedComponent
            pageContent={{ ...pageContent, ...(message ? { title_3: message } : {}), ...(useDefaultImage ? { image: null } : {}) }}
        />
    ) : null;
};

Error.propTypes = { message: PropTypes.string, useDefaultImage: PropTypes.bool };

export default Error;
