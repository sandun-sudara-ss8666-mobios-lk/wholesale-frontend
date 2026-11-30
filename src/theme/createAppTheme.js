/**
 * Theme creation utility for building MUI themes from theme configs.
 *
 * Flow:
 * 1. buildMuiThemeConfig() - Creates base MUI configuration object
 * 2. createAppTheme() - Builds the final theme with custom shadows and component overrides
 *
 * The theme includes:
 * - MUI palette, typography, breakpoints, shadows
 * - Custom shadows (z1, z8, z12, etc.) for consistent elevation
 * - Component overrides (Button, Fab, Card, etc.)
 * - Custom theme tokens (colors, spacing, etc.)
 */

import { createTheme, alpha } from "@mui/material/styles";
import typography from "./typography";
import breakpoints from "./breakpoints";
import componentsOverride from "./overrides";
import { pxToRem } from "../utils/getFontValue";

function createGradient(color1, color2) {
  return `linear-gradient(to bottom, ${color1}, ${color2})`;
}

export function buildMuiThemeConfig(themeConfig, options = {}) {
  const { shadows: shadowOverrides } = options;
  const { colors, custom, mode } = themeConfig;
  const fonts = themeConfig.fonts || {};
  const fontFamily = options.fontFamily || fonts.primary || typography.fontFamily;
  const headingFontFamily = fonts.heading || fontFamily;
  const shapeRadius = parseFloat(custom?.button?.borderRadius || custom?.button?.primary?.borderRadius || 8);

  const isLight = mode !== "dark";

  const GREY = {
    0: "#FFFFFF",
    100: "#F9FAFB",
    200: "#F4F6F8",
    300: "#DFE3E8",
    400: "#C4CDD5",
    500: "#919EAB",
    600: "#637381",
    700: "#454F5B",
    800: "#212B36",
    900: "#161C24",
    500_8: alpha("#919EAB", 0.08),
    500_12: alpha("#919EAB", 0.12),
    500_16: alpha("#919EAB", 0.16),
    500_24: alpha("#919EAB", 0.24),
    500_32: alpha("#919EAB", 0.32),
    500_48: alpha("#919EAB", 0.48),
    500_56: alpha("#919EAB", 0.56),
    500_80: alpha("#919EAB", 0.8),
  };

  const PRIMARY = colors.primary || {
    lighter: "#FFEBEB",
    light: "#FF9999",
    main: "#CD1818",
    dark: "#B71515",
    darker: "#8B1010",
  };

  const SECONDARY = colors.secondary || {
    lighter: "#F2F2F2",
    light: "#84A9FF",
    main: "#3366FF",
    dark: "#1939B7",
    darker: "#091A7A",
  };

  const INFO = colors.info || {
    lighter: "#D0F2FF",
    light: "#74CAFF",
    main: "#1890FF",
    dark: "#0C53B7",
    darker: "#04297A",
  };

  const SUCCESS = colors.success || {
    lighter: "#E9FCD4",
    light: "#AAF27F",
    main: "#54D62C",
    dark: "#229A16",
    darker: "#08660D",
  };

  const WARNING = colors.warning || {
    lighter: "#FFF7CD",
    light: "#FFE16A",
    main: "#FFC107",
    dark: "#B78103",
    darker: "#7A4F01",
  };

  const ERROR = colors.error || {
    lighter: "#FFE7D9",
    light: "#FFA48D",
    main: "#FF4842",
    dark: "#B72136",
    darker: "#7A0C2E",
  };

  const GRADIENTS = custom?.gradients || {
    primary: createGradient(PRIMARY.light, PRIMARY.main),
    info: createGradient(INFO.light, INFO.main),
    success: createGradient(SUCCESS.light, SUCCESS.main),
    warning: createGradient(WARNING.light, WARNING.main),
    error: createGradient(ERROR.light, ERROR.main),
  };

  const CHART_COLORS = {
    violet: ["#826AF9", "#9E86FF", "#D0AEFF", "#F7D2FF"],
    blue: ["#2D99FF", "#83CFFF", "#A5F3FF", "#CCFAFF"],
    green: ["#2CD9C5", "#60F1C8", "#A4F7CC", "#C0F2DC"],
    yellow: ["#FFE700", "#FFEF5A", "#FFF7AE", "#FFF3D6"],
    red: ["#FF6C40", "#FF8F6D", "#FFBD98", "#FFF2D4"],
  };

  const COMMON = {
    common: { black: "#000", white: "#fff" },
    primary: { ...PRIMARY, contrastText: "#fff" },
    secondary: { ...SECONDARY, contrastText: "#fff" },
    info: { ...INFO, contrastText: "#fff" },
    success: { ...SUCCESS, contrastText: GREY[800] },
    warning: { ...WARNING, contrastText: GREY[800] },
    error: { ...ERROR, contrastText: "#fff" },
    grey: GREY,
    gradients: GRADIENTS,
    chart: CHART_COLORS,
    divider: colors.divider || GREY[500_24],
    action: {
      hover: GREY[500_8],
      selected: GREY[500_16],
      disabled: GREY[500_80],
      disabledBackground: GREY[500_24],
      focus: GREY[500_24],
      hoverOpacity: 0.08,
      disabledOpacity: 0.48,
    },
  };

  const palette = isLight
    ? {
        ...COMMON,
        mode: "light",
        text: {
          primary: colors.text?.primary || GREY[800],
          secondary: colors.text?.secondary || GREY[600],
          disabled: GREY[500],
        },
        background: {
          paper: colors.background?.paper || "#fff",
          default: colors.background?.default || "#fff",
          neutral: colors.background?.neutral || GREY[200],
        },
        action: { active: GREY[600], ...COMMON.action },
      }
    : {
        ...COMMON,
        mode: "dark",
        text: {
          primary: colors.text?.primary || "#fff",
          secondary: colors.text?.secondary || GREY[500],
          disabled: GREY[600],
        },
        background: {
          paper: colors.background?.paper || GREY[800],
          default: colors.background?.default || GREY[900],
          neutral: colors.background?.neutral || GREY[500_16],
        },
        action: { active: GREY[500], ...COMMON.action },
      };

  return {
    palette,
    typography: {
      ...typography,
      fontFamily,
      h1: {
        ...typography.h1,
        fontFamily: fonts.header1?.fontFamily || headingFontFamily,
        fontSize: fonts.header1?.fontSize ? pxToRem(parseFloat(fonts.header1.fontSize)) : typography.h1.fontSize,
        fontWeight: fonts.header1?.fontWeight || typography.h1.fontWeight,
        fontStyle: fonts.header1?.fontStyle || typography.h1.fontStyle,
        color: fonts.header1?.color,
      },
      h2: {
        ...typography.h2,
        fontFamily: fonts.header2?.fontFamily || headingFontFamily,
        fontSize: fonts.header2?.fontSize ? pxToRem(parseFloat(fonts.header2.fontSize)) : typography.h2.fontSize,
        fontWeight: fonts.header2?.fontWeight || typography.h2.fontWeight,
        fontStyle: fonts.header2?.fontStyle || typography.h2.fontStyle,
        color: fonts.header2?.color,
      },
      h3: {
        ...typography.h3,
        fontFamily: fonts.header3?.fontFamily || headingFontFamily,
        fontSize: fonts.header3?.fontSize ? pxToRem(parseFloat(fonts.header3.fontSize)) : typography.h3.fontSize,
        fontWeight: fonts.header3?.fontWeight || typography.h3.fontWeight,
        fontStyle: fonts.header3?.fontStyle || typography.h3.fontStyle,
        color: fonts.header3?.color,
      },
      h4: {
        ...typography.h4,
        fontFamily: headingFontFamily,
      },
      h5: {
        ...typography.h5,
        fontFamily: headingFontFamily,
      },
      h6: {
        ...typography.h6,
        fontFamily: headingFontFamily,
      },
      button: {
        ...typography.button,
        fontFamily,
        textTransform: custom?.button?.primary?.textTransform || custom?.button?.textTransform || typography.button.textTransform,
        fontWeight: custom?.button?.primary?.fontWeight || typography.button.fontWeight,
      },
    },
    breakpoints,
    shape: { borderRadius: Number.isFinite(shapeRadius) ? shapeRadius : 8 },
    shadows: shadowOverrides || (isLight ? createDefaultShadows(GREY[500]) : createDefaultShadows("#000000")),
  };
}

