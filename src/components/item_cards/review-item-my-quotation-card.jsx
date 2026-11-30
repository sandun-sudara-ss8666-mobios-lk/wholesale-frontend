import { useState } from "react";
import { Box, Button, Card, Grid, Snackbar, Typography, } from "@mui/material";
import { useSelector } from "react-redux";
import QuotationService from "../../service/quotation/QuotationService.js";
import AttachEmailIcon from "@mui/icons-material/AttachEmail";
import LibraryAddCheckIcon from '@mui/icons-material/LibraryAddCheck';
import PropTypes from "prop-types";
import Swal from "sweetalert2";
import { Cancel } from "@mui/icons-material";
import useFormatPrice from "@/hooks/useShopCurrency.js";
import {useThemeConfig} from "../../context/themeHooks.js";
import { format } from "date-fns";

function ReviewsItem({
    // eslint-disable-next-line no-unused-vars
    product,
    item,
    productImg,
    productTitle,
    // eslint-disable-next-line no-unused-vars
    initialQuantity = 1,
    description,
    variationName,
    toggleDrawer,
    // status,
    // isVedorApproved,
    // isUesrApproved,
    userId
}) {
  const formatPrice = useFormatPrice();
    const {themeConfig} = useThemeConfig();
    const acceptedAmount = item?.purchase_price ? item.purchase_price : "0";
    const itemQuantity = item?.qty ? item.qty : "0";
    const isVedorApproved = item?.is_approved_vendor;
    const isUesrApproved = item?.is_approved_user;
    const isRejected = item?.status === "REJECTED";
    const isTaxIncluded = item?.is_tax_included;
    const unreadMsgCount = item?.unread_msg_count;
    const validityPeriod = item?.quotation_validity_period || "Not Specified";
    const payementMethod = item?.payment_method || "Not Specified";
    const shippingMethod = item?.shipping_method || "Not Specified";
    const [quotationApproved, setQuotationApproved] = useState(false)
    const [actionInProgress, setActionInProgress] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(false);
    const { user: userAllDetails } = useSelector((state) => state.user);

    const truncatedDescription =
        description.length > 120
            ? description.substring(0, 120) + ". . ."
            : description;


    console.log(truncatedDescription);
    console.log("status", isVedorApproved)
    console.log("status", status)

    const formatDate = (dateString) => {
        try {
            const date = new Date(dateString);
            if (isNaN(date.getTime())) return "Not Specified";
            return date.toISOString().split('T')[0]; // Returns YYYY-MM-DD format
        } catch (error) {
            console.error("Error formatting date:", error);
            return "N/A";
        }
    };

    const handleApproveQuotation = async () => {
        setActionInProgress(true);
        const Toast = Swal.mixin({
            toast: true,
            position: "top-end",
            showConfirmButton: false,
            timer: 3000,
            timerProgressBar: true,
            didOpen: (toast) => {
                toast.onmouseenter = Swal.stopTimer;
                toast.onmouseleave = Swal.resumeTimer;
            },
        });
        try {
            await QuotationService.quotationApprove({
                quotation_request_product_id: item.id,
                user_id: userAllDetails.id,
            });
            Toast.fire({
                icon: "success",
                title: `${productTitle} : Quotation approved successfully`,
            });
            setQuotationApproved(true);

        } catch (error) {
            console.error("Error sending message:", error);
        }
    };

    const handleRejectQuotation = async () => {
        setActionInProgress(true);
        const Toast = Swal.mixin({
            toast: true,
            position: "top-end",
            showConfirmButton: false,
            timer: 3000,
            timerProgressBar: true,
            didOpen: (toast) => {
                toast.onmouseenter = Swal.stopTimer;
                toast.onmouseleave = Swal.resumeTimer;
            },
        });
        try {
            await QuotationService.quotationReject({
                quotation_request_product_id: item.id,
                user_id: userAllDetails.id,
            });

            Toast.fire({
                icon: "success",
                title: `${productTitle} : Quotation rejected`,
            });
            setQuotationApproved(false);

        } catch (error) {
            console.error("Error rejecting quotation:", error);
            setError("Failed to reject quotation");
        }
    };

    const statusList = [
        { title: "Vendor Status ", value: isVedorApproved === "Y" ? "Accepted" : isVedorApproved === "P" ? "Pending" : "Rejected" },
        { title: "Accepted Amount", value: formatPrice(acceptedAmount) },
        { title: "Accepted Qty", value: itemQuantity },
        { title: "Total Amount", value: formatPrice(acceptedAmount * itemQuantity) },
    ];

    const statusList2 = [
        { title: "Tax", value: isTaxIncluded === 'Y' ? "Included" : isTaxIncluded === 'N' ? "Excluded" : "Not Specified" },
        { title: "Validity Period", value: validityPeriod ? formatDate(validityPeriod) : "Not Specified" },
        { title: "Payment Method", value: payementMethod ? payementMethod : "Not Specified" },
        { title: "Shipping Method", value: shippingMethod ? shippingMethod : "Not Specified" },
    ]


    return (
        <>
            <Card
                sx={{
                    gap: 2,
                    alignItems: "center",
                    backgroundColor: themeConfig.colors.background.neutral,
                    boxShadow: "none",
                    width: "100%",
                    mb: "20px",
                    height: "100%",
                }}
            >
                <Grid container px={1}>
                    {/*Product Image*/}
                    <Grid
                        item
                        xs={12}
                        sm={3}
                        md={2}
                        p={1}
                        sx={{
                            display: "flex",
                            alignItems: "flex-start",
                            justifyContent: "center",
                        }}
                    >
                        <img
                            src={productImg}
                            alt="Product"
                            width={"150px"}
                            height={"150px"}
                            style={{ borderRadius: "1rem", objectFit: "cover" }}
                        />
                    </Grid>
                    <Grid item xs={12} sm={9} md={10} sx={{ flexGrow: 1, p: 2 }}>
                        <Grid container>
                            {/* Product Details */}
                            <Grid item xs={12} md={8.5}>

                                <Typography
                                    sx={{
                                        color: themeConfig.colors.text.primary,
                                        lineHeight: "17px",
                                        fontSize: "14px",
                                        fontWeight: "500",
                                    }}
                                >
                                    {productTitle} {variationName ? `- ${variationName}` : null}
                                </Typography>


                                <Typography variant="body2" color="textSecondary" mt={1} mr={1}>
                                    {truncatedDescription}
                                </Typography>
                            </Grid>
                            {/* Action Buttons*/}
                            <Grid item xs={12} md={3.5} sx={{
                                display: 'flex',
                                justifyContent: 'center',
                                alignItems: 'center',
                                flexDirection: { xs: 'column', sm: 'column', md: 'column' },
                                gap: 1
                            }}>
                                <Box sx={{ position: 'relative', display: 'flex', width: '100%' }}>

                                    <Button
                                        variant="contained"
                                        fullWidth
                                        onClick={toggleDrawer}
                                        sx={{ boxShadow: 5, fontSize: 13 }}
                                    >
                                        Vendor Chat <AttachEmailIcon sx={{ ml: 1 }} />
                                    </Button>
                                    {unreadMsgCount > 0 && (
                                        <Box
                                            sx={{
                                                position: 'inherit',
                                                top: -10,
                                                right: 10,
                                                width: 30,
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
                                            {unreadMsgCount}
                                        </Box>
                                    )}
                                </Box>

                                <Grid item sx={{ width: '100%' }}>
                                    {(isVedorApproved === 'Y' && isUesrApproved === 'P') ? (
                                        <Box sx={{
                                            display: 'flex',
                                            flexDirection: 'row',
                                            gap: 1,
                                            mt: 1,
                                        }}>
                                            <Button
                                                onClick={handleApproveQuotation}
                                                variant="outlined"
                                                fullWidth
                                                disabled={actionInProgress}
                                            >
                                                Approve <LibraryAddCheckIcon sx={{ ml: 1 }} />
                                            </Button>
                                            <Button
                                                onClick={handleRejectQuotation}
                                                variant="outlined"
                                                fullWidth
                                                color="error"
                                                disabled={actionInProgress}
                                            >
                                                Reject <Cancel sx={{ ml: 1 }} />
                                            </Button>
                                        </Box>
                                    ) : (
                                        <Box sx={{
                                            display: 'flex',
                                            flexDirection: 'row',
                                            gap: 1,
                                            mt: 1,
                                        }}>
                                            <Button
                                                variant="outlined"
                                                disabled
                                                fullWidth

                                            >
                                                Approve <LibraryAddCheckIcon sx={{ ml: 1 }} />
                                            </Button>
                                            <Button
                                                variant="outlined"
                                                disabled
                                                fullWidth
                                            >
                                                Reject <Cancel sx={{ ml: 1 }} />
                                            </Button>
                                        </Box>
                                    )}
                                </Grid>
                            </Grid>
                            {/*Summery viewer*/}
                            {/* … inside ReviewsItem return, replace the Summery viewer with: */}
                            {/* … inside ReviewsItem return, replace the Summery viewer block with: */}
                            {/*Summery viewer*/}
                            <Grid item xs={12} sx={{ mt: 3 }}>
                                <Grid container spacing={2}>
                                    {statusList.map((status, index) => (
                                        <Grid item key={index} xs={6} sm={6} md={3}>
                                            <Box
                                                sx={{
                                                    display: 'flex',
                                                    flexDirection: 'column',
                                                    alignItems: 'flex-start',
                                                    justifyContent: 'flex-start',
                                                    width: '100%',

                                                }}
                                            >
                                                <Typography
                                                    sx={{
                                                        fontWeight: 500,
                                                        fontSize: { xs: '12px', md: '14px' },
                                                        color: themeConfig.colors.primary.dark,
                                                        mb: 0.5,
                                                    }}
                                                >
                                                    {status.title} :
                                                </Typography>
                                                <Box
                                                    sx={{
                                                        bgcolor: themeConfig.colors.background.paper,
                                                        color: themeConfig.colors.text.primary,
                                                        px: 1.5,
                                                        py: 0.5,
                                                        borderRadius: '4px',
                                                        width: '100%',
                                                        textAlign: 'center',
                                                        border: `1px solid ${themeConfig.colors.border}`,
                                                    }}
                                                >
                                                    <Typography
                                                        variant="body2"
                                                        fontWeight={500}
                                                        color={themeConfig.colors.text.secondary}
                                                        sx={{
                                                            fontSize: { xs: '12px', md: '14px' },
                                                            wordBreak: 'break-word'
                                                        }}
                                                    >
                                                        {status.value}
                                                    </Typography>
                                                </Box>
                                            </Box>
                                        </Grid>
                                    ))}
                                </Grid>
                            </Grid>

                            <Grid item xs={12}>
                                <Grid container spacing={2}>
                                    {statusList2.map((status, index) => (
                                        <Grid item key={index} xs={6} sm={6} md={3}>
                                            <Box
                                                sx={{
                                                    display: 'flex',
                                                    flexDirection: 'column',
                                                    alignItems: 'flex-start',
                                                    justifyContent: 'flex-start',
                                                    width: '100%',
                                                    mt: 1
                                                }}
                                            >
                                                <Typography
                                                    sx={{
                                                        fontWeight: 500,
                                                        fontSize: { xs: '12px', md: '14px' },
                                                        color: themeConfig.colors.primary.dark,
                                                        mb: 0.5,
                                                        mr: 1,
                                                    }}
                                                >
                                                    {status.title}:
                                                </Typography>
                                                <Typography
                                                    variant="body2"
                                                    fontWeight={500}
                                                    color={themeConfig.colors.text.secondary}
                                                    sx={{
                                                        fontSize: { xs: '12px', md: '14px' },
                                                    }}
                                                >
                                                    {status.value}
                                                </Typography>
                                            </Box>
                                        </Grid>))}
                                </Grid>
                            </Grid>

                        </Grid>
                    </Grid>
                </Grid>

            </Card >
            {/* Snackbar for Error Handling */}
            {
                error && (
                    <Snackbar
                        open={Boolean(error)}
                        autoHideDuration={3000}
                        onClose={() => setError(null)}
                        message={error}
                    />
                )
            }

            {/* Snackbar for Success Notification */}
            {
                success && (
                    <Snackbar
                        open={success}
                        autoHideDuration={3000}
                        onClose={() => setSuccess(false)}
                        message="Quotation cart updated successfully"
                    />
                )
            }
        </>
    );
}

ReviewsItem.propTypes = {
    product: PropTypes.object,
    item: PropTypes.shape({
        id: PropTypes.number.isRequired,
        purchase_price: PropTypes.number,
        qty: PropTypes.number,
    }).isRequired,
    productImg: PropTypes.string.isRequired,
    productTitle: PropTypes.string.isRequired,
    initialQuantity: PropTypes.number,
    description: PropTypes.string.isRequired,
    variationName: PropTypes.string,
    toggleDrawer: PropTypes.func.isRequired,
    isVedorApproved: PropTypes.bool.isRequired,
    isUesrApproved: PropTypes.bool.isRequired,
    userId: PropTypes.number.isRequired,
};
export default ReviewsItem;
