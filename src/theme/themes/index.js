import classicTheme from "./classicTheme.js";
import darkTheme from "./darkTheme";
import defaultTheme from "./defaultTheme.js";
import minimalistTheme from "./minimalistTheme.js";
import modernTheme from "./modernTheme.js";
import getTemplateName from "../../utils/getTemplateName.js";

const themeRegistry = {
    1: defaultTheme,
    2: darkTheme,
    3: classicTheme,
    4: modernTheme,
    5: minimalistTheme,
};

export const getAllThemes = () => Object.values(themeRegistry);

export const getThemeById = (id) => {
    if (themeRegistry[id]) return themeRegistry[id];
    const templateName = getTemplateName(id);
    const byName = Object.values(themeRegistry).find(
        (t) => t.name.toLowerCase() === templateName.toLowerCase()
    );
    return byName || defaultTheme;
};

export const getThemeByName = (name) => {
    const theme = Object.values(themeRegistry).find(
        (t) => t.name.toLowerCase() === String(name || "").toLowerCase()
    );
    return theme || defaultTheme;
};

export default themeRegistry;

