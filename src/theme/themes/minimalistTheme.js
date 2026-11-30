const minimalistTheme = {
  id: 5,
  name: "Minimalist",
  mode: "light",

  colors: {
    primary: {
      lighter: "#FAF7F2",
      light: "#E2BAA5",
      main: "#C48464",
      dark: "#A46747",
      darker: "#75452C",
    },
    secondary: {
      lighter: "#FAF7F2",
      light: "#FBF8F5",
      main: "#F6EFE9",
      dark: "#E6D6C8",
      darker: "#CBB29C",
    },
    accent: {
      main: "#2A211B",
      light: "#483930",
      dark: "#191410",
    },
    background: {
      default: "#FAF7F2",
      paper: "#FFFFFF",
      neutral: "#F6EFE9",
    },
    text: {
      primary: "#1F1B18",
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
    border: "#E2DAD0",
    divider: "rgba(196, 132, 100, 0.15)",
    action: {
      active: "#C48464",
      hover: "rgba(196, 132, 100, 0.08)",
      selected: "rgba(196, 132, 100, 0.16)",
      disabled: "rgba(107, 114, 128, 0.8)",
      disabledBackground: "rgba(107, 114, 128, 0.24)",
      focus: "rgba(196, 132, 100, 0.24)",
    },
  },

  fonts: {
    primary: "'Inter', sans-serif",
    heading: "'Playfair Display', serif, sans-serif",
    header1: {
      font: "Playfair Display",
      size: "28px",
      color: "#1F1B18",
      style: "Bold",
    },
    header2: {
      font: "Playfair Display",
      size: "22px",
      color: "#1F1B18",
      style: "SemiBold",
    },
    header3: {
      font: "Inter",
      size: "16px",
      color: "#1F1B18",
      style: "Regular",
    },
  },

  custom: {
    navbar: {
      bg: "rgba(24, 18, 15, 0.85)",
      text: "#FFFFFF",
      active: "#C48464",
      hover: "rgba(255, 255, 255, 0.08)",
      border: "rgba(255, 255, 255, 0.12)",
      height: 76,
    },
    sidebar: {
      bg: "#FFFFFF",
      text: "#4B5563",
      active: "#C48464",
      activeBg: "rgba(196, 132, 100, 0.08)",
      border: "#E2DAD0",
      width: 260,
      collapsedWidth: 80,
    },
    card: {
      border: "rgba(0, 0, 0, 0.06)",
      shadow: "0 8px 24px -4px rgba(0, 0, 0, 0.05)",
      bg: "#FFFFFF",
      hoverShadow: "0 22px 42px -10px rgba(0, 0, 0, 0.12)",
      borderRadius: 26,
    },
    button: {
      primaryBg: "#000000",
      primaryText: "#FFFFFF",
      primaryShadow: "none",
      secondaryBg: "#F6EFE9",
      secondaryText: "#2A211B",
      borderRadius: 24,
    },
    footer: {
      bg: "#14100E",
      text: "#EDE6DF",
      linkHover: "#C48464",
      border: "rgba(226, 218, 208, 0.1)",
    },
    shadow: {
      z1: "0 1px 2px 0 rgba(0, 0, 0, 0.04)",
      z8: "0 8px 16px 0 rgba(42, 33, 27, 0.06)",
      z12: "0 12px 24px -4px rgba(42, 33, 27, 0.08)",
      z16: "0 16px 32px -4px rgba(42, 33, 27, 0.10)",
      z20: "0 20px 40px -4px rgba(42, 33, 27, 0.12)",
      z24: "0 24px 48px 0 rgba(42, 33, 27, 0.16)",
    },
  },
};

export default minimalistTheme;
