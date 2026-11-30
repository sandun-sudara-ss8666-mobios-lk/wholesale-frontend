/**
 * Theme hooks for accessing the theme context.
 * These are separated from ThemeContext.jsx to keep the provider component-only
 * and avoid react-refresh/only-export-components warnings.
 */

import { useContext } from "react";
import { ThemeContext } from "./ThemeContext";

/**
 * Hook to access the entire theme configuration.
 * Includes theme colors, fonts, UI components styling, and the active MUI theme.
 *
 * @returns {Object} Theme configuration object with muiTheme, themeConfig, etc.
 * @throws {Error} If used outside of ThemeConfigProvider
 */
export const useThemeConfig = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useThemeConfig must be used within a ThemeConfigProvider");
  }
  return context;
};

