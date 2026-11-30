import { createContext, useCallback, useMemo, useState } from "react";
import {StyledEngineProvider, ThemeProvider as MuiThemeProvider} from "@mui/material/styles";
import {CssBaseline} from "@mui/material";

import createAppTheme from "../theme/createAppTheme";
import {getAllThemes, getThemeById} from "../theme/themes";

// Create the theme context object
export const ThemeContext = createContext(null);

const buildThemeConfig = (theme) => {
    const safeTheme = theme || getThemeById(1);
    const buttonDefaults = safeTheme.custom?.button;

    return {
        ...safeTheme,
        mode: "light",
        brandName: safeTheme.brandName || safeTheme.shopName || safeTheme.name || "BizzBuddy",
        mainButtonColor: safeTheme.mainButtonColor || {
            background: buttonDefaults?.primaryBg || safeTheme.colors?.primary?.main || "#CD1818",
            color: buttonDefaults?.primaryText || "#FFFFFF",
            fontWeight: buttonDefaults?.primary?.fontWeight || buttonDefaults?.fontWeight || "bold",
            borderRadius: buttonDefaults?.primary?.borderRadius || buttonDefaults?.borderRadius || "4px",
            shadow: buttonDefaults?.primaryShadow || "none",
        },
    };
};

// eslint-disable-next-line react/prop-types
export const ThemeConfigProvider = ({children}) => {
    const [currentTheme, setCurrentTheme] = useState(() => getThemeById(1));
    const [themeConfig, setThemeConfigState] = useState(() => buildThemeConfig(getThemeById(1)));
    const [loading, setLoading] = useState(false);

    const setThemeConfig = useCallback((theme) => {
        const nextTheme = theme || getThemeById(1);
        setCurrentTheme(nextTheme);
        setThemeConfigState(buildThemeConfig(nextTheme));
    }, []);

    const switchTheme = useCallback((themeId) => {
        if (typeof themeId === "number") {
            const theme = getThemeById(themeId);
            setThemeConfig(theme);
        }
    }, [setThemeConfig]);

    const muiTheme = useMemo(() => createAppTheme(themeConfig), [themeConfig]);

    const contextValue = useMemo(
        () => ({
            muiTheme,
            themeConfig,
            currentTheme,
            availableThemes: getAllThemes(),

            vendorConfig: themeConfig,
            brandName: themeConfig.brandName,
            isLight: true,
            loading,
            setLoading,
            vendorId: null,

            setTheme: switchTheme,
            setThemeConfig,
        }),
        [muiTheme, themeConfig, currentTheme, switchTheme, loading, setThemeConfig]
    );


    return (
        <ThemeContext.Provider value={contextValue}>
            <StyledEngineProvider injectFirst>
                <MuiThemeProvider theme={muiTheme}>
                    <CssBaseline/>
                    {children}
                </MuiThemeProvider>
            </StyledEngineProvider>
        </ThemeContext.Provider>
    );
};
