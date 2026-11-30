"use client";

import React, { useState, useEffect } from "react";
import PropTypes from "prop-types";
import { useSelector } from "react-redux";
import { Box, Tooltip } from "@mui/material";
import { motion, AnimatePresence } from "framer-motion";
import PromotionService from "@/service/promotion/promotionService.js";
import { useThemeConfig } from "@/context/themeHooks.js";
import { isPromotionSettingsActive, isWhatsAppSettingsActive } from "@/utils/templateApiUtils.js";
import PromotionModal from "./PromotionModal.jsx";

export const FloatingPromotionIcon = ({ selectedColorPalette }) => {
  const [config, setConfig] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [imageError, setImageError] = useState(false);

  // Get active vendor ID and promotion configuration from Redux store and theme context
  const vendorId = useSelector((state) => state.shop?.vendorId);
  const reduxPromotionSettings = useSelector((state) => state.shop?.promotionSettings);
  const reduxIsPromotionActive = useSelector((state) => state.shop?.isPromotionActive);
  const { themeConfig } = useThemeConfig();

  const promotionSettings = reduxPromotionSettings || themeConfig?.promotionSettings;
  const isPromotionActive = Boolean(
    reduxIsPromotionActive ??
    isPromotionSettingsActive(promotionSettings)
  );

  const reduxWhatsAppSettings = useSelector(
    (state) => state.shop?.whatsAppFloatingSettings
  );
  const reduxIsWhatsAppActive = useSelector(
    (state) => state.shop?.isWhatsAppActive
  );
  const whatsAppSettings = reduxWhatsAppSettings || themeConfig?.whatsAppFloatingSettings;
  const isWhatsAppActive = Boolean(
    reduxIsWhatsAppActive ?? isWhatsAppSettingsActive(whatsAppSettings)
  );
  const isWhatsAppLeft = whatsAppSettings?.position === "bottom-left";

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Fetch promotion configuration only if promotion is active in page theme configuration
  useEffect(() => {
    if (!isPromotionActive) {
      setConfig(null);
      return;
    }

    let isCancelled = false;

    const fetchConfig = async () => {
      try {
        const promoConfig = await PromotionService.getPromotionConfig({
          vendor_id: vendorId,
          promotionSettings,
        });
        if (!isCancelled && promoConfig) {
          setConfig(promoConfig);
        }
      } catch (err) {
        console.warn("Could not load promotion popup config:", err);
      }
    };

    fetchConfig();

    return () => {
      isCancelled = true;
    };
  }, [vendorId, isPromotionActive, promotionSettings]);

  if (!isMounted || !isPromotionActive || !config || config.isActive === false) {
    return null;
  }

  const iconSrc = config.floatingIcon?.preview || config.floatingIcon?.url;
  if (!iconSrc && imageError) {
    return null;
  }

  const isLeft = config.floatingIcon?.position === "bottom-left";
  const tooltipText = config.content?.offerTitle || "Exclusive Promotion";

  return (
    <>
      <AnimatePresence>
        <Box
          component={motion.div}
          key="floating-promotion-trigger"
          initial={{ y: 120, opacity: 0, scale: 0.8 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: 120, opacity: 0, scale: 0.8 }}
          transition={{
            type: "spring",
            stiffness: 260,
            damping: 22,
            delay: 0.6, // Smooth entrance animation gliding up from bottom of page
          }}
          whileHover={{ scale: 1.1, y: -4 }}
          whileTap={{ scale: 0.94 }}
          sx={{
            position: "absolute",
            bottom: isWhatsAppActive && (isLeft ? isWhatsAppLeft : !isWhatsAppLeft)
              ? { xs: "62px", md: "70px" }
              : 0,
            pointerEvents: "auto",
            ...(isLeft ? { left: { xs: "20px", md: "24px" } } : { right: { xs: "20px", md: "24px" } }),
            zIndex: 1200,
            cursor: "pointer",
            outline: "none",
            userSelect: "none",
          }}
          onClick={() => setIsModalOpen(true)}
          role="button"
          tabIndex={0}
          aria-label={tooltipText}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setIsModalOpen(true);
            }
          }}
        >
          <Tooltip title={tooltipText} placement="top" arrow>
            <Box
              sx={{
                width: { xs: 58, md: 68 },
                height: { xs: 58, md: 68 },
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                filter: "drop-shadow(0 8px 18px rgba(255, 42, 104, 0.45))",
                transition: "filter 0.25s ease",
                "&:hover": {
                  filter: "drop-shadow(0 12px 24px rgba(255, 42, 104, 0.6))",
                },
              }}
            >
              <Box
                component="img"
                src={iconSrc}
                alt={tooltipText}
                onError={() => setImageError(true)}
                sx={{
                  width: "100%",
                  height: "100%",
                  objectFit: "contain",
                  display: "block",
                }}
              />
            </Box>
          </Tooltip>
        </Box>
      </AnimatePresence>

      {/* Promotion Modal Overlay */}
      <PromotionModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        config={config}
        promotionSettings={promotionSettings}
        selectedColorPalette={selectedColorPalette}
      />
    </>
  );
};

FloatingPromotionIcon.propTypes = {
  selectedColorPalette: PropTypes.object,
};

export default FloatingPromotionIcon;
