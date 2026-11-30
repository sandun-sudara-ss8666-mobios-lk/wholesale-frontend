import { useShopCurrency } from "@/hooks/useShopCurrency.js";
import React from "react";
import {
  Card,
  CardContent,
  CardMedia,
  Typography,
  Box,
} from "@mui/material";
import { useSelector } from "react-redux";
import { useThemeConfig } from "../../context/themeHooks.js";

const ProductCard = ({ productDetails, isFromViewCart }) => {
  const currency = useShopCurrency();

  const { themeConfig } = useThemeConfig();
  const reduxOrderData = useSelector((state) => state.buyNow?.orderData);
  const reduxSelectedItems = useSelector((state) => state.checkout?.selectedItems);
  const orderData = Array.isArray(productDetails)
    ? reduxOrderData
    : productDetails || reduxOrderData;
  const selectData = Array.isArray(productDetails)
    ? productDetails
    : reduxSelectedItems;
  const shouldRenderSelectedItems =
    isFromViewCart || Array.isArray(productDetails) || !orderData || orderData.price == null;
  // if (orderData == null || orderData == undefined) {
  //   selectData = useSelector((state) => state.checkout?.selectedItems);
  // }
  console.log("order data in product view11 : ", orderData);
  console.log("order data in product view22 : ", selectData);

  const combinationImagePath = `${process.env.NEXT_PUBLIC_BASE_URL}/media/${orderData?.combinationImage
    }?type=brand`;
  const SelectcombinationImagePath = `${process.env.NEXT_PUBLIC_BASE_URL}/media/${selectData?.product?.productAttributeCombination?.image
    }?type=brand`;

  const SelectshopLogo = `${process.env.NEXT_PUBLIC_BASE_URL}/media/${selectData?.product?.shop?.image
    }?type=profile`;
  console.log("select logo", SelectshopLogo);

  return (
    <Box
      sx={{
        overflowY: "auto", // Enables vertical scrolling
        maxHeight: "400px", // Adjust this value based on your card height to show 3 at a time
        p: 1,
        border: `1px solid ${themeConfig.colors.border}`,
        borderRadius: 1,
        bgcolor: themeConfig.colors.background.neutral,
      }}
    >
      <Box
        sx={{
          display: "flex",
          flexDirection: "column", // Ensures vertical alignment
        }}
      >
        {shouldRenderSelectedItems ? (
          selectData?.map((item, index) => (
            <Box key={item?.id || index} sx={{ borderRadius: "10px" }}>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "start",
                  gap: 1,
                  width: "100%",
                }}
              >
                <Card
                  key={index}
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    p: 1,
                    boxShadow: 3,
                    borderRadius: 2,
                    m: 2,
                    width: "100%",
                  }}
                >
                  {/* Product Image */}
                  <CardMedia
                    component="img"
                    sx={{ p: 2, height: "auto", width: "20%" ,  objectFit: 'cover'}}
                    image={item?.product?.productAttributeCombination?.image ? `${process.env.NEXT_PUBLIC_BASE_URL}/media/${item?.product?.productAttributeCombination?.image}?type=brand` : `${process.env.NEXT_PUBLIC_BASE_URL}/media/${item?.product?.thumbnail}?type=brand`}
                    alt="Product Image"
                  />

                  {/* Product Details */}
                  <CardContent sx={{ flex: 0.95 }}>
                    <Typography variant="subtitle1" fontWeight="bold">
                      {item?.product?.name} {item?.product?.productAttributeCombination?.variation ? `- ${item?.product?.productAttributeCombination?.variation}` : ""}
                    </Typography>

                    {/* Quantity Section */}
                    <Box display="flex" alignItems="center" mt={1}>
                      <Typography variant="body2" color="gray">
                        Qty
                      </Typography>
                      <Box
                        sx={{
                          ml: 1,
                          px: 1,
                          py: 0.5,
                          backgroundColor: themeConfig.colors.border,
                          borderRadius: "4px",
                          fontSize: "14px",
                          color: "gray",
                        }}
                      >
                        {item?.quantity}
                      </Box>
                    </Box>

                    <Box
                      sx={{
                        display: "flex",
                        gap: 3,
                        mt: "2px",
                        alignItems: { xs: "start", md: "center" },
                      }}
                    >
                      <Typography
                        variant="h6"
                        color="purple"
                        fontWeight="bold"
                        mt={1}
                      >
                        {currency}{" "}
                        {new Intl.NumberFormat("en-US", {
                          style: "decimal",
                          maximumFractionDigits: 2,
                          minimumFractionDigits: 2,
                        }).format(
                          item?.product?.productAttributeCombination?.price ||
                          item?.product?.unit_price
                        )}
                      </Typography>

                      {/* {item?.product?.productAttributeCombination?.price !==
                  item?.product?.unit_price && (
                  <Typography
                    variant="h6"
                    fontWeight="bold"
                    color={themeConfig.colors.text.disabled}
                    mt={1}
                    sx={{
                      textDecoration: "line-through",
                      whiteSpace: "nowrap",
                      display: { xs: "none", md: "block" },
                    }}
                  >
                    {currency}{" "}
                    {new Intl.NumberFormat("en-US", {
                      style: "decimal",
                      maximumFractionDigits: 2,
                      minimumFractionDigits: 2,
                    }).format(item?.product?.unit_price)}
                  </Typography>
                )} */}
                    </Box>
                  </CardContent>

                  {/* Shop Address */}
                  {/* <Box textAlign="right">
                    <Typography variant="h7" fontWeight="bold">
                      Shop Address
                    </Typography>
                    <Typography variant="body2" color="purple">
                      <a
                        href="#"
                        style={{ textDecoration: "none", color: "purple" }}
                      >
                        {item?.product?.shop?.address_line1 ? `${item?.product?.shop?.address_line1}, ` : ""}
                        {item?.product?.shop?.address_line2 ? `${item?.product?.shop?.address_line2}, ` : ""}
                        {item?.product?.shop?.city ? `${item?.product?.shop?.address_line2}` : ""}
                      </a>
                    </Typography>
                    <Typography>{item?.product?.shop?.contact}</Typography>
                    <Box display="flex" alignItems="center" justifyContent="flex-end" gap={1}>
                      <CardMedia
                        component="img"
                        sx={{ width: 35, height: 35, borderRadius: 50 }}
                        image={`${process.env.NEXT_PUBLIC_BASE_URL}/media/${item?.product?.shop?.image
                          }?type=profile`} // Replace with actual image URL
                        alt="Shop Image"
                      />
                      <Typography color="gray">
                        Seller: {item?.product?.shop?.name}
                      </Typography>
                    </Box>
                    <Typography />
                  </Box> */}
                </Card>
              </Box>
            </Box>
          ))
        ) : (
          <Card
            sx={{
              display: "flex",
              alignItems: "stretch",
              gap: 1.5,
              p: 1.25,
              boxShadow: 3,
              borderRadius: 2,
              width: "100%",
            }}
          >
            <CardMedia
              sx={{
                width: { xs: 96, sm: 112 },
                minWidth: { xs: 96, sm: 112 },
                height: { xs: 96, sm: 112 },
                borderRadius: 1.5,
                border: `1px solid ${themeConfig.colors.border}`,
                bgcolor: themeConfig.colors.background.paper,
                objectFit: "contain",
              }}
              component="img"
              image={orderData?.combinationImage ? `${process.env.NEXT_PUBLIC_BASE_URL}/media/${orderData?.combinationImage}?type=brand` : `${process.env.NEXT_PUBLIC_BASE_URL}/media/${orderData?.thumbnailImage}?type=brand`}
              alt="Product Image"
            />

            <CardContent sx={{ flex: 1, minWidth: 0, p: "2px !important" }}>
              <Typography
                sx={{
                  fontSize: { xs: 14, sm: 16 },
                  fontWeight: 700,
                  color: themeConfig.colors.text.primary,
                  lineHeight: 1.3,
                  mb: 2,
                }}
              >
                {orderData?.name}
                {orderData?.variation ? ` - ${orderData.variation}` : ""}
              </Typography>

              <Box display="flex" alignItems="center" flexWrap="wrap" gap={2}>
                <Box
                  sx={{
                    px: 1,
                    py: 0.5,
                    backgroundColor: themeConfig.colors.border,
                    borderRadius: "4px",
                    fontSize: 12,
                    color: themeConfig.colors.text.secondary,
                    fontWeight: 600,
                  }}
                >
                  Qty {orderData?.quantity}
                </Box>

                <Typography
                  sx={{
                    color: themeConfig.colors.primary.main,
                    fontSize: 16,
                    fontWeight: 700,
                  }}
                >
                  {currency}{" "}
                  {new Intl.NumberFormat("en-US", {
                    style: "decimal",
                    maximumFractionDigits: 2,
                    minimumFractionDigits: 2,
                  }).format(orderData?.price)}
                </Typography>

                {orderData?.price !== orderData?.unitPrice && (
                  <Typography
                    sx={{
                      color: themeConfig.colors.text.disabled,
                      fontSize: 13,
                      fontWeight: 600,
                      textDecoration: "line-through",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {currency}{" "}
                    {new Intl.NumberFormat("en-US", {
                      style: "decimal",
                      maximumFractionDigits: 2,
                      minimumFractionDigits: 2,
                    }).format(orderData?.unitPrice)}
                  </Typography>
                )}
              </Box>
            </CardContent>
          </Card>
        )}
      </Box>
    </Box>
  );
};

export default ProductCard;
