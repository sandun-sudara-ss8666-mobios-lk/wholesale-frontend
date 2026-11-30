import { Box, Card, Grid, Link, Typography, Button, Badge, IconButton } from "@mui/material";
import React from "react";
import { useTheme } from "@mui/material/styles";
import { format } from "date-fns";
import { Link as RouterLink, useNavigate } from "@/lib/router";
import { Mail } from "@mui/icons-material";
import { useThemeConfig } from "../../context/themeHooks.js";
import { useCurrentShopSlug } from "../../utils/shopUtils.js";


const MyQuotationCard = ({ quotation, productImg }) => {
  const theme = useTheme();
  const { themeConfig } = useThemeConfig();
  const navigate = useNavigate();
  const shopSlug = useCurrentShopSlug();

  const formatDate = (dateString) => {
    return format(new Date(dateString), "yyyy-MM-dd");
  };

  const handleQuotationDetails = () => {
    navigate(`/account/view-quotation/${quotation.id}`, {
      state: {
        orderId: quotation.order_id,
        endDate: quotation.end_date,
      }
    });
  };

  const images = quotation?.quotationRequestsProducts?.map((img) => ({
    thumbnail_img:
      img?.productAttributeCombination === null ?
        img?.product?.thumbnail
          ? `${process.env.NEXT_PUBLIC_BASE_URL}/media/${img?.product?.thumbnail}?type=brand`
          : null
        : img?.productAttributeCombination?.image
          ? `${process.env.NEXT_PUBLIC_BASE_URL}/media/${img?.productAttributeCombination?.image}?type=brand`
          : null,
  })) || [];


  const maxVisibleItems = 4;
  const extraItems = quotation.quotationRequestsProducts.length - maxVisibleItems;

  return (
    <Card
      sx={{
        border: `1px solid ${themeConfig.colors.border}`,
        width: "100%",
        height: "100%",
        marginY: 1,
        borderRadius: "1rem",
        bgcolor: themeConfig.colors.background.neutral,
        boxShadow: "none",
        px: 1.5,
        py: 1,
      }}
    >

      <Grid container spacing={1} sx={{ height: 'auto', alignItems: 'center' }}>
        {/* Product Image */}
        <Grid item xs={12} md={6} style={{ overflowX: 'hidden', display: 'flex', padding: '10px', alignItems: 'flex-start', flexDirection: 'column' }}>
          <Box sx={{ width: "100%" }}>
            <Typography
              textAlign="start"
              variant="subtitle1"
              color={theme.palette.primary.main}
              sx={{ fontSize: { xs: "14px", md: "16px" } }}
            >
              Order : <b>{quotation.order_id}</b>
            </Typography>
            <Typography
              textAlign="start"
              variant="subtitle1"
              color={theme.palette.primary.main}
              mt={0.5}
              sx={{ fontSize: { xs: "14px", md: "16px" } }}

            >
              Order Date: <b>{formatDate(quotation.created_datetime)}</b>
            </Typography>

            {quotation.end_date && (
              <Typography
                textAlign="start"
                variant="subtitle1"
                color={theme.palette.primary.main}
                mt={0.5}
                sx={{ fontSize: { xs: "14px", md: "16px" } }}

              >
                End Date: <b>{formatDate(quotation.end_date)}</b>
              </Typography>)}


            <Typography
              textAlign="start"
              variant="subtitle1"
              color={theme.palette.primary.main}
              mt={0.5}
              sx={{ fontSize: { xs: "14px", md: "16px" } }}

            >
              Product Count: <b>{quotation.quotationRequestsProducts.length}</b>
            </Typography>

            {/* <Typography
              textAlign="start"
              variant="subtitle1"
              color={theme.palette.primary.main}
              mt={0.5}
              sx={{fontSize:{xs:"14px",md:"16px"}}}

            >
              Status: <b>{"Pending"}</b>
            </Typography> */}

            <Box sx={{ position: 'relative', display: 'flex', mt: 1 }}>
              <Button
                onClick={handleQuotationDetails}
                variant="contained"
                sx={{ boxShadow: "none", px: 2.5 }}
              >
                Quotation Details
              </Button>

              {/* Envelope badge bubble */}
              {quotation.unread_msg_count > 0 && (
                <Box
                  sx={{
                    position: 'inherit',
                    top: -10,
                    right: 10,
                    width: 26,
                    height: 22,
                    backgroundColor: themeConfig.colors.error.main,
                    borderRadius: '8px 8px 8px 2px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '14px',
                    color: themeConfig.colors.background.paper,
                    fontWeight: 'bold',
                    zIndex: 10,
                    transform: 'scale(0.9)',
                    '&::after': {
                      content: '""',
                      position: 'absolute',
                      bottom: -2,
                      left: 1,
                      width: 6,
                      height: 6,
                      backgroundColor: themeConfig.colors.error.main,
                      borderRadius: '2px',
                      transform: 'rotate(45deg)',
                    },
                  }}
                >
                  {quotation.unread_msg_count}
                </Box>
              )}
            </Box>
          </Box>
        </Grid>

        <Grid
          item
          xs={12}
          md={6}
          sx={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "flex-start",
            alignItems: {
              xs: "flex-start",
              md: "flex-end",
            },
          }}>

          <Box
            sx={{
              display: 'flex',
              gap: '10px',
              overflowX: 'auto',
              whiteSpace: 'nowrap',
              alignItems: 'start',
              // p:1
            }}
          >
            {images.slice(0, maxVisibleItems).map((item, index) => (
              <img
                key={index}
                src={item?.thumbnail_img}
                alt="qutation"
                width="100px"
                height="100px"
                style={{ aspectRatio: '1/1', borderRadius: '15px', objectFit: 'cover', }}
              />
            ))}
            {extraItems > 0 && (
              <Button
                sx={{
                  width: "40px",
                  height: "40px",
                  mt: 3,
                  border: `2px solid ${themeConfig.colors.border}`,
                  borderRadius: "10px",
                  backgroundColor: themeConfig.colors.background.neutral,
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  fontSize: 15,
                  fontWeight: "bold",
                  color: theme.palette.text.secondary,
                }}
                href={`/account/view-quotation/${quotation.id}`}
              >
                +{extraItems}
              </Button>
            )}
          </Box>
        </Grid>
      </Grid>
    </Card>
  );
};

export default MyQuotationCard;
