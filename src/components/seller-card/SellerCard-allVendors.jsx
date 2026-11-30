import React from 'react';
import { Box, Card, CardContent, Typography, Avatar, Grid, Button, useMediaQuery } from '@mui/material';
import { Star, StarBorder, Verified } from '@mui/icons-material';
import { useTheme } from '@emotion/react';
import {useThemeConfig} from "../../context/themeHooks.js";

const SellerCardAllVendors = ({ shopCoverImg, sellerProfImg, shopName, rating, shortDescripiton, reviewsCount, soldCount, productsCount, styles, verified }) => {
  // console.log('Rating received:', rating, typeof rating);

  // Format rating to 1 decimal point, handle undefined/null cases
  const numericRating = rating === undefined || rating === null ? 0 : Number(rating);
  const formattedRating = Number.isNaN(numericRating) ? "0.0" : numericRating.toFixed(1);
  const theme = useTheme();
  const {themeConfig} = useThemeConfig();
  const intRating = Math.floor(numericRating);
  const isMobile = useMediaQuery('(max-width:600px)');

  // Create array of 5 stars
  const stars = Array(5).fill(0).map((_, index) => {
    if (numericRating === 0) {
      // If no rating, show empty star
      return <StarBorder
        key={index}
        sx={{
          width: 15,
          height: 15,
          color: themeConfig.colors.text.secondary
        }}
      />;
    } else {
      // If has rating, show filled star in gray for rated stars
      return index < intRating ? (
        <Star
          key={index}
          sx={{
            width: 15,
            height: 15,
            color: themeConfig.colors.text.secondary
          }}
        />
      ) : (
        <StarBorder
          key={index}
          sx={{
            width: 15,
            height: 15,
            color: themeConfig.colors.text.secondary
          }}
        />
      );
    }
  });

  return (
    <Card
      sx={{
        width: '100%',
        height: isMobile ? 'auto' : '100%',
        borderRadius: '20px',
        boxShadow: 1,
        overflow: 'hidden',
        cursor: 'pointer',
        backgroundColor: themeConfig.colors.background.neutral,
        margin: isMobile ? 'auto' : 0,
        ...styles
      }}
    >
      {/* Banner Image */}
      <Box
        component="img"
        src={shopCoverImg}
        alt="Shop Banner"
        sx={{
          width: '100%',
          height: isMobile ? '120px' : '170px',
          objectFit: 'cover',
        }}
      />

      {/* Content Section */}
      <CardContent sx={{ position: 'relative', pt: 0 }}>
        {/* Profile Image */}
        <Avatar
          src={sellerProfImg}
          alt="Seller Profile"
          sx={{
            width: isMobile ? 60 : 80,
            height: isMobile ? 60 : 80,
            border: `3px solid ${themeConfig.colors.background.paper}`,
            position: 'absolute',
            top: isMobile ? -30 : -40,
            left: isMobile ? 12 : 16,
          }}
        />

        {/* Shop Info */}
        <Box sx={{ mt: 1, textAlign: 'left', pl: isMobile ? 7 : 12 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography variant={isMobile ? 'body1' : 'h7'} fontWeight="600"  sx={{ mb: 0 }}>
              {shopName?.toUpperCase()}
            </Typography>

            {/* Verified Badge (conditionally rendered) */}
            {verified && (
              <Box
                sx={{
                  backgroundColor: theme.palette.primary.main,
                  color: themeConfig.colors.background.paper,
                  px: 1,
                  py: "2px",
                  borderRadius: "5px",
                  fontSize: "12px",
                  fontWeight: 500,
                  display: "flex", // Align text and icon
                  alignItems: "center",
                  gap: "4px", // Small gap between text and icon
                }}
              >
                Verified <Verified sx={{ fontSize: 16 }} />
              </Box>
            )}
          </Box>

          <Typography variant="body2" color="textSecondary" textAlign={"justify"}>
            {shortDescripiton}
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.5 }}>
            {/* <Box sx={{ display: 'flex', alignItems: 'center' }}>
              {stars}
              <Typography variant="body2" color="textSecondary" sx={{ ml: 0.5 }}>
                {formattedRating}
              </Typography>
            </Box> */}
            <Typography variant="subtitle2" color="textSecondary">
              {/* | {reviewsCount || 0} Reviews | {soldCount || 0}+ Sold | {" "} */}
              {productsCount === 1 ? "1 Product" : `${productsCount || 0} Products`}
            </Typography>
          </Box>
        </Box>

        {/* Stats Section */}
        {/* <Grid container spacing={1} display={'flex'} justifyContent={'flex-end'} mt={0.5}>
          <Button variant='contained'sx={{borderRadius: "50px"}}>View</Button>
        </Grid> */}
      </CardContent>
    </Card>
  );
};

export default SellerCardAllVendors;
