import { cartTableSx } from "@/components/pricing/cartLayout.js";
import CartTableColumns from "@/components/pricing/CartTableColumns.jsx";
import CartConvertedHeading from "@/components/pricing/CartConvertedHeading.jsx";
import {
    Box,
    Button,
    Checkbox,
    Divider,
    Grid,
    Paper,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography,
} from "@mui/material";
import { ShoppingCart, Store, Truck } from "lucide-react";
import PropTypes from "prop-types";
import { ViewCartTemplateProps } from "../ViewCart.type.js";
import useFormatPrice from "@/hooks/useShopCurrency.js";
import emptyCart from "../../../../assets/empty-cart.png";
import { toImageSrc } from "@/utils/mediaUtils.js";
import ConfirmAddress from "../../ConfirmAddress/index.jsx";
import LoadingSpinner from "../../../../components/loading-animation/LoadingSpinner.jsx";

const getPrimary = (themeConfig) => themeConfig?.colors?.primary?.main || "#C9A227";

const DeliveryToggle = ({ deliveryType, onDeliveryTypeChange, primary }) => {
    const options = [
        { id: "pickup", label: "Pickup", Icon: Store },
        { id: "delivery", label: "Delivery", Icon: Truck },
    ];

    return (
        <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
            {options.map(({ id, label, Icon }) => {
                const active = deliveryType === id;
                return (
                    <Button
                        key={id}
                        type="button"
                        onClick={() => onDeliveryTypeChange(id)}
                        startIcon={<Icon size={15} />}
                        sx={{
                            px: 2.5,
                            py: 1,
                            borderRadius: 0,
                            border: `1px solid ${active ? primary : "rgba(255,255,255,0.16)"}`,
                            color: active ? primary : "rgba(255,255,255,0.62)",
                            bgcolor: active ? `${primary}1A` : "transparent",
                            fontSize: 11,
                            letterSpacing: "0.22em",
                            textTransform: "uppercase",
                            "&:hover": {
                                borderColor: primary,
                                color: primary,
                                bgcolor: `${primary}14`,
                            },
                        }}
                    >
                        {label}
                    </Button>
                );
            })}
        </Stack>
    );
};

const SummaryRow = ({ label, value, accent }) => (
    <Box sx={{ display: "flex", justifyContent: "space-between", gap: 2 }}>
        <Typography sx={{ fontSize: 14, color: "rgba(255,255,255,0.58)", letterSpacing: "0.08em" }}>{label}</Typography>
        <Typography sx={{ fontSize: 14, color: accent || "rgba(255,255,255,0.9)" }}>{value}</Typography>
    </Box>
);

