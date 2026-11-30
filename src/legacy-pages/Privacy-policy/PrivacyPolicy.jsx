import { lazy, useCallback, useEffect, useState, Suspense } from "react";
import { useSelector } from "react-redux";
import PageService from "../../service/mainServices/PageService.js";
import getTemplateName from "../../utils/getTemplateName.js";
import { useCurrentShopThemeId } from "../../utils/shopUtils.js";
import { useThemeConfig } from "../../context/themeHooks.js";
import LoadingSpinner from "../../components/loading-animation/LoadingSpinner.jsx";
import {
    DEFAULT_PRIVACY_CONTENT,
    DEFAULT_PRIVACY_TOPICS,
} from "./defaultPrivacyPolicyData.js";

const components = {
    default: lazy(() => import("./template/PrivacyPolicy.default.jsx")),
    black: lazy(() => import("./template/PrivacyPolicy.black.jsx")),
    classic: lazy(() => import("./template/PrivacyPolicy.classic.jsx")),
    modern: lazy(() => import("./template/PrivacyPolicy.modern.jsx")),
    minimalist: lazy(() => import("./template/PrivacyPolicy.minimalist.jsx")),
};

const usePrivacyPolicyController = () => {
    const { themeConfig } = useThemeConfig();
    const vendorId = useSelector((state) => state.shop?.vendorId);
    const [isPageLoading, setIsPageLoading] = useState(true);
    const [pageContent, setPageContent] = useState({
        ...DEFAULT_PRIVACY_CONTENT,
        topics: DEFAULT_PRIVACY_TOPICS,
    });

    const fetchPageContent = useCallback(async () => {
        try {
            setIsPageLoading(true);
            const response = await PageService.getPageContent({
                slug: "privacy-policy",
                vendorId,
            });

            const pageComponents = Array.isArray(response)
                ? response
                : response?.components || response?.data?.components || [];

            if (pageComponents && pageComponents.length > 0) {
                const main = pageComponents.find((c) => c?.type === "Main")?.props || {};
                const topicsComponent = pageComponents.find(
                    (c) => c?.type === "Topics" || c?.type === "Sections" || c?.type === "Privacy"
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
                    ...DEFAULT_PRIVACY_CONTENT,
                    ...main,
                    topics: normalizedTopics,
                });
            } else {
                setPageContent({
                    ...DEFAULT_PRIVACY_CONTENT,
                    topics: DEFAULT_PRIVACY_TOPICS,
                });
            }
        } catch (error) {
            console.error("Privacy Policy fetch error:", error?.message);
            setPageContent({
                ...DEFAULT_PRIVACY_CONTENT,
                topics: DEFAULT_PRIVACY_TOPICS,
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

function PrivacyPolicy(props) {
    const templateId = useCurrentShopThemeId();
    const templateName = getTemplateName(templateId);
    const SelectedComponent = components[templateName] || components.default;
    const controllerProps = usePrivacyPolicyController();

    return (
        <Suspense fallback={<LoadingSpinner />}>
            <SelectedComponent {...controllerProps} {...props} />
        </Suspense>
    );
}

export default PrivacyPolicy;
