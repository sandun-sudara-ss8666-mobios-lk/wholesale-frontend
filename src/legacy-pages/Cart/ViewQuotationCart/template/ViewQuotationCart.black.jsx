import PropTypes from "prop-types";
import {Box, Button, Checkbox, Grid, Paper, Stack, Typography} from "@mui/material";
import {FileText, ShoppingCart} from "lucide-react";
import {ViewQuotationCartTemplateProps} from "../ViewQuotationCart.type.js";
import emptyCart from "../../../../assets/emptyCart.png";
import VendorCard from "../../../../components/quotation/VendorCard.jsx";
import MDatePicker from "../../../../components/textfield/MDatePicker.jsx";

const getPrimary = (themeConfig) => themeConfig?.colors?.primary?.main || "#C9A227";

const ViewQuotationCartBlack = ({
    cartProducts = [],
    cartQAllProducts = [],
    selectedItems = {},
    selectedProducts = [],
    productData = {},
    endDate,
    fileUploadLoading,
    themeConfig,
    userAllDetails,
    t,
    onSelectAll,
    onSelectProduct,
    onRemoveProduct,
    onVendorSelect,
    onCommentChange,
    onFileUpload,
    onFileRemove,
    onCopyReplyData,
    onCheckout,
    setEndDate,
    setCartProducts,
    setCartQAllProducts,
    renderRecommendedProducts,
}) => {
    const primary = getPrimary(themeConfig);
    const activeProducts = cartProducts.flatMap((group) => group.items || []).filter((item) => !item.product?.is_deleted);
    const allSelected = cartProducts.length !== 0 && activeProducts.length > 0 && activeProducts.every((item) => selectedItems[item.id]);
    const activeVendorCount = cartProducts.filter((group) => group.items?.some((item) => !item.product?.is_deleted)).length;

    return (
        <Box sx={{bgcolor: "#080808", color: "#f5efe2", minHeight: "100vh", mx: -3, px: {xs: 2, md: 4}, pb: 8}}>
            <Box
                sx={{
                    borderBottom: "1px solid rgba(255,255,255,0.1)",
                    background: "radial-gradient(circle at top, rgba(255,255,255,0.08), rgba(8,8,8,0) 48%)",
                    py: {xs: 6, md: 8},
                    textAlign: "center",
                }}
            >
                <FileText color={primary} size={34}/>
                <Typography sx={{fontFamily: "serif", fontSize: {xs: 34, md: 52}, color: primary, mt: 1.5, mb: 2}}>
                    {t?.("Request Quotation") || "Request Quotation"}
                </Typography>
                <Typography sx={{fontSize: 12, letterSpacing: "0.3em", color: "rgba(255,255,255,0.5)", textTransform: "uppercase"}}>
                    Home <Box component="span" sx={{mx: 1.5, color: `${primary}99`}}>/</Box>
                    <Box component="span" sx={{color: primary}}>Quotation Cart</Box>
                </Typography>
            </Box>

            <Box sx={{maxWidth: 1280, mx: "auto", py: {xs: 5, md: 8}}}>
                <Box
                    sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: {xs: "flex-start", md: "center"},
                        flexDirection: {xs: "column", md: "row"},
                        gap: 2,
                        border: "1px solid rgba(255,255,255,0.12)",
                        bgcolor: "rgba(255,255,255,0.04)",
                        px: 2.5,
                        py: 2,
                        mb: 2.5,
                    }}
                >
                    <Box sx={{display: "flex", alignItems: "center", gap: 1.5}}>
                        <Checkbox
                            disabled={activeProducts.length === 0}
                            checked={allSelected}
                            onChange={onSelectAll}
                            sx={{color: primary, "&.Mui-checked": {color: primary}}}
                        />
                        <Typography sx={{fontSize: 14, letterSpacing: "0.08em", color: "rgba(255,255,255,0.82)"}}>
                            {t?.("selectAll") || "Select All"} ({activeVendorCount})
                        </Typography>
                    </Box>
                    <Typography sx={{fontSize: 12, letterSpacing: "0.2em", color: primary, textTransform: "uppercase"}}>
                        {activeProducts.length} Active Items
                    </Typography>
                </Box>

                <Grid container spacing={4}>
                    <Grid item xs={12} lg={9}>
                        {cartProducts.length === 0 ? (
                            <Box sx={{textAlign: "center", py: 12, border: "1px solid rgba(255,255,255,0.12)", bgcolor: "rgba(255,255,255,0.04)"}}>
                                <ShoppingCart color={primary} size={48}/>
                                <Box component="img" src={emptyCart} alt="Empty quotation cart" sx={{width: 74, opacity: 0.8, my: 2}}/>
                                <Typography sx={{fontSize: 14, color: "rgba(255,255,255,0.55)"}}>There are no products in your quotation cart</Typography>
                            </Box>
                        ) : (
                            <Stack spacing={2.5} sx={{"& .MuiPaper-root": {bgcolor: "rgba(13,13,13,0.92)", color: "rgba(255,255,255,0.88)", borderColor: "rgba(255,255,255,0.12)"}}}>
                                {cartProducts.map((vendorGroup, index) => (
                                    <Paper key={vendorGroup.vendor?.id || index} sx={{p: 1.5, bgcolor: "rgba(13,13,13,0.92)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 0, boxShadow: "none"}}>
                                        <VendorCard
                                            vendor={vendorGroup.vendor}
                                            products={vendorGroup.items}
                                            selectedItems={selectedItems}
                                            userAllDetails={userAllDetails}
                                            toggleProduct={() => onSelectProduct(vendorGroup)}
                                            handleSelectProduct={onSelectProduct}
                                            removeProduct={onRemoveProduct}
                                            selectedProducts={selectedProducts}
                                            handleVendorSelect={onVendorSelect}
                                            handleCommentChange={onCommentChange}
                                            handleFileUpload={onFileUpload}
                                            handleFileRemove={onFileRemove}
                                            copyReplyData={onCopyReplyData}
                                            productData={productData}
                                            fileUploadLoading={fileUploadLoading}
                                            setCartProducts={setCartProducts}
                                            cartQAllProducts={cartQAllProducts}
                                            setCartQAllProducts={setCartQAllProducts}
                                        />
                                    </Paper>
                                ))}
                            </Stack>
                        )}
                    </Grid>

                    <Grid item xs={12} lg={3}>
                        <Box sx={{position: {lg: "sticky"}, top: 96, border: `1px solid ${primary}66`, bgcolor: "rgba(18,18,18,0.86)", p: 3}}>
                            <Typography sx={{fontFamily: "serif", fontSize: 25, color: primary, mb: 2.5}}>Quotation Details</Typography>
                            <MDatePicker
                                title="End Date"
                                placeholder="MM/DD/YYYY"
                                inputFormat="MM/dd/yyyy"
                                backgroundColor="rgba(255,255,255,0.08)"
                                value={endDate}
                                onChange={setEndDate}
                            />
                            <Button
                                variant="contained"
                                fullWidth
                                onClick={onCheckout}
                                sx={{mt: 2.5, borderRadius: 0, py: 1.4, bgcolor: primary, color: "#080808", fontWeight: 700, letterSpacing: "0.1em", "&:hover": {bgcolor: primary, filter: "brightness(1.08)"}}}
                            >
                                {t?.("Submit Quotation") || "Submit Quotation"}
                            </Button>
                        </Box>
                    </Grid>
                </Grid>

                <Box sx={{mt: 5, "& h1, & h2, & h3, & h4, & h5, & h6": {color: primary}}}>
                    {renderRecommendedProducts?.()}
                </Box>
            </Box>
        </Box>
    );
};

ViewQuotationCartBlack.propTypes = {
    ...ViewQuotationCartTemplateProps,
    t: PropTypes.func,
    isMobile: PropTypes.bool,
    renderRecommendedProducts: PropTypes.func,
};

export default ViewQuotationCartBlack;
