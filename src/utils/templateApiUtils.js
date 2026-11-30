const EMPTY_VALUES = new Set(["", "none", "null", "undefined"]);

export const isMeaningfulValue = (value) => {
    if (value === null || value === undefined) return false;
    if (typeof value === "string") return !EMPTY_VALUES.has(value.trim().toLowerCase());
    return true;
};

export const parseMaybeJson = (value) => {
    if (typeof value !== "string") return value;

    const trimmed = value.trim();
    if (!trimmed || !["{", "["].includes(trimmed[0])) return value;

    try {
        return JSON.parse(trimmed);
    } catch {
        return value;
    }
};

export const getTemplatePage = (response) => {
    const parsed = parseMaybeJson(response);
    if (!parsed) return {};

    const axiosBody = parseMaybeJson(parsed?.data);

    if (axiosBody?.data?.components || axiosBody?.data?.template || axiosBody?.data?.path) {
        return parseMaybeJson(axiosBody.data) || {};
    }

    if (axiosBody?.components || axiosBody?.template || axiosBody?.path) {
        return axiosBody;
    }

    if (parsed?.components || parsed?.template || parsed?.path) {
        return parsed;
    }

    return axiosBody || parsed;
};

export const getTemplateComponents = (response) => {
    const page = getTemplatePage(response);
    return Array.isArray(page?.components)
        ? page.components.map((component) => parseMaybeJson(component)).filter(Boolean)
        : [];
};

export const findTemplateComponent = (componentsOrResponse, type) => {
    const components = Array.isArray(componentsOrResponse)
        ? componentsOrResponse
        : getTemplateComponents(componentsOrResponse);
    const normalizedType = String(type).toLowerCase();

    return components.find((component) => String(component?.type || "").toLowerCase() === normalizedType) || null;
};

export const getComponentProps = (component) => parseMaybeJson(component?.props) || {};

export const getComponentSettings = (component) => parseMaybeJson(component?.settings) || {};

export const getComponentSections = (component) => {
    const sections = parseMaybeJson(component?.sections);
    return Array.isArray(sections) ? sections : [];
};

const firstMeaningful = (...values) => values.find(isMeaningfulValue);

const hasMeaningfulLogoSettings = (settings) =>
    settings &&
    typeof settings === "object" &&
    (isMeaningfulValue(settings.logo) || isMeaningfulValue(settings.shopName) || isMeaningfulValue(settings.radius) || isMeaningfulValue(settings.logoRadius) || isMeaningfulValue(settings.borderRadius));

export const getTemplateLogoSettings = (responseOrComponents) => {
    const page = Array.isArray(responseOrComponents) ? {} : getTemplatePage(responseOrComponents);
    const components = Array.isArray(responseOrComponents)
        ? responseOrComponents.map((component) => parseMaybeJson(component)).filter(Boolean)
        : getTemplateComponents(responseOrComponents);
    const headerComponent = findTemplateComponent(components, "Header");
    const headerProps = getComponentProps(headerComponent);

    return [
        components.find((component) => hasMeaningfulLogoSettings(component?.logoSettings))?.logoSettings,
        page?.logoSettings,
        headerComponent?.logoSettings,
        headerProps?.logoSettings,
        headerProps?.topBar?.logoSettings,
    ].find(hasMeaningfulLogoSettings) || null;
};