const ViewCartBlack = ({
    pageLoading,
    pageContent,
    cartProducts = [],
    selectedProducts = [],
    isAllSelected,
    deliveryType,
    summary = {},
    themeConfig,
    isModalOpen,
    t,
    onSelectAll,
    onDeliveryTypeChange,
    onCheckout,
    onModalClose,
    renderCartRows,
    renderRecommendedProducts,
}) => {
  const formatPrice = useFormatPrice();
    const primary = getPrimary(themeConfig);
    const { subtotal = 0, tax = 0, discount = 0, total = 0 } = summary;

    if (pageLoading) return <LoadingSpinner />;

    return (
        <Box sx={{ bgcolor: "#080808", color: "#f5efe2", minHeight: "100vh", mx: -3, px: { xs: 2, md: 4 }, pb: 8 }}>
            <Box
                sx={{
                    borderBottom: "1px solid rgba(255,255,255,0.1)",
                    background: "radial-gradient(circle at top, rgba(255,255,255,0.08), rgba(8,8,8,0) 46%)",
                    py: { xs: 6, md: 8 },
                    textAlign: "center",
                }}
            >
                <Typography sx={{ fontFamily: "serif", fontSize: { xs: 36, md: 54 }, color: primary, mb: 2 }}>
                    {pageContent?.pageTitle || "Your Cart"}
                </Typography>
                <Typography sx={{ fontSize: 12, letterSpacing: "0.3em", color: "rgba(255,255,255,0.5)", textTransform: "uppercase" }}>
                    Home <Box component="span" sx={{ mx: 1.5, color: `${primary}99` }}>/</Box>
                    <Box component="span" sx={{ color: primary }}>Cart</Box>
                </Typography>
            </Box>

            <Box sx={{ maxWidth: 1280, mx: "auto", py: { xs: 5, md: 8 } }}>
                {cartProducts.length === 0 ? (
                    <Box sx={{ textAlign: "center", py: 12, border: "1px solid rgba(255,255,255,0.12)", bgcolor: "rgba(255,255,255,0.04)" }}>
                        <ShoppingCart color={primary} size={48} />
                        <Typography sx={{ fontFamily: "serif", fontSize: 28, color: primary, mt: 2, mb: 1 }}>Your cart is empty</Typography>
                        <Box component="img" src={toImageSrc(emptyCart)} alt="Empty cart" sx={{ width: 74, opacity: 0.8, mb: 1 }} />
                        <Typography sx={{ fontSize: 14, color: "rgba(255,255,255,0.55)" }}>There are no products in your shopping cart</Typography>
                    </Box>
                ) : (
                    <Grid container spacing={4}>
                        <Grid item xs={12} xl={9}>
                            <Box
                                sx={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: { xs: "flex-start", md: "center" },
                                    flexDirection: { xs: "column", md: "row" },
                                    gap: 2,
                                    border: "1px solid rgba(255,255,255,0.12)",
                                    bgcolor: "rgba(255,255,255,0.04)",
                                    px: 2.5,
                                    py: 2,
                                    mb: 2.5,
                                }}
                            >
                                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                                    <Checkbox
                                        onChange={onSelectAll}
                                        checked={Boolean(isAllSelected)}
                                        disabled={Boolean(deliveryType)}
                                        sx={{ color: primary, "&.Mui-checked": { color: primary } }}
                                    />
                                    <Typography sx={{ fontSize: 14, letterSpacing: "0.08em", color: "rgba(255,255,255,0.82)" }}>
                                        {t?.("selectAll") || "Select All"} ({selectedProducts.length}/{cartProducts.length})
                                    </Typography>
                                </Box>
                                <DeliveryToggle deliveryType={deliveryType} onDeliveryTypeChange={onDeliveryTypeChange} primary={primary} />
                            </Box>

                            <TableContainer
                                component={Paper}
                                sx={{
                                    bgcolor: "#0d0d0d",
                                    backgroundImage: "none",
                                    border: "1px solid rgba(255,255,255,0.12)",
                                    borderRadius: 0,
                                    boxShadow: "none",

                                    "& .MuiTable-root": {
                                        bgcolor: "transparent",
                                    },

                                    "& .MuiTableCell-root": {
                                        borderColor: "rgba(255,255,255,0.08)",
                                        color: "rgba(255,255,255,0.86) !important",
                                    },

                                    "& .MuiTableHead-root .MuiTableCell-root": {
                                        bgcolor: "rgba(255,255,255,0.05)",
                                        color: "#ffffff !important",
                                        fontWeight: 600,
                                    },
                                }}
                            >
                                <Table sx={cartTableSx}>
                <CartTableColumns showAction={Boolean(pageContent?.isShowDeleteButtonEachRow)} />
                                    <TableHead>
                                        <TableRow>
                                            <TableCell align="center" />
                                            <TableCell>Product</TableCell>
                                            <TableCell align="center">Original unit price</TableCell>
                                            <TableCell align="center">Quantity</TableCell>
                                            <TableCell align="center">Original subtotal</TableCell>
                                            <TableCell align="center"><CartConvertedHeading /></TableCell>
                                            {pageContent?.isShowDeleteButtonEachRow && (
                                                <TableCell sx={{align:"center"}} >Action</TableCell>
                                            )}
                                        </TableRow>
                                    </TableHead>

                                    <TableBody>
                                        {renderCartRows?.()}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </Grid>

                        <Grid item xs={12} xl={3}>
                            <Box sx={{ position: { lg: "sticky" }, top: 96, border: `1px solid ${primary}66`, bgcolor: "rgba(18,18,18,0.86)", p: 4 }}>
                                <Typography sx={{ fontFamily: "serif", fontSize: 28, color: primary, mb: 3 }}>
                                    {pageContent?.orderSummaryTitle || "Order Summary"}
                                </Typography>
                                <Stack spacing={1.8}>
                                    <SummaryRow label={pageContent?.subTotalText || "Subtotal"} value={formatPrice(subtotal)} />
                                    <SummaryRow label={t?.("tax") || "Tax"} value={formatPrice(tax)} />
                                    {pageContent.isShowDiscount && (
                                        <SummaryRow label={pageContent?.discountText || "Discount"} value={formatPrice(discount)} accent={primary} />
                                    )}
                                </Stack>
                                <Divider sx={{ my: 3, borderColor: `${primary}55` }} />
                                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", mb: 3 }}>
                                    <Typography sx={{ fontSize: 12, letterSpacing: "0.28em", color: "rgba(255,255,255,0.55)", textTransform: "uppercase" }}>
                                        {pageContent?.totalText || "Total"}
                                    </Typography>
                                    <Typography sx={{ fontFamily: "serif", fontSize: 28, color: primary }}>{formatPrice(total)}</Typography>
                                </Box>
                                <Button
                                    variant="contained"
                                    fullWidth
                                    onClick={onCheckout}
                                    sx={{
                                        borderRadius: 0,
                                        py: 1.5,
                                        bgcolor: primary,
                                        color: "#080808",
                                        fontWeight: 700,
                                        letterSpacing: "0.12em",
                                        textTransform: "uppercase",
                                        "&:hover": { bgcolor: primary, filter: "brightness(1.08)" },
                                    }}
                                >
                                    {pageContent?.payButtonText || "Place Order"}
                                </Button>
                            </Box>
                        </Grid>
                    </Grid>
                )}

                <ConfirmAddress open={isModalOpen} onClose={onModalClose} />

                <Box sx={{ mt: 5, "& h1, & h2, & h3, & h4, & h5, & h6": { color: primary } }}>
                    {renderRecommendedProducts?.()}
                </Box>
            </Box>
        </Box>
    );
};

DeliveryToggle.propTypes = {
    deliveryType: PropTypes.string,
    onDeliveryTypeChange: PropTypes.func,
    primary: PropTypes.string,
};

SummaryRow.propTypes = {
    label: PropTypes.string,
    value: PropTypes.string,
    accent: PropTypes.string,
};

ViewCartBlack.propTypes = ViewCartTemplateProps;

export default ViewCartBlack;
