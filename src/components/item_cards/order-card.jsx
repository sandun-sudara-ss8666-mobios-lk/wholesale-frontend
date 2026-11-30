import { Avatar, Box, Button, Card, Grid, IconButton, Typography } from '@mui/material';
import ShareIcon from '@mui/icons-material/Share';
import { useTheme } from '@emotion/react';
import {useThemeConfig} from "../../context/themeHooks.js";
import { Link, useParams } from "@/lib/router";
// eslint-disable-next-line react/prop-types
const OrderCard = ({ orderProducts, order_id, order_date, qty, id , shipping_method}) => {
    // Get shopSlug from localStorage or Redux (adjust as needed)
    const { shopSlug } = useParams();
    const theme = useTheme()
    const {themeConfig} = useThemeConfig()

    // console.log(order_id)
    const formatDate = (dateString) => {
        const date = new Date(dateString); // Parse the datetime string
        const year = date.getFullYear(); // Get the year
        const month = String(date.getMonth() + 1).padStart(2, '0'); // Get the month (0-based index)
        const day = String(date.getDate()).padStart(2, '0'); // Get the day

        return `${day}/${month}/${year}`; // Return in the format YYYY/MM/DD
    };

    const formatStatus = (status) => {
        return status
          .toLowerCase()
          .split("_")
          .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
          .join(" ");
      };

    const maxVisibleItems = 3;
    const extraItems = orderProducts.length - maxVisibleItems;

    return (
        <Card sx={{ border: `1px solid ${themeConfig.colors.border || '#e0e0e0'}`, width: { xs: "100%", lg: "100%" }, marginY: 1, borderRadius: "1rem", bgcolor: themeConfig.colors.background.neutral || '#f2f2f2', boxShadow: 'none' }}>

            <Grid container spacing={1} sx={{ padding: "0.5rem", height: 'auto', alignItems: 'center' }}>
                {/* Product Image */}
                <Grid item xs={12} md={4} style={{ overflowX: 'hidden', display: 'flex', padding: '20px', alignItems: 'center', flexDirection: 'column' }}>
                    <Box px={1} sx={{ width: "100%" }}>
                        <Typography textAlign="start" variant="subtitle1" color={theme.palette.primary.main} >Order # : {order_id}</Typography>
                        <Typography textAlign="start" variant="subtitle1" color={theme.palette.primary.main} >Order Date     :  {formatDate(order_date)}</Typography>
                        <Typography textAlign="start" variant="subtitle1" color={theme.palette.primary.main} >Order Type     :  {formatStatus(shipping_method)}</Typography>
                        <Typography textAlign="start" variant="h6" color={theme.palette.primary.main} >Items : {qty}</Typography>
                    </Box>
                    <Box px={1} sx={{ width: "100%", mb: 1 }}>
                        <Link to={`/account/view-order/${id}`} >
                            <Button variant="contained" sx={{ mt: 1, boxShadow: 'none' }}>
                                Order Details
                            </Button>
                        </Link>
                    </Box>
                </Grid>

                {/* Product Details */}


                {/* Quantity and Delete */}
                <Grid
                    item
                    xs={12}
                    md={8}
                    sx={{
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "flex-start",
                        alignItems: {
                            xs: "flex-start", // Align images to the start on small screens
                            md: "flex-end",   // Align images to the end on medium and larger screens
                        },
                    }}

                >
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
                        {orderProducts.slice(0, maxVisibleItems).map((item, index) => (
                            <img
                                key={index}
                                src={item?.product_thumbnail}
                                alt="Product"
                                width="100px"
                                height="100px"
                                style={{ aspectRatio: '1/1', borderRadius: '15px', objectFit: 'cover', }}
                            />
                        ))}
                        {extraItems > 0 && (
                            <Link to={`/account/view-order/${id}`} style={{ textDecoration: "none" }}>
                                <Button
                                    sx={{
                                        width: "40px",
                                        height: "40px",
                                        mt: 3,
                                        border: `2px solid ${themeConfig.colors.border || '#e0e0e0'}`,
                                        borderRadius: "10px",
                                        backgroundColor: themeConfig.colors.background.neutral || '#f0f0f0',
                                        display: "flex",
                                        justifyContent: "center",
                                        alignItems: "center",
                                        fontSize: 15,
                                        fontWeight: "bold",
                                        color: theme.palette.text.secondary,
                                    }}
                                >
                                    +{extraItems}
                                </Button>
                            </Link>
                        )}

                    </Box>
                    {/* <Box px={1} sx={{ width: "100%" }}>
                        <Typography textAlign="end" variant="subtitle1" color={theme.palette.primary.main} >Order # : {order_id}</Typography>
                        <Typography textAlign="end" variant="subtitle1" color={theme.palette.primary.main} >Order Date     :  {formatDate(order_date)}</Typography>

                        <Typography textAlign="end" variant="h6" color={theme.palette.primary.main} >Items : {qty}</Typography>
                        <Link to={`/qutation/view-order/${id}`}>
                            <Button variant="contained" fullWidth sx={{ mt: 1 }}>
                                Order Details
                            </Button>
                        </Link>
                    </Box> */}
                </Grid>

            </Grid>



        </Card>
    );
};

export default OrderCard;