function createDefaultShadows(color) {
  const transparent1 = alpha(color, 0.2);
  const transparent2 = alpha(color, 0.14);
  const transparent3 = alpha(color, 0.12);
  return [
    "none",
    `0px 2px 1px -1px ${transparent1},0px 1px 1px 0px ${transparent2},0px 1px 3px 0px ${transparent3}`,
    `0px 3px 1px -2px ${transparent1},0px 2px 2px 0px ${transparent2},0px 1px 5px 0px ${transparent3}`,
    `0px 3px 3px -2px ${transparent1},0px 3px 4px 0px ${transparent2},0px 1px 8px 0px ${transparent3}`,
    `0px 2px 4px -1px ${transparent1},0px 4px 5px 0px ${transparent2},0px 1px 10px 0px ${transparent3}`,
    `0px 3px 5px -1px ${transparent1},0px 5px 8px 0px ${transparent2},0px 1px 14px 0px ${transparent3}`,
    `0px 3px 5px -1px ${transparent1},0px 6px 10px 0px ${transparent2},0px 1px 18px 0px ${transparent3}`,
    `0px 4px 5px -2px ${transparent1},0px 7px 10px 1px ${transparent2},0px 2px 16px 1px ${transparent3}`,
    `0px 5px 5px -3px ${transparent1},0px 8px 10px 1px ${transparent2},0px 3px 14px 2px ${transparent3}`,
    `0px 5px 6px -3px ${transparent1},0px 9px 12px 1px ${transparent2},0px 3px 16px 2px ${transparent3}`,
    `0px 6px 6px -3px ${transparent1},0px 10px 14px 1px ${transparent2},0px 4px 18px 3px ${transparent3}`,
    `0px 6px 7px -4px ${transparent1},0px 11px 15px 1px ${transparent2},0px 4px 20px 3px ${transparent3}`,
    `0px 7px 8px -4px ${transparent1},0px 12px 17px 2px ${transparent2},0px 5px 22px 4px ${transparent3}`,
    `0px 7px 8px -4px ${transparent1},0px 13px 19px 2px ${transparent2},0px 5px 24px 4px ${transparent3}`,
    `0px 7px 9px -4px ${transparent1},0px 14px 21px 2px ${transparent2},0px 5px 26px 4px ${transparent3}`,
    `0px 8px 9px -5px ${transparent1},0px 15px 22px 2px ${transparent2},0px 6px 28px 5px ${transparent3}`,
    `0px 8px 10px -5px ${transparent1},0px 16px 24px 2px ${transparent2},0px 6px 30px 5px ${transparent3}`,
    `0px 8px 11px -5px ${transparent1},0px 17px 26px 2px ${transparent2},0px 6px 32px 5px ${transparent3}`,
    `0px 9px 11px -5px ${transparent1},0px 18px 28px 2px ${transparent2},0px 7px 34px 6px ${transparent3}`,
    `0px 9px 12px -6px ${transparent1},0px 19px 29px 2px ${transparent2},0px 7px 36px 6px ${transparent3}`,
    `0px 10px 13px -6px ${transparent1},0px 20px 31px 3px ${transparent2},0px 8px 38px 7px ${transparent3}`,
    `0px 10px 13px -6px ${transparent1},0px 21px 33px 3px ${transparent2},0px 8px 40px 7px ${transparent3}`,
    `0px 10px 14px -6px ${transparent1},0px 22px 35px 3px ${transparent2},0px 8px 42px 7px ${transparent3}`,
    `0px 11px 14px -7px ${transparent1},0px 23px 36px 3px ${transparent2},0px 9px 44px 8px ${transparent3}`,
    `0px 11px 15px -7px ${transparent1},0px 24px 38px 3px ${transparent2},0px 9px 46px 8px ${transparent3}`,
  ];
}

