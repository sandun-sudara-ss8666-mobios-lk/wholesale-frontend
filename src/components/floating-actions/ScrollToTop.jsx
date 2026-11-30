"use client";

import React, { useState, useEffect, useRef } from "react";
import { Box, Fab, Tooltip } from "@mui/material";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import { useSelector } from "react-redux";
import { useTheme } from "@mui/material/styles";
import { useThemeConfig } from "@/context/themeHooks.js";
import { useCurrentShopThemeId } from "@/utils/shopUtils.js";
import getTemplateName from "@/utils/getTemplateName.js";
import { isPromotionSettingsActive, isWhatsAppSettingsActive } from "@/utils/templateApiUtils.js";

/**
 * Safe Hex to RGBA conversion helper
 */
const hexToRgba = (hex, opacity) => {
    if (!hex || typeof hex !== "string" || !hex.startsWith("#")) {
        return `rgba(30, 64, 175, ${opacity})`;
    }
    const clean = hex.replace("#", "");
    let r, g, b;
    if (clean.length === 3) {
        r = parseInt(clean[0] + clean[0], 16);
        g = parseInt(clean[1] + clean[1], 16);
        b = parseInt(clean[2] + clean[2], 16);
    } else if (clean.length >= 6) {
        r = parseInt(clean.substring(0, 2), 16);
        g = parseInt(clean.substring(2, 4), 16);
        b = parseInt(clean.substring(4, 6), 16);
    } else {
        return `rgba(30, 64, 175, ${opacity})`;
    }
    return `rgba(${r}, ${g}, ${b}, ${opacity})`;
};

/**
 * ScrollToTop Component
 *
 * Professional floating back-to-top button that appears when the user scrolls down
 * and smoothly animates the window back to the top when clicked.
 *
 * Adaptive aesthetics across all store templates:
 * - Default: Vibrant primary brand color elevation with clean white icon
 * - Black: Sleek dark luxury surface with glowing primary/gold border and inverted hover effect
 * - Classic: Modern elevated button with brand shadow and smooth micro-interactions
 */
