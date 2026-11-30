const modernTheme = {
  id: 4,
  name: "Modern",
  mode: "light",

  colors: {
    primary: {
      lighter: "#E0F2FE",
      light: "#38BDF8",
      main: "#0EA5E9",
      dark: "#0284C7",
      darker: "#0369A1",
    },
    secondary: {
      lighter: "#F0F9FF",
      light: "#BAE6FD",
      main: "#E0F2FE",
      dark: "#7DD3FC",
      darker: "#38BDF8",
    },
    accent: {
      main: "#0369A1",
      light: "#0EA5E9",
      dark: "#0F172A",
    },
    background: {
      default: "#F8FAFC",
      paper: "#FFFFFF",
      neutral: "#F1F5F9",
    },
    text: {
      primary: "#0F172A",
      secondary: "#64748B",
      disabled: "#94A3B8",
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
      main: "#10B981",
      dark: "#059669",
      darker: "#047857",
    },
    warning: {
      lighter: "#FEF3C7",
      light: "#FCD34D",
      main: "#F59E0B",
      dark: "#D97706",
      darker: "#B45309",
    },
    error: {
      lighter: "#FFE4E6",
      light: "#FDA4AF",
      main: "#F43F5E",
      dark: "#E11D48",
      darker: "#BE123C",
    },
    border: "rgba(226, 232, 240, 0.85)",
    divider: "rgba(14, 165, 233, 0.15)",
    action: {
      active: "#0EA5E9",
      hover: "rgba(14, 165, 233, 0.08)",
      selected: "rgba(14, 165, 233, 0.16)",
      disabled: "rgba(148, 163, 184, 0.8)",
      disabledBackground: "rgba(148, 163, 184, 0.24)",
      focus: "rgba(14, 165, 233, 0.24)",
    },
  },

  fonts: {
    header1: {
      font: "Inter, Arial, sans-serif",
      size: "20px",
      color: "#0F172A",
      style: "Bold",
    },
    header2: {
      font: "Inter, Arial, sans-serif",
      size: "16px",
      color: "#0F172A",
      style: "SemiBold",
    },
    header3: {
      font: "Inter, Arial, sans-serif",
      size: "14px",
      color: "#334155",
      style: "Regular",
    },
  },

  custom: {
    navbar: {
      bg: "rgba(255, 255, 255, 0.94)",
      text: "#0F172A",
      active: "#0EA5E9",
      hover: "rgba(14, 165, 233, 0.08)",
      border: "rgba(226, 232, 240, 0.8)",
      height: 74,
    },
    sidebar: {
      bg: "#FFFFFF",
      text: "#334155",
      active: "#0EA5E9",
      activeBg: "rgba(14, 165, 233, 0.08)",
      border: "rgba(226, 232, 240, 0.8)",
      width: 280,
      collapsedWidth: 80,
    },
    card: {
      border: "1.5px solid rgba(226, 232, 240, 0.85)",
      shadow: "0 4px 20px -2px rgba(15, 23, 42, 0.05)",
      bg: "#FFFFFF",
      hoverShadow: "0 22px 35px -10px rgba(14, 165, 233, 0.2)",
      borderRadius: 22,
    },
    button: {
      primaryBg: "linear-gradient(135deg, #0EA5E9 0%, #0369A1 100%)",
      primaryText: "#FFFFFF",
      primaryShadow: "0 10px 24px -6px rgba(14, 165, 233, 0.45)",
      secondaryBg: "rgba(14, 165, 233, 0.08)",
      secondaryText: "#0EA5E9",
      borderRadius: 50,
    },
    footer: {
      bg: "linear-gradient(180deg, #0F172A 0%, #020617 100%)",
      text: "#94A3B8",
      linkHover: "#38BDF8",
    },
    shadow: {
      z1: "0 1px 2px 0 rgba(15, 23, 42, 0.05)",
      z8: "0 8px 16px 0 rgba(14, 165, 233, 0.12)",
      z12: "0 12px 24px -4px rgba(14, 165, 233, 0.15)",
      z16: "0 16px 32px -4px rgba(14, 165, 233, 0.18)",
      z20: "0 20px 40px -4px rgba(14, 165, 233, 0.22)",
      z24: "0 24px 48px 0 rgba(14, 165, 233, 0.25)",
    },
  },
};

export default modernTheme;
