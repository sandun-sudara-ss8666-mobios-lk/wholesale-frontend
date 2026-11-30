"use client";

import useFormatPrice from "@/hooks/useShopCurrency.js";
import React, { useState, useEffect, useMemo } from "react";
import PropTypes from "prop-types";
import { useSelector } from "react-redux";
import { Box, Tooltip, keyframes } from "@mui/material";
import { useLocation } from "@/lib/router";
import { useThemeConfig } from "@/context/themeHooks.js";
import { isWhatsAppSettingsActive } from "@/utils/templateApiUtils.js";
import ProductsService from "@/service/product/ProductsService.js";

// Filled green speech bubble and white handset matching the reference image.
const WHATSAPP_GREEN = "#2CB742";
const WHATSAPP_DARK_GREEN = "#128C7E";

export const WHATSAPP_SVG_ICON = `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
    <path
      fill="${WHATSAPP_GREEN}"
      d="M32.5 1C15.65 1 2 14.65 2 31.5c0 5.64 1.53 10.93 4.2 15.47L1 63l16.78-4.42A30.35 30.35 0 0 0 32.5 62C49.35 62 63 48.35 63 31.5S49.35 1 32.5 1Z"
    />
    <path
      fill="#FFFFFF"
      d="M21.6 11.2c-1.1-.4-2.3-.1-3.1.8l-3.3 3.8c-2.1 2.4-2.6 5.8-1.4 9.1 3.2 9.1 12.1 18.3 21.2 23 3.4 1.8 6.6 2.8 9.5 1.8 1.9-.7 4.3-3.2 6.2-5.8 1.1-1.5.8-3.1-.5-4.2l-5.7-4.8c-1.3-1.1-2.9-.9-4 .4l-3 3.4c-.6.7-1.4.9-2.3.4-4.1-2.2-8.6-6.5-11.4-10.8-.5-.8-.4-1.7.3-2.3l3.4-3.1c1.2-1.1 1.4-2.6.4-3.9l-4.4-5.8c-.5-.7-1.2-1.4-1.9-1.6Z"
    />
  </svg>
`)}`;

// Keep the existing export available to other components.
export const WHATSAPP_ICON_SRC = WHATSAPP_SVG_ICON;

const pulseWhatsApp = keyframes`
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-4px);
  }
`;

/**
 * Builds standard WhatsApp click-to-chat URL with pre-filled message
 */
export const buildWhatsAppUrl = (phoneNumber, product = null) => {
  if (!phoneNumber) return "";
  const cleaned = String(phoneNumber).replace(/[^0-9]/g, "");
  if (!cleaned) return "";

  let message = "Hello! I am contacting you from your online store.";
  if (product && product.name) {
    const priceText = product.price ? ` (Price: ${product.price})` : "";
    const linkText = product.url ? ` Link: ${product.url}` : "";
    message = `Hi! I'm interested in "${product.name}"${priceText}. Could you please share more details?${linkText}`;
  }

  return `https://wa.me/${cleaned}?text=${encodeURIComponent(message)}`;
};

/**
 * FloatingWhatsAppIcon Component
 *
 * Displays a floating WhatsApp chat button on the storefront.
 * Driven by `whatsAppFloatingSettings` from `template-page/view` (path: "main"):
 * {
 *   position: "bottom-right" | "bottom-left",
 *   is_active: true | false,
 *   phone_number: "94768758666",
 *   display_on_products: true | false
 * }
 */
