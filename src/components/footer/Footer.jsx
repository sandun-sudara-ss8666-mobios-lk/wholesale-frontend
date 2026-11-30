import { Box, Container, Stack, Typography } from "@mui/material";
import { Link } from "@/lib/router";
import { useState } from "react";
import { useCurrentShopSlug } from "../../utils/shopUtils";
import { useThemeConfig } from "../../context/themeHooks.js";

const FooterVendor = () => {
  const { themeConfig } = useThemeConfig();
  const [currentYear] = useState(new Date().getFullYear());
  const shopSlug = useCurrentShopSlug(); // Get shop slug from Redux


  return (
    <Box
      component="footer"
      sx={{
        backgroundColor: themeConfig.custom.footer.bg,
        py: { xs: 1, sm: 1.5, md: 2 }
      }}
    >
      <Container maxWidth="xl" justifyContent='center' >
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={{ xs: 1, sm: 2 }}
          sx={{
            // pt: { xs: 1.5, sm: 2 },
            pb: { xs: 0.5, sm: 0 },
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{
              textAlign: { xs: 'center', sm: 'center', md: 'left' },
              fontSize: { xs: '0.75rem', sm: '0.8rem', md: '0.875rem' },
              lineHeight: { xs: 1.2, sm: 1.3, md: 1.4 },
              mb: { xs: 1, sm: 0 }
            }}
          >
            Copyright © BB Shops.lk {currentYear}. All Rights Reserved.
          </Typography>

          <Stack
            direction={{ xs: "row", sm: "row" }}
            spacing={{ xs: 0.3, sm: 0.5, md: 0.7 }}
            alignItems="center"
            sx={{
              justifyContent: "center",
              width: { xs: "100%", sm: "auto" },
              flexWrap: "wrap"
            }}
          >
            <Link to={`/privacy-and-cookie-policy`} style={{ textDecoration: 'none', color: 'inherit' }}>
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{
                  cursor: "pointer",
                  fontSize: { xs: '0.7rem', sm: '0.75rem', md: '0.875rem' },
                  lineHeight: { xs: 1.2, sm: 1.3, md: 1.4 },
                  '&:hover': {
                    textDecoration: 'underline'
                  }
                }}
              >
                Privacy Policy
              </Typography>
            </Link>

            <Typography
              variant="body2"
              color="text.secondary"
              sx={{
                fontSize: { xs: '0.7rem', sm: '0.75rem', md: '0.875rem' },
                mx: { xs: 0.2, sm: 0.3, md: 0.5 }
              }}
            >
              |
            </Typography>

            <Link to={`/terms-and-conditions`} style={{ textDecoration: 'none', color: 'inherit' }}>
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{
                  cursor: "pointer",
                  fontSize: { xs: '0.7rem', sm: '0.75rem', md: '0.875rem' },
                  lineHeight: { xs: 1.2, sm: 1.3, md: 1.4 },
                  '&:hover': {
                    textDecoration: 'underline'
                  }
                }}
              >
                Terms & Conditions
              </Typography>
            </Link>
            {/* <img src={mastercard} alt="MasterCard" width={40} height={20} />
            <img src={americanexpress} alt="americanexpress" width={40} height={20} />
            <img src={visa} alt="visa" width={40} height={20} /> */}
          </Stack>
        </Stack>
      </Container>
    </Box>
  );
};

export default FooterVendor;