export const buildHeaderProps = (headerComponent, themeHeaderData = {}, templateLogoSettings = null) => {
    const props = getComponentProps(headerComponent);
    const settings = getComponentSettings(headerComponent);
    const topBar = props?.topBar || {};
    const logoSettings =
        templateLogoSettings ||
        headerComponent?.logoSettings ||
        props?.logoSettings ||
        topBar?.logoSettings;

    return {
        props: {
            ...props,
            logoRadius: firstMeaningful(logoSettings?.logoRadius, logoSettings?.radius, logoSettings?.borderRadius, props.logoRadius, props.radius),
            topBar: {
                ...topBar,
                logo: firstMeaningful(logoSettings?.logo, topBar.logo, topBar.logoUrl, topBar.logoImage, themeHeaderData.logo),
                logoRadius: firstMeaningful(logoSettings?.logoRadius, logoSettings?.radius, logoSettings?.borderRadius, topBar.logoRadius, topBar.radius),
                logoText: firstMeaningful(topBar.logoText, themeHeaderData.logoText),
                loginText: firstMeaningful(topBar.loginText, themeHeaderData.loginText),
                cartText: firstMeaningful(topBar.cartText, themeHeaderData.cartText),
            },
            navItems: Array.isArray(props.navItems) && props.navItems.length > 0
                ? props.navItems
                : themeHeaderData.navItems,
        },
        settings: {
            ...settings,
            showTopBar: settings.showTopBar ?? themeHeaderData.showTopBar,
            showNavigation: settings.showNavigation ?? themeHeaderData.showNavigation,
            showAllCategories: settings.showAllCategories ?? themeHeaderData.showAllCategories,
            showLogo: settings.showLogo ?? true,
            position: settings.position ?? themeHeaderData.position,
            style: settings.style ?? themeHeaderData.style,
        },
        logoSettings,
        headerData: themeHeaderData,
    };
};

export const resolveTemplateId = (...sources) => {
    for (const source of sources) {
        const page = getTemplatePage(source);
        const candidates = [
            source?.template_id,
            source?.templateId,
            source?.theme_id,
            source?.themeId,
            source?.shopThemeId,
            source?.data?.template_id,
            source?.data?.templateId,
            source?.data?.theme_id,
            source?.data?.themeId,
            source?.data?.shopThemeId,
            source?.data?.template?.id,
            page?.template_id,
            page?.templateId,
            page?.theme_id,
            page?.themeId,
            page?.shopThemeId,
            page?.template?.id,
        ];

        const resolved = candidates
            .map((value) => Number(value))
            .find((value) => Number.isFinite(value) && value > 0);

        if (resolved) return resolved;
    }

    return 1;
};

export const getTemplatePromotionSettings = (responseOrComponents) => {
    const page = Array.isArray(responseOrComponents) ? {} : getTemplatePage(responseOrComponents);
    const components = Array.isArray(responseOrComponents)
        ? responseOrComponents.map((component) => parseMaybeJson(component)).filter(Boolean)
        : getTemplateComponents(responseOrComponents);

    const promotionComponent = components.find((component) => component?.promotionSettings);
    return promotionComponent?.promotionSettings || page?.promotionSettings || null;
};

export const isPromotionSettingsActive = (promotionSettings) => {
    if (!promotionSettings) return false;
    return (
        promotionSettings.is_active === true ||
        promotionSettings.is_active === "true" ||
        promotionSettings.is_active === "Y" ||
        promotionSettings.is_active === 1
    );
};

export const getTemplateWhatsAppSettings = (responseOrComponents) => {
    const page = Array.isArray(responseOrComponents) ? {} : getTemplatePage(responseOrComponents);
    const components = Array.isArray(responseOrComponents)
        ? responseOrComponents.map((component) => parseMaybeJson(component)).filter(Boolean)
        : getTemplateComponents(responseOrComponents);

    const whatsAppComponent = components.find(
        (component) => component?.whatsAppFloatingSettings || component?.whatsappSettings
    );
    return (
        whatsAppComponent?.whatsAppFloatingSettings ||
        whatsAppComponent?.whatsappSettings ||
        page?.whatsAppFloatingSettings ||
        page?.whatsappSettings ||
        null
    );
};

export const isWhatsAppSettingsActive = (whatsAppSettings) => {
    if (!whatsAppSettings) return false;
    return (
        whatsAppSettings.is_active === true ||
        whatsAppSettings.is_active === "true" ||
        whatsAppSettings.is_active === "Y" ||
        whatsAppSettings.is_active === 1
    );
};
