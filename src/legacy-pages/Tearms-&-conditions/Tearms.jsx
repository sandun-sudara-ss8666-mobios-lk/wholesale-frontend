import { lazy, useCallback, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import PageService from "../../service/mainServices/PageService.js";
import getTemplateName from "../../utils/getTemplateName.js";
import { useCurrentShopThemeId } from "../../utils/shopUtils.js";
import { useThemeConfig } from "../../context/themeHooks.js";
import {
    DEFAULT_TERMS_CONTENT,
    DEFAULT_TERMS_TOPICS,
} from "./defaultTermsData.js";

const components = {
    default: lazy(() => import("./template/Terms.default.jsx")),
    black: lazy(() => import("./template/Terms.black.jsx")),
    classic: lazy(() => import("./template/Terms.classic.jsx")),
    modern: lazy(() => import("./template/Terms.modern.jsx")),
    minimalist: lazy(() => import("./template/Terms.minimalist.jsx")),
};

const useTermsController = () => {
    const { themeConfig } = useThemeConfig();
    const vendorId = useSelector((state) => state.shop?.vendorId);
    const [isPageLoading, setIsPageLoading] = useState(true);
    const [pageContent, setPageContent] = useState({
        ...DEFAULT_TERMS_CONTENT,
        topics: DEFAULT_TERMS_TOPICS,
    });

    const fetchPageContent = useCallback(async () => {
        try {
            setIsPageLoading(true);
            const response = await PageService.getPageContent({
                slug: "terms-and-conditions",
                vendorId,
            });

            const pageComponents = Array.isArray(response)
                ? response
                : response?.components || response?.data?.components || [];

            if (pageComponents && pageComponents.length > 0) {
                const main = pageComponents.find((c) => c?.type === "Main")?.props || {};
                const topicsComponent = pageComponents.find(
                    (c) => c?.type === "Topics" || c?.type === "Sections" || c?.type === "Terms"
                );
                const rawTopics =
                    topicsComponent?.props?.topics ||
                    topicsComponent?.props?.sections ||
                    [];

                const normalizedTopics = (Array.isArray(rawTopics) ? rawTopics : []).map((item, idx) => ({
                    id: item?.id || `topic-${idx + 1}-${Date.now()}`,
                    title: item?.title || item?.label || "",
                    description: item?.description ?? item?.content ?? "",
                    subtopics: (Array.isArray(item?.subtopics) ? item?.subtopics : []).map((sub, sIdx) => ({
                        id: sub?.id || `sub-${idx + 1}-${sIdx + 1}-${Date.now()}`,
                        title: sub?.title || sub?.label || "",
                        description: sub?.description ?? sub?.content ?? "",
                    })),
                }));

                setPageContent({
                    ...DEFAULT_TERMS_CONTENT,
                    ...main,
                    topics: normalizedTopics,
                });
            } else {
                setPageContent({
                    ...DEFAULT_TERMS_CONTENT,
                    topics: DEFAULT_TERMS_TOPICS,
                });
            }
        } catch (error) {
            console.error("Terms & Conditions fetch error:", error?.message);
            setPageContent({
                ...DEFAULT_TERMS_CONTENT,
                topics: DEFAULT_TERMS_TOPICS,
            });
        } finally {
            setIsPageLoading(false);
        }
    }, [vendorId]);

    useEffect(() => {
        fetchPageContent();
    }, [fetchPageContent]);

    return {
        isPageLoading,
        pageContent,
        themeConfig,
    };
};

function Tearms(props) {
    const templateId = useCurrentShopThemeId();
    const templateName = getTemplateName(templateId);
    const SelectedComponent = components[templateName] || components.default;
    const controllerProps = useTermsController();

    return SelectedComponent ? <SelectedComponent {...props} {...controllerProps} /> : null;
}

export const Terms = Tearms;
export default Tearms;
