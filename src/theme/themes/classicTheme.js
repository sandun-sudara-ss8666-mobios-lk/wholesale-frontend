const classicTheme = {
  id: 3,
  name: "Classic",
  mode: "light",

  colors: {
    primary: {
      lighter: "#FFF7ED",
      light: "#FB923C",
      main: "#C2410C",
      dark: "#9A3412",
      darker: "#7C2D12",
    },
    secondary: {
      lighter: "#FFFBEB",
      light: "#FEF3C7",
      main: "#FFF7ED",
      dark: "#FDE68A",
      darker: "#F59E0B",
    },
    accent: {
      main: "#C2410C",
      light: "#EA580C",
      dark: "#9A3412",
    },
    background: {
      default: "#1E1715",
      paper: "#FFFFFF",
      neutral: "#F9FAFB",
    },
    text: {
      primary: "#1F1614",
      secondary: "#6B7280",
      disabled: "#9CA3AF",
    },
    info: {
      lighter: "#E0F2FE",
      light: "#7DD3FC",
      main: "#0284C7",
      dark: "#0369A1",
      darker: "#075985",
    },
    success: {
      lighter: "#DCFCE7",
      light: "#86EFAC",
      main: "#22C55E",
      dark: "#16A34A",
      darker: "#15803D",
    },
    warning: {
      lighter: "#FFFBEB",
      light: "#FDE68A",
      main: "#F59E0B",
      dark: "#D97706",
      darker: "#B45309",
    },
    error: {
      lighter: "#FEE2E2",
      light: "#FCA5A5",
      main: "#DC2626",
      dark: "#B91C1C",
      darker: "#991B1B",
    },
    border: "#E5E7EB",
    divider: "rgba(194, 65, 12, 0.15)",
    action: {
      active: "#C2410C",
      hover: "rgba(194, 65, 12, 0.08)",
      selected: "rgba(194, 65, 12, 0.16)",
      disabled: "rgba(107, 114, 128, 0.8)",
      disabledBackground: "rgba(107, 114, 128, 0.24)",
      focus: "rgba(194, 65, 12, 0.24)",
    },
  },

  fonts: {
    header1: {
      font: "Arial",
      size: "20px",
      color: "#C2410C",
      style: "Regular",
    },
    header2: {
      font: "Arial",
      size: "16px",
      color: "#C2410C",
      style: "Regular",
    },
    header3: {
      font: "Arial",
      size: "14px",
      color: "#C2410C",
      style: "Regular",
    },
  },

  custom: {
    navbar: {
      bg: "#FFFFFF",
      text: "#1F1614",
      active: "#C2410C",
      hover: "rgba(194, 65, 12, 0.08)",
      border: "#E5E7EB",
      height: 64,
    },
    sidebar: {
      bg: "#FFFFFF",
      text: "#4B5563",
      active: "#C2410C",
      activeBg: "rgba(255, 122, 0, 0.08)",
      border: "#E5E7EB",
      width: 260,
      collapsedWidth: 80,
    },
    card: {
      border: "rgba(0, 0, 0, 0.06)",
      shadow: "0 10px 30px rgba(0, 0, 0, 0.08)",
      bg: "#FFFFFF",
      hoverShadow: "0 20px 40px rgba(0, 0, 0, 0.12)",
      borderRadius: 16,
    },
    button: {
      primaryBg: "#C2410C",
      primaryText: "#FFFFFF",
      primaryShadow: "0 8px 16px 0 rgba(194, 65, 12, 0.28)",
      secondaryBg: "#FFF7ED",
      secondaryText: "#C2410C",
      borderRadius: 15,
    },
    shadow: {
      z1: "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
      z8: "0 8px 16px 0 rgba(0, 0, 0, 0.08)",
      z12: "0 12px 24px -4px rgba(0, 0, 0, 0.12)",
      z16: "0 16px 32px -4px rgba(0, 0, 0, 0.16)",
      z20: "0 20px 40px -4px rgba(0, 0, 0, 0.2)",
      z24: "0 24px 48px 0 rgba(0, 0, 0, 0.24)",
    },
  },
};

export default classicTheme;