const ScrollToTop = () => {
    const [mounted, setMounted] = useState(false);
    const [isVisible, setIsVisible] = useState(false);
    const lastScrolledElementRef = useRef(null);

    const theme = useTheme();
    const { themeConfig } = useThemeConfig();
    const templateId = useCurrentShopThemeId();
    const templateName = getTemplateName(templateId); // "default" | "black" | "classic"

    // Check whether floating promotion icon is active so we adjust bottom clearance dynamically
    const reduxPromotionSettings = useSelector((state) => state.shop?.promotionSettings);
    const reduxIsPromotionActive = useSelector((state) => state.shop?.isPromotionActive);
    const promotionSettings = reduxPromotionSettings || themeConfig?.promotionSettings;
    const isPromotionActive = Boolean(
        reduxIsPromotionActive ?? isPromotionSettingsActive(promotionSettings)
    );
    const isPromotionOnRight =
        isPromotionActive &&
        promotionSettings?.floating_position !== "bottom-left" &&
        promotionSettings?.position !== "bottom-left" &&
        promotionSettings?.floatingPosition !== "bottom-left";

    // Check whether floating WhatsApp icon is active on the right
    const reduxWhatsAppSettings = useSelector((state) => state.shop?.whatsAppFloatingSettings);
    const reduxIsWhatsAppActive = useSelector((state) => state.shop?.isWhatsAppActive);
    const whatsAppSettings = reduxWhatsAppSettings || themeConfig?.whatsAppFloatingSettings;
    const isWhatsAppActive = Boolean(
        reduxIsWhatsAppActive ?? isWhatsAppSettingsActive(whatsAppSettings)
    );
    const isWhatsAppOnRight =
        isWhatsAppActive &&
        whatsAppSettings?.position !== "bottom-left";

    const getBottomOffset = () => {
        if (isPromotionOnRight && isWhatsAppOnRight) {
            return { xs: "128px", md: "148px" };
        }
        if (isPromotionOnRight || isWhatsAppOnRight) {
            return { xs: "64px", md: "72px" };
        }
        return 0;
    };

    useEffect(() => {
        setMounted(true);

        const checkScroll = (e) => {
            const target = e?.target;
            const targetScroll = (target && target.scrollTop !== undefined && target !== document) ? target.scrollTop : 0;
            if (targetScroll > 50 && target && target !== document && target !== window) {
                lastScrolledElementRef.current = target;
            }

            const pageScroll =
                window.scrollY ||
                window.pageYOffset ||
                document.documentElement.scrollTop ||
                document.body.scrollTop ||
                0;

            const maxScroll = Math.max(pageScroll, targetScroll);
            setIsVisible(maxScroll > 50);
        };

        // Initial check on mount
        checkScroll();

        // Listen for scroll events on window and document (with capture to catch any inner scrollable containers)
        window.addEventListener("scroll", checkScroll, { passive: true, capture: true });
        document.addEventListener("scroll", checkScroll, { passive: true, capture: true });

        return () => {
            window.removeEventListener("scroll", checkScroll, { capture: true });
            document.removeEventListener("scroll", checkScroll, { capture: true });
        };
    }, []);

    const handleScrollToTop = (e) => {
        if (e && e.stopPropagation) {
            e.stopPropagation();
        }

        // 1. Scroll window
        try {
            window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
        } catch {
            window.scrollTo(0, 0);
        }

        // 2. Scroll document root elements
        try {
            if (document.documentElement) {
                document.documentElement.scrollTo({ top: 0, left: 0, behavior: "smooth" });
            }
        } catch { }

        try {
            if (document.body) {
                document.body.scrollTo({ top: 0, left: 0, behavior: "smooth" });
            }
        } catch { }

        // 3. Scroll any specific element that triggered inner scroll
        try {
            if (lastScrolledElementRef.current && typeof lastScrolledElementRef.current.scrollTo === "function") {
                lastScrolledElementRef.current.scrollTo({ top: 0, left: 0, behavior: "smooth" });
            }
        } catch { }
    };

    if (!mounted) {
        return null;
    }

    // Resolve primary brand color safely
    const palette = themeConfig?.palette || themeConfig?.selectedPalette;
    const primaryColor =
        (typeof palette?.primary === "string" ? palette.primary : null) ||
        palette?.primary?.main ||
        themeConfig?.colors?.primary?.main ||
        theme?.palette?.primary?.main ||
        (templateName === "black" ? "#DFB76C" : templateName === "classic" ? "#1E40AF" : "#1976D2");

    // Dynamic styles tailored to each template
    const getTemplateStyles = () => {
        switch (templateName) {
            case "black":
                return {
                    bgcolor: "rgba(20, 20, 20, 0.94)",
                    backdropFilter: "blur(12px)",
                    color: primaryColor,
                    border: `1.5px solid ${hexToRgba(primaryColor, 0.5)}`,
                    boxShadow: `0 8px 24px -2px rgba(0, 0, 0, 0.85), 0 0 16px -2px ${hexToRgba(primaryColor, 0.28)}`,
                    "&:hover": {
                        bgcolor: primaryColor,
                        color: "#000000",
                        borderColor: primaryColor,
                        transform: "translateY(-4px) scale(1.06)",
                        boxShadow: `0 12px 28px -2px rgba(0, 0, 0, 0.9), 0 0 24px 2px ${hexToRgba(primaryColor, 0.6)}`,
                    },
                    "&:active": {
                        transform: "translateY(-1px) scale(0.96)",
                    },
                };
            case "modern":
                return {
                    bgcolor: primaryColor,
                    background: `linear-gradient(135deg, ${primaryColor} 0%, ${hexToRgba(primaryColor, 0.85)} 100%)`,
                    color: "#FFFFFF",
                    borderRadius: "16px",
                    border: "1.5px solid rgba(255, 255, 255, 0.4)",
                    boxShadow: `0 10px 25px -4px ${hexToRgba(primaryColor, 0.45)}, 0 4px 12px -2px rgba(15, 23, 42, 0.1)`,
                    "&:hover": {
                        transform: "translateY(-4px) scale(1.08)",
                        boxShadow: `0 14px 32px -3px ${hexToRgba(primaryColor, 0.6)}, 0 6px 16px -2px rgba(15, 23, 42, 0.15)`,
                    },
                    "&:active": {
                        transform: "translateY(-1px) scale(0.96)",
                    },
                };
            case "minimalist":
                return {
                    bgcolor: "#14100E",
                    color: "#FAF7F2",
                    border: `1.5px solid rgba(226, 218, 208, 0.25)`,
                    boxShadow: `0 8px 24px -2px rgba(42, 33, 27, 0.25), 0 0 16px -2px ${hexToRgba(primaryColor, 0.2)}`,
                    "&:hover": {
                        bgcolor: primaryColor,
                        color: "#FFFFFF",
                        borderColor: primaryColor,
                        transform: "translateY(-4px) scale(1.06)",
                        boxShadow: `0 12px 28px -2px rgba(42, 33, 27, 0.35)`,
                    },
                    "&:active": {
                        transform: "translateY(-1px) scale(0.96)",
                    },
                };
            case "classic":
                return {
                    bgcolor: primaryColor,
                    color: "#FFFFFF",
                    border: "1.5px solid rgba(255, 255, 255, 0.3)",
                    boxShadow: `0 8px 22px -3px ${hexToRgba(primaryColor, 0.45)}, 0 3px 10px -1px rgba(15, 23, 42, 0.14)`,
                    "&:hover": {
                        bgcolor: primaryColor,
                        filter: "brightness(0.9)",
                        transform: "translateY(-4px) scale(1.06)",
                        boxShadow: `0 12px 28px -3px ${hexToRgba(primaryColor, 0.55)}, 0 4px 14px -1px rgba(15, 23, 42, 0.2)`,
                    },
                    "&:active": {
                        transform: "translateY(-1px) scale(0.96)",
                    },
                };
            case "default":
            default:
                return {
                    bgcolor: primaryColor,
                    color: "#FFFFFF",
                    border: "1px solid rgba(255, 255, 255, 0.25)",
                    boxShadow: `0 8px 20px -2px ${hexToRgba(primaryColor, 0.42)}, 0 2px 8px -1px rgba(0, 0, 0, 0.12)`,
                    "&:hover": {
                        bgcolor: primaryColor,
                        filter: "brightness(0.9)",
                        transform: "translateY(-4px) scale(1.06)",
                        boxShadow: `0 12px 26px -2px ${hexToRgba(primaryColor, 0.52)}, 0 4px 12px -1px rgba(0, 0, 0, 0.16)`,
                    },
                    "&:active": {
                        transform: "translateY(-1px) scale(0.96)",
                    },
                };
        }
    };

    return (
        <Box
            role="presentation"
            onClick={handleScrollToTop}
            sx={{
                position: "absolute",
                // Stacks cleanly above floating WhatsApp or Promotion icons
                bottom: getBottomOffset(),
                right: { xs: "20px", md: "24px" },
                width: { xs: 58, md: 68 },
                height: { xs: 58, md: 68 },
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                zIndex: 1300,
                cursor: "pointer",
                opacity: isVisible ? 1 : 0,
                visibility: isVisible ? "visible" : "hidden",
                transform: isVisible ? "scale(1) translateY(0)" : "scale(0.7) translateY(14px)",
                pointerEvents: isVisible ? "auto" : "none",
                transition: "opacity 0.28s cubic-bezier(0.4, 0, 0.2, 1), transform 0.28s cubic-bezier(0.4, 0, 0.2, 1), visibility 0.28s, bottom 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
            }}
        >
            <Tooltip title="Back to top" arrow placement="left">
                <Fab
                    size="medium"
                    aria-label="scroll back to top"
                    sx={{
                        width: { xs: 46, md: 52 },
                        height: { xs: 46, md: 52 },
                        minHeight: "unset",
                        transition: "all 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
                        ...getTemplateStyles(),
                    }}
                >
                    <KeyboardArrowUpIcon sx={{ fontSize: { xs: 26, md: 30 } }} />
                </Fab>
            </Tooltip>
        </Box>
    );
};

export default ScrollToTop;