export function createCustomShadows(themeConfig) {
  const isLight = themeConfig.mode !== "dark";
  const color = isLight ? "#919EAB" : "#000000";

  return {
    z1: `0 1px 2px 0 ${alpha(color, 0.16)}`,
    z8: `0 8px 16px 0 ${alpha(color, 0.16)}`,
    z12: `0 12px 24px -4px ${alpha(color, 0.16)}`,
    z16: `0 16px 32px -4px ${alpha(color, 0.16)}`,
    z20: `0 20px 40px -4px ${alpha(color, 0.16)}`,
    z24: `0 24px 48px 0 ${alpha(color, 0.16)}`,
    primary: `0 8px 16px 0 ${alpha(themeConfig.colors?.primary?.main || "#CD1818", 0.24)}`,
    info: `0 8px 16px 0 ${alpha("#1890FF", 0.24)}`,
    secondary: `0 8px 16px 0 ${alpha(themeConfig.colors?.secondary?.main || "#3366FF", 0.24)}`,
    success: `0 8px 16px 0 ${alpha("#54D62C", 0.24)}`,
    warning: `0 8px 16px 0 ${alpha("#FFC107", 0.24)}`,
    error: `0 8px 16px 0 ${alpha("#FF4842", 0.24)}`,
    card: themeConfig.custom?.card?.shadow || `0 0 2px 0 ${alpha(color, 0.2)}, 0 12px 24px -4px ${alpha(color, 0.12)}`,
    dialog: `-40px 40px 80px -8px ${alpha("#000", 0.24)}`,
    dropdown: `0 0 2px 0 ${alpha(color, 0.24)}, -20px 20px 40px -4px ${alpha(color, 0.24)}`,
  };
}

export function createAppTheme(themeConfig, options = {}) {
  const muiConfig = buildMuiThemeConfig(themeConfig, options);
  const theme = createTheme(muiConfig);

  // Attach computed custom data before running component overrides so
  // overrides can safely reference `theme.customShadows` and `theme.custom`.
  theme.custom = {
    ...themeConfig.custom,
  };

  // Provide computed customShadows on the theme so overrides can access
  // theme.customShadows.z8, theme.customShadows.primary, etc.
  theme.customShadows = createCustomShadows(themeConfig);

  if (componentsOverride) {
    theme.components = componentsOverride(theme);
  }

  return theme;
}

export default createAppTheme;
