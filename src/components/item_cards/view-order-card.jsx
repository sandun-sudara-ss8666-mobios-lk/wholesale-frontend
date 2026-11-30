import { useShopCurrency } from "@/hooks/useShopCurrency.js";
import { useState } from "react";
import {
  Box,
  Button,
  Card,
  Grid,
  Typography,
  Chip,
} from "@mui/material";
import { useTheme } from "@emotion/react";
import {useThemeConfig} from "../../context/themeHooks.js";
import ReviewPopup from "@/pages/Qutation/Review_Modal.jsx";
import RefundPopup from "@/pages/Qutation/Refund_Modal.jsx";

const formatStatus = (status) => {
  if (!status) return "N/A";

  return status
    .toString()
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

const ViewOrderCard = ({
  itemImage,
  item,
  order_id,
  shipping_method,
  orderProductId,
  order_date,
  qty,
  product_price,
  status,
  variation,
  product_id,
  refundRequests,
  onRefundSubmitted,
}) => {
  const currency = useShopCurrency();
  const theme = useTheme();
  const {themeConfig} = useThemeConfig();
  const [openReviewModal, setOpenReviewModal] = useState(false);
  const [openRefundModal, setOpenRefundModal] = useState(false);
  const latestRefund = refundRequests?.[0];


  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${day}/${month}/${year}`;
  };

  const statusChipColor = (() => {
    const normalizedStatus = status?.toString().toUpperCase();

    if (normalizedStatus === "DELIVERED" || normalizedStatus === "COMPLETED") {
      return "success";
    }

    if (normalizedStatus === "CANCELLED" || normalizedStatus === "REJECTED") {
      return "error";
    }

    if (normalizedStatus === "PENDING" || normalizedStatus === "PROCESSING") {
      return "warning";
    }

    return "primary";
  })();

  const orderOverviewItems = [
    {
      label: "Order Number",
      value: order_id || "N/A",
    },
    {
      label: "Order Date",
      value: order_date ? formatDate(order_date) : "N/A",
    },
    {
      label: "Order Type",
      value: formatStatus(shipping_method),
    },
    {
      label: "Order Status",
      value: formatStatus(status),
      isStatus: true,
    },
  ];

  return (
    <>
      <Card
        sx={{
          border: `1px solid ${themeConfig.colors.border}`,
          width: "100%",
          borderRadius: "1rem",
          p: "10px",
          mb: "2px",
        }}
      >
        <Box
          sx={{
            background: themeConfig.colors.background.neutral,
            border: `1px solid ${themeConfig.colors.border}`,
            borderRadius: "12px",
            p: { xs: 1.25, md: 1.5 },
            mb: 2,
          }}
        >
          <Grid container spacing={1.5}>
            {orderOverviewItems.map((detail) => (
              <Grid item xs={12} sm={6} md={3} key={detail.label}>
                <Box
                  sx={{
                    height: "100%",
                    background: themeConfig.colors.background.paper,
                    border: `1px solid ${themeConfig.colors.border}`,
                    borderRadius: "10px",
                    p: { xs: 1.25, md: 1.5 },
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "center",
                    gap: 0.5,
                  }}
                >
                  <Typography
                    variant="caption"
                    color={themeConfig.colors.text.secondary}
                    sx={{
                      fontWeight: 700,
                      letterSpacing: 0,
                      textTransform: "uppercase",
                    }}
                  >
                    {detail.label}
                  </Typography>
                  {detail.isStatus ? (
                    <Box>
                      <Chip
                        label={detail.value}
                        color={statusChipColor}
                        size="small"
                        sx={{ fontWeight: 700 }}
                      />
                    </Box>
                  ) : (
                    <Typography
                      variant="subtitle1"
                      color={theme.palette.primary.main}
                      sx={{
                        fontSize: { xs: "13px", md: "15px" },
                        fontWeight: 700,
                        lineHeight: 1.35,
                        wordBreak: "break-word",
                      }}
                    >
                      {detail.value}
                    </Typography>
                  )}
                </Box>
              </Grid>
            ))}
          </Grid>
        </Box>

        <Grid container sx={{ height: "auto" }} spacing={2}>
          <Grid item xs={4} md={2}  display="flex" justifyContent="center" alignItems="flex-start">
            <Box
              component="img"
              src={itemImage}
              alt="Product"
              sx={{
                width: { xs: "100%", md: "120px" },
                height: { xs: "auto", md: "120px" },
                maxHeight: "150px",
                objectFit: "contain",
                borderRadius: "1rem",
              }}
            />
          </Grid>

          <Grid
            item
            xs={8}
            mt={3}
            sx={{ display: { xs: "block", md: "none" } }}
          >
            <Typography
              variant="subtitle1"
              sx={{
                fontSize: { xs: "13px", md: "15px" },
                textAlign: { xs: "start", md: "end" },
              }}
              fontWeight={600}
            >
              {item} {variation ? `- ${variation}` : ""}
            </Typography>

            <Typography
              variant="subtitle1"
              sx={{
                fontSize: { xs: "13px", md: "15px" },
                textAlign: { xs: "start", md: "end" },
              }}
              fontWeight={600}
              color="textSecondary"
              mt={1}
            >
              QTY : {qty}
            </Typography>

            <Typography
              variant="subtitle1"
              sx={{
                fontSize: { xs: "18px", md: "15px" },
                textAlign: { xs: "start", md: "end" },
              }}
              fontWeight={600}
              color={theme.palette.primary.main}
              mt={1}
            >
              {currency}{" "}
              {new Intl.NumberFormat("en-US", {
                style: "decimal",
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(product_price * qty)}
              /=
            </Typography>
          </Grid>
          <Grid
            item
            xs={12}
            mt={1}
            sx={{
              display: { xs: "flex", md: "none" },
              justifyContent: "space-between",
              gap: 1,
            }}
          >
            {shipping_method === "DELIVERY" ?
              (
                status === 'DELIVERED' ?
                  (
                    <>
                      <Button
                        sx={{ mt: 1, boxShadow: "none" }}
                        fullWidth
                        variant="contained"
                        onClick={() => setOpenReviewModal(true)}
                      >
                        Review product
                      </Button>

                      {!latestRefund &&
                        <Button
                          sx={{ mt: 1, boxShadow: "none" }}
                          fullWidth
                          variant="contained"
                          onClick={() => setOpenRefundModal(true)}
                        >
                          Refund
                        </Button>
                      }
                    </>
                  ) : (
                    <Button
                      sx={{ mt: 1, boxShadow: "none" }}
                      fullWidth
                      disabled
                      variant="contained"
                    >
                      Track Package
                    </Button>
                  )
              ) : (
                <>

                  <Button
                    sx={{ mt: 1, boxShadow: "none" }}
                    fullWidth
                    variant="contained"
                    onClick={() => setOpenReviewModal(true)}
                  >
                    Review product
                  </Button>
                  {!latestRefund &&
                    <Button
                      sx={{ mt: 1, boxShadow: "none" }}
                      fullWidth
                      variant="contained"
                      onClick={() => setOpenRefundModal(true)}
                    >
                      Refund
                    </Button>}
                </>
              )
            }
          </Grid>

          <Grid item md={7} sx={{ display: { xs: "none", md: "block" } }}>
            <Typography variant="h6" fontWeight={600} mt={1}>
              {item} {variation ? `- ${variation}` : ""}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              QTY : {qty}
            </Typography>
            <Box
              sx={{
                display: "flex",
                gap: 2,
                mt: 1,
                justifyContent: "start",
                alignContent: "center",
              }}
            >
              <Typography
                variant="h5"
                color={theme.palette.primary.main}
                fontWeight={600}
                fontSize={"27px"}
              >
                {currency}{" "}
                {new Intl.NumberFormat("en-US", {
                  style: "decimal",
                  maximumFractionDigits: 2,
                  minimumFractionDigits: 2,
                }).format(product_price * qty)}
                /=
              </Typography>
            </Box>
          </Grid>
          <Grid item xs={3} sx={{ display: { xs: "none", md: "block" }, px: { md: 2 }, mt: { xs: 1, md: 0 } }}>
            {shipping_method === "DELIVERY" ?
              (
                status === 'DELIVERED' ?
                  (
                    <>
                      <Button
                        sx={{ mt: 1, boxShadow: "none" }}
                        fullWidth
                        variant="contained"
                        onClick={() => setOpenReviewModal(true)}
                      >
                        Review product
                      </Button>

                      {!latestRefund &&
                        <Button
                          sx={{ mt: 1, boxShadow: "none" }}
                          fullWidth
                          variant="contained"
                          onClick={() => setOpenRefundModal(true)}
                        >
                          Refund
                        </Button>
                      }
                    </>
                  ) : (
                    <Button
                      sx={{ mt: 1, boxShadow: "none" }}
                      fullWidth
                      disabled
                      variant="contained"
                    >
                      Track Package
                    </Button>
                  )
              ) : (
                <>
                  <Button
                    sx={{ mt: 1, boxShadow: "none" }}
                    fullWidth
                    variant="contained"
                    onClick={() => setOpenReviewModal(true)}
                  >
                    Review product
                  </Button>

                  {!latestRefund &&
                    <Button
                      sx={{ mt: 1, boxShadow: "none" }}
                      fullWidth
                      variant="contained"
                      onClick={() => setOpenRefundModal(true)}
                    >
                      Refund
                    </Button>}
                </>
              )
            }
          </Grid>
        </Grid>
      </Card>

      {/* Feedback Popup */}
      <ReviewPopup
        productID={product_id}
        open={openReviewModal}
        onClose={() => setOpenReviewModal(false)}
      />

      <RefundPopup
        productID={orderProductId}
        open={openRefundModal}
        onClose={() => setOpenRefundModal(false)}
        onRefundSubmitted={onRefundSubmitted}
      />
    </>
  );
};

export default ViewOrderCard;
