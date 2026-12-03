import React from "react";
import { alpha, Box, Card, Container, Grid, Typography } from "@mui/material";
import {
  CreditCard,
  HeadsetMic,
  LocalShipping,
  Payment,
  Security,
  Star,
  Support,
  VerifiedUser,
} from "@mui/icons-material";
import { FeatureContainerTemplateProps } from "../FeatureContainer.type.js";
import { useThemeConfig } from "../../../../context/themeHooks.js";
import { resolveMediaUrl } from "../../../../utils/mediaUtils.js";

const iconMap = {
  LocalShipping,
  Security,
  Support,
  Payment,
  Star,
  HeadsetMic,
  CreditCard,
  VerifiedUser,
};

const DEFAULT_FEATURES = [
  {
    key: "fastShipping",
    title: "Fast Shipping",
    description: "Experience Lightning-Fast Shipping Of All Your Orders",
    icon: "LocalShipping",
  },
  {
    key: "qualityProducts",
    title: "Quality Products",
    description: "We Believe In Offering Nothing But The Best",
    icon: "Security",
  },
  {
    key: "onlineSupport",
    title: "Online Support",
    description: "24/7 Customer Support To Assist You",
    icon: "Support",
  },
  {
    key: "securePayment",
    title: "Secure Payment",
    description: "Safe With State-Of-The-Art Encryption As Well As Secure Payment",
    icon: "Payment",
  },
];

const FeatureContainerModern = ({ features = [] }) => {
  const { themeConfig } = useThemeConfig();
  const palette = themeConfig?.palette || themeConfig?.selectedPalette;
  const primaryColor = palette?.primary || themeConfig?.colors?.primary?.main || "#0EA5E9";
  const secondaryColor = palette?.secondary || "#38BDF8";

  const safeFeatures =
    Array.isArray(features) && features.length > 0 ? features : DEFAULT_FEATURES;
  const cols = Math.max(1, safeFeatures.length);
  const mdSpan = cols === 5 ? 2.4 : cols > 0 ? Math.max(1, 12 / cols) : 2.4;

  return (
    <Container maxWidth="xl" sx={{ my: { xs: 3, md: 4 }, px: { xs: 1.5, sm: 2, md: 3 } }}>
      <Grid container spacing={{ xs: 2, sm: 2, md: 1.5, lg: 2 }}>
        {safeFeatures.map((feat, idx) => {
          const Icon = iconMap[feat.icon] || iconMap.LocalShipping;
          const customIconSrc = feat.iconSrc
            ? resolveMediaUrl(feat.iconSrc, "icon")
            : null;

          return (
            <Grid item xs={12} sm={6} md={mdSpan} key={feat.key || idx}>
              <Card
                elevation={0}
                sx={{
                  p: { xs: 2, sm: 2, md: 1.5, lg: 2 },
                  height: "100%",
                  borderRadius: "20px",
                  background: "#FFFFFF",
                  border: "1.5px solid rgba(226, 232, 240, 0.85)",
                  boxShadow: "0 4px 20px -2px rgba(15, 23, 42, 0.04)",
                  display: "flex",
                  flexDirection: { xs: "row", sm: "row" },
                  alignItems: { xs: "center", sm: "flex-start" },
                  gap: { xs: 2, sm: 2, md: 1.25, lg: 2 },
                  transition: "all 0.35s cubic-bezier(0.16, 1, 0.3, 1)",
                  "&:hover": {
                    transform: "translateY(-4px)",
                    borderColor: alpha(primaryColor, 0.4),
                    boxShadow: `0 18px 30px -10px ${alpha(primaryColor, 0.18)}`,
                  },
                }}
              >
                {/* Modern Icon Squircle Container */}
                <Box
                  sx={{
                    width: { xs: 52, md: 44, lg: 52 },
                    height: { xs: 52, md: 44, lg: 52 },
                    borderRadius: "16px",
                    background: `linear-gradient(135deg, ${alpha(primaryColor, 0.12)} 0%, ${alpha(secondaryColor, 0.15)} 100%)`,
                    border: `1px solid ${alpha(primaryColor, 0.25)}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  {customIconSrc ? (
                    <Box
                      component="img"
                      src={customIconSrc}
                      alt={feat.title}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.style.display = "none";
                      }}
                      sx={{ width: { xs: 28, md: 24, lg: 28 }, height: { xs: 28, md: 24, lg: 28 }, objectFit: "contain" }}
                    />
                  ) : (
                    <Icon sx={{ fontSize: { xs: 26, md: 22, lg: 26 }, color: primaryColor }} />
                  )}
                </Box>

                {/* Typography Block */}
                <Box sx={{ minWidth: 0, flex: 1 }}>
                  <Typography
                    variant="subtitle1"
                    sx={{
                      fontWeight: 800,
                      color: "#0F172A",
                      fontSize: { xs: "0.89rem", md: "0.82rem", lg: "0.89rem" },
                      mb: 0.3,
                      lineHeight: 1.25,
                    }}
                  >
                    {feat.title}
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{
                      color: "#64748B",
                      fontSize: { xs: "0.78rem", md: "0.72rem", lg: "0.78rem" },
                      lineHeight: 1.4,
                    }}
                  >
                    {feat.description}
                  </Typography>
                </Box>
              </Card>
            </Grid>
          );
        })}
      </Grid>
    </Container>
  );
};

FeatureContainerModern.propTypes = FeatureContainerTemplateProps;

export default FeatureContainerModern;
