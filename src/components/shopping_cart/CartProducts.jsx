import { useShopCurrency } from "@/hooks/useShopCurrency.js";
import { useEffect, useRef, useState } from "react";
import { Box, Card, Grid, IconButton, Snackbar, Typography } from "@mui/material";
import { Trash } from "lucide-react";
import { useThemeConfig } from "../../context/themeHooks.js";
import ProductsService from "../../service/product/ProductsService.js";
import { useSelector } from "react-redux";
import { useCart } from "../../utils/CartProvider.jsx";
import { resolveMediaUrl } from "@/utils/mediaUtils.js";



function CartProducts({
    productImg,
    productTitle,
    price,
    stockCount,
    onDelete,
    initialQuantity = 1,
    id,
    variationId,
    cartDetails,
    CartDetails,
    variationName,
    minOrderQty,
    isDeleted
}) {
    const currency = useShopCurrency();
    const [quantity, setQuantity] = useState(initialQuantity);
    const [inputValue, setInputValue] = useState(initialQuantity.toString());
    const [totalPrice, setTotalPrice] = useState(price * initialQuantity);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(false);
    const { themeConfig } = useThemeConfig();
    const { user: userAllDetails } = useSelector((state) => state.user);
    const { fetchCartDetails } = useCart();

    const debounceTimer = useRef(null);

    const updateCartQuantity = async (newQuantity) => {
        if (isDeleted) return;
        try {
            setLoading(true);
            setError(null);

            await ProductsService.updateCart({
                user_id: userAllDetails?.id,
                product_id: id,
                variation_id: variationId,
                qty: newQuantity,
            });
            cartDetails();

            setSuccess(true); // Show success notification
        } catch (err) {
            console.error("Error updating cart quantity:", err.message);
            setError("Failed to update cart quantity. Please try again.");
            setTimeout(() => setError(null), 5000);
        } finally {
            setLoading(false);
        }
    };

    // Debounced update function
    const debouncedUpdate = (newQuantity) => {
        if (debounceTimer.current) {
            clearTimeout(debounceTimer.current);
        }

        debounceTimer.current = setTimeout(() => {
            updateCartQuantity(newQuantity);
        }, 500); // Wait 500ms after user stops typing
    };

    const handleIncrement = () => {
        const newQuantity = quantity + 1;
        if (newQuantity <= stockCount) {
            setQuantity(newQuantity);
            setInputValue(newQuantity.toString());
            debouncedUpdate(newQuantity);
        }
    };

    const handleDecrement = () => {
        const newQuantity = Math.max(1, quantity - 1);
        setQuantity(newQuantity);
        setInputValue(newQuantity.toString());
        debouncedUpdate(newQuantity);
    };

    const handleInputChange = (e) => {
        const value = e.target.value;

        const numericValue = parseInt(value, 10);

        // Prevent input values greater than stock count
        if (!isNaN(numericValue) && numericValue > stockCount) {
            setInputValue(stockCount.toString());
            setError("Exceeds available stock");
            // Auto-clear error after 3 seconds
            setTimeout(() => setError(null), 3000);
            return;
        }

        // Clear error when user types valid input
        if (error) {
            setError(null);
        }
        setInputValue(value); // Update input display immediately

        // Clear any existing timer
        if (debounceTimer.current) {
            clearTimeout(debounceTimer.current);
        }
    };

    const handleInputBlur = () => {
        const value = parseInt(inputValue, 10);
        let newQuantity;

        if (isNaN(value) || value < minOrderQty) {
            newQuantity = minOrderQty;
            setError(`Minimum order quantity is ${minOrderQty}`);
        } else if (value > stockCount) {
            newQuantity = stockCount;
            setError("Exceeds available stock");
        } else {
            newQuantity = value;
            setError(null); // Clear error for valid input
        }

        // Auto-clear error after 3 seconds
        setTimeout(() => setError(null), 3000);

        setQuantity(newQuantity);
        setInputValue(newQuantity.toString());
        updateCartQuantity(newQuantity);
    };

    const handleDeleteClick = () => {
        if (onDelete && id) {
            onDelete(id, variationId);
            fetchCartDetails(userAllDetails?.id);
        }
    };

    // Update total price whenever quantity changes
    useEffect(() => {
        setTotalPrice(price * quantity);
    }, [price, quantity]);

    useEffect(() => {
        return () => {
            if (debounceTimer.current) {
                clearTimeout(debounceTimer.current);
            }
        };
    }, []);

    return (
        <Box sx={{ display: "flex", alignItems: "start" }}>
            <Card
                sx={{
                    display: "flex",
                    gap: 2,
                    alignItems: "center",
                    backgroundColor: themeConfig.colors.background.paper,
                    boxShadow: "none",
                    width: "100%",
                    bgcolor: themeConfig.colors.background.neutral,
                    p: 1,
                }}
            >
                {/* Product Image */}
                <Box
                    sx={{
                        flexShrink: 0,
                        width: "70px",
                        height: "80px",
                        overflow: "hidden",
                        borderRadius: "8px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        backgroundColor: themeConfig.colors.background.neutral,
                        objectFit: "cover",
                    }}
                >
                    <img
                        src={resolveMediaUrl(productImg, "brand") || productImg}
                        alt="Product"
                        style={{ filter: isDeleted ? "grayscale(100%)" : "none" }}
                        width="100%"
                        height="100%"
                    />
                </Box>

                <Grid container>
                    <Grid item xs={12}>
                        <Typography
                            sx={{
                                color: isDeleted ? themeConfig.colors.text.disabled : themeConfig.colors.text.primary,
                                fontSize: "14px",
                                fontWeight: "500",
                            }}
                        >
                            {productTitle}
                        </Typography>

                    </Grid>

                    <Grid item xs={12}>
                        <Typography
                            sx={{
                                marginTop: "12px",
                                fontWeight: "500",
                                color: isDeleted ? themeConfig.colors.text.disabled : themeConfig.colors.primary.dark,
                                fontSize: "15px",
                            }}
                        >
                            {currency} {totalPrice.toFixed(2)}
                        </Typography>
                    </Grid>

                    <Grid item xs={12}>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                            <Box sx={{ display: "flex", flexDirection: "column" }}>
                                <Box
                                    sx={{
                                        backgroundColor: themeConfig.colors.background.neutral,
                                        color: themeConfig.colors.text.secondary,
                                        border: `solid 1.3px ${themeConfig.colors.border}`,
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "space-between",
                                        borderRadius: "4px",
                                        padding: "4px",
                                        gap: "4px",
                                    }}
                                >
                                    <Typography
                                        sx={{
                                            cursor: !isDeleted && quantity > minOrderQty ? "pointer" : "auto",
                                            fontSize: "16px",
                                            padding: "0 8px",
                                            opacity: !isDeleted && quantity > minOrderQty ? 1 : 0.5
                                        }}
                                        onClick={isDeleted || quantity <= minOrderQty ? undefined : handleDecrement}
                                    >
                                        -
                                    </Typography>
                                    <input
                                        type="number"
                                        value={inputValue}
                                        disabled={isDeleted || loading}
                                        onChange={handleInputChange}
                                        onBlur={handleInputBlur}

                                        min={minOrderQty}
                                        max={stockCount}
                                        style={{
                                            width: "40px",
                                            textAlign: "center",
                                            border: "none",
                                            backgroundColor: "transparent",
                                            outline: "none"
                                        }}
                                    />
                                    <Typography
                                        sx={{
                                            cursor: quantity < stockCount && !isDeleted ? "pointer" : "auto",
                                            userSelect: "none",
                                            fontSize: "16px",
                                            padding: "0 8px",
                                            opacity: quantity < stockCount && !isDeleted ? 1 : 0.5
                                        }}
                                        onClick={isDeleted || quantity >= stockCount ? undefined : handleIncrement}
                                    >
                                        +
                                    </Typography>
                                </Box>

                                {error && (
                                    <Typography
                                        sx={{
                                            color: themeConfig.colors.error.main,
                                            fontSize: "11px",
                                            marginTop: "4px",
                                            fontWeight: "400",
                                            lineHeight: "1.2"
                                        }}
                                    >
                                        {error}
                                    </Typography>
                                )}
                            </Box>

                            <IconButton
                                onClick={handleDeleteClick}
                                sx={{ color: themeConfig.colors.error.main, "&:hover": { backgroundColor: themeConfig.colors.error.lighter } }}
                            >
                                <Trash size={20} />
                            </IconButton>
                        </Box>
                    </Grid>
                </Grid>
            </Card>

            {/* Snackbar for Success Notification */}
            {success && (
                <Snackbar open autoHideDuration={3000} onClose={() => setSuccess(false)} message="Cart updated successfully" />
            )}
        </Box>
    );
}

export default CartProducts;