export const FloatingWhatsAppIcon = ({ overrideSettings = null }) => {
  const formatPrice = useFormatPrice();
  const [mounted, setMounted] = useState(false);
  const [productDetails, setProductDetails] = useState(null);

  const { pathname } = useLocation();
  const { themeConfig } = useThemeConfig();

  // Retrieve settings from Redux store, themeConfig or props
  const reduxWhatsAppSettings = useSelector(
    (state) => state.shop?.whatsAppFloatingSettings
  );
  const reduxIsWhatsAppActive = useSelector(
    (state) => state.shop?.isWhatsAppActive
  );
  const vendorData = useSelector((state) => state.vendor?.vendorData);

  const whatsAppSettings = useMemo(() => {
    return (
      overrideSettings ||
      reduxWhatsAppSettings ||
      themeConfig?.whatsAppFloatingSettings ||
      null
    );
  }, [overrideSettings, reduxWhatsAppSettings, themeConfig?.whatsAppFloatingSettings]);

  const isActive = useMemo(() => {
    return Boolean(
      overrideSettings?.is_active ??
      (reduxIsWhatsAppActive || isWhatsAppSettingsActive(whatsAppSettings))
    );
  }, [overrideSettings, reduxIsWhatsAppActive, whatsAppSettings]);

  const rawPhoneNumber =
    whatsAppSettings?.phone_number ||
    vendorData?.shop?.whatsapp_number ||
    vendorData?.shop?.contact ||
    "";

  const cleanedPhone = useMemo(() => {
    return String(rawPhoneNumber || "").replace(/[^0-9]/g, "");
  }, [rawPhoneNumber]);

  // Product Page Detection
  const { isProductPage, productId } = useMemo(() => {
    if (!pathname) return { isProductPage: false, productId: null };
    const segments = pathname.split("/").filter(Boolean);
    const isProd = segments[0] === "products" && segments.length >= 3;
    return {
      isProductPage: isProd,
      productId: isProd ? segments[2] : null,
    };
  }, [pathname]);

  // Respect display_on_products configuration
  const displayOnProducts = whatsAppSettings?.display_on_products !== false;

  useEffect(() => {
    setMounted(true);
  }, []);

  // Fetch product info if on product details page to pre-fill inquiry
  useEffect(() => {
    if (!isProductPage || !productId || !displayOnProducts) {
      setProductDetails(null);
      return;
    }

    let isCancelled = false;

    const fetchCurrentProduct = async () => {
      try {
        const response = await ProductsService.getProduct({
          product_id: productId,
        });
        const productData = response?.data || response;
        if (!isCancelled && productData) {
          const unitPrice =
            productData.unit_price ||
            productData.price ||
            productData.selling_price ||
            "";
          const formattedPrice = unitPrice === "" ? "" : formatPrice(unitPrice);

          setProductDetails({
            name: productData.name || productData.title || document?.title || "",
            price: formattedPrice,
            url: typeof window !== "undefined" ? window.location.href : "",
          });
        }
      } catch {
        // Fallback to page title and URL
        if (!isCancelled && typeof document !== "undefined") {
          setProductDetails({
            name: document.title?.split("|")[0]?.trim() || "Product",
            price: "",
            url: typeof window !== "undefined" ? window.location.href : "",
          });
        }
      }
    };

    fetchCurrentProduct();

    return () => {
      isCancelled = true;
    };
  }, [isProductPage, productId, displayOnProducts, formatPrice]);

  if (!mounted) return null;

  // If not active, or phone number missing, do not render
  if (!isActive || !cleanedPhone) return null;

  // If on product page and display_on_products is disabled, do not render
  if (isProductPage && !displayOnProducts) return null;

  const position = whatsAppSettings?.position || "bottom-right";
  const isBottomLeft = position === "bottom-left";

  const handleClick = (e) => {
    e?.preventDefault?.();
    e?.stopPropagation?.();

    const activeProduct = isProductPage ? productDetails : null;
    const url = buildWhatsAppUrl(cleanedPhone, activeProduct);
    if (url && typeof window !== "undefined") {
      window.open(url, "_blank", "noopener,noreferrer");
    }
  };

  const tooltipTitle =
    isProductPage && productDetails?.name
      ? `Ask about "${productDetails.name}" on WhatsApp`
      : `Chat with us on WhatsApp (${cleanedPhone})`;

  return (
    <Box
      sx={{
        position: "absolute",
        bottom: 0,
        pointerEvents: "auto",
        ...(isBottomLeft
          ? { left: { xs: 20, md: 24 } }
          : { right: { xs: 20, md: 24 } }),
        zIndex: 1350,
      }}
    >
      <Tooltip title={tooltipTitle} arrow placement={isBottomLeft ? "right" : "left"}>
        <Box
          component="button"
          type="button"
          onClick={handleClick}
          aria-label="Chat with us on WhatsApp"
          sx={{
            width: { xs: 54, md: 60 },
            height: { xs: 54, md: 60 },
            appearance: "none",
            backgroundColor: "transparent",
            border: "none",
            borderRadius: "50%",
            boxShadow: "none",
            lineHeight: 0,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            animation: `${pulseWhatsApp} 3s infinite ease-in-out`,
            transition: "transform 0.2s ease, filter 0.2s ease",
            userSelect: "none",
            p: 0,
            "&:hover": {
              animation: "none",
              transform: "scale(1.08)",
              filter: "drop-shadow(0 4px 6px rgba(0, 0, 0, 0.18))",
            },
            "&:active": {
              animation: "none",
              transform: "scale(0.96)",
            },
            "&:focus-visible": {
              animation: "none",
              outline: `2px solid ${WHATSAPP_DARK_GREEN}`,
              outlineOffset: "4px",
            },
            "@media (prefers-reduced-motion: reduce)": {
              animation: "none",
              transition: "none",
              "&:hover, &:active": { transform: "none" },
            },
          }}
        >
          <Box
            component="img"
            src={WHATSAPP_ICON_SRC}
            alt=""
            aria-hidden="true"
            draggable={false}
            sx={{
              width: "100%",
              height: "100%",
              objectFit: "contain",
              display: "block",
              pointerEvents: "none",
              userSelect: "none",
            }}
          />
        </Box>
      </Tooltip>
    </Box>
  );
};

FloatingWhatsAppIcon.propTypes = {
  overrideSettings: PropTypes.shape({
    position: PropTypes.oneOf(["bottom-left", "bottom-right"]),
    is_active: PropTypes.oneOfType([PropTypes.bool, PropTypes.string, PropTypes.number]),
    phone_number: PropTypes.string,
    display_on_products: PropTypes.bool,
  }),
};

export default FloatingWhatsAppIcon;
