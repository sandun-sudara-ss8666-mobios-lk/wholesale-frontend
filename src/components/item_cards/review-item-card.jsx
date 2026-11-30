import React, { useContext, useEffect, useState } from "react";
import { Box, Button, Checkbox, Chip, TableCell, TableRow, Typography, } from "@mui/material";
import ProductsService from "../../service/product/ProductsService.js";
import { useSelector } from "react-redux";
import { ProductContext } from "../../utils/ProductProvider.jsx";
import { useThemeConfig } from "../../context/themeHooks.js";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import { useTheme } from "@mui/material/styles";
import { resolveMediaUrl } from "@/utils/mediaUtils.js";
import { isItemEligibleForDeliveryType } from "@/utils/guestCart.js";

function ReviewsItem({
  product,
  productImg,
  productTitle,
  price,
  onDelete,
  initialQuantity = 1,
  id,
  variationId,
  cart_product_id,
  description,
  stockCount,
  updateSubtotal,
  variationName,
  selected,
  toggleProduct,
  isDeleted,
  showImage,
  showDeleteButtonEachRow,
  getRowPricing,
}) {
  const [quantity, setQuantity] = useState(initialQuantity);
  const rowPricing = getRowPricing(product, quantity);
  const [loading, setLoading] = useState(false);
   const { themeConfig } = useThemeConfig();
  const getPrimary = (themeConfig) => themeConfig?.colors?.primary?.main || "#C9A227";
  const primary = getPrimary(themeConfig);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const { user: userAllDetails } = useSelector((state) => state.user);
  const { setNewQuantity, deliveryType, minOrderItems, setMinOrderItems } =
    useContext(ProductContext);
  const handleMouseEnter = () => setIsHovered(true);
  const handleMouseLeave = () => setIsHovered(false);
  const theme = useTheme();

  const imageStyle = {
    transition: "transform 0.3s ease-in-out",
    transform: isHovered ? "scale(1.1)" : "scale(1)",
    borderRadius: "10px",
    width: "100%",
    height: "100%",
    objectFit: "contain",
  };

  // const removeIdFromMinOrderQty = (newQuantity) => {
  //   if (
  //     minOrderItems.includes(cart_product_id) &&
  //     newQuantity >= product?.product?.minimum_order_qty
  //   ) {
  //     const updatedMinOrderItems = minOrderItems.filter(
  //       (id) => id !== cart_product_id
  //     );
  //     setMinOrderItems(updatedMinOrderItems);
  //   } else {
  //     if (!minOrderItems.includes(cart_product_id)) {
  //       setMinOrderItems([...minOrderItems, cart_product_id]);
  //     }
  //   }
  // };
  const removeIdFromMinOrderQty = (newQuantity) => {
    const minQty = product?.product?.minimum_order_qty || 1;

    if (newQuantity >= minQty) {
      if (minOrderItems.includes(cart_product_id)) {
        const updatedMinOrderItems = minOrderItems.filter(
          (id) => id !== cart_product_id
        );
        setMinOrderItems(updatedMinOrderItems);
      }
    } else {
      if (!minOrderItems.includes(cart_product_id)) {
        setMinOrderItems([...minOrderItems, cart_product_id]);
      }
    }
  };
  useEffect(() => {
    removeIdFromMinOrderQty(quantity);
  }, [quantity]);


  const updateCartQuantity = async (newQuantity) => {
    try {
      setLoading(true);
      setError(null);

      await ProductsService.updateCart({
        user_id: userAllDetails?.id,
        product_id: id,
        variation_id: variationId,
        qty: newQuantity,
      });
      removeIdFromMinOrderQty(newQuantity);
      setSuccess(true);
    } catch (err) {
      setError("Failed to update cart quantity. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleIncrement = async () => {
    const newQuantity = quantity + 1;
    if (newQuantity <= stockCount) {
      setQuantity(newQuantity);
      await setNewQuantity(cart_product_id, newQuantity);
      updateCartQuantity(newQuantity);
      removeIdFromMinOrderQty(newQuantity);
    }
  };

  const handleDecrement = async () => {
    if (quantity > 1) {
      const newQuantity = quantity - 1;
      setQuantity(newQuantity);
      await setNewQuantity(cart_product_id, newQuantity);
      updateCartQuantity(newQuantity);
      removeIdFromMinOrderQty(newQuantity);
    }
  };

  const handleInputChange = async (e) => {
    const value = parseInt(e.target.value, 10);
    const newQuantity =
      isNaN(value) || value <= 0 ? 1 : Math.min(value, stockCount);
    setQuantity(newQuantity);
    await setNewQuantity(cart_product_id, newQuantity);
    updateCartQuantity(newQuantity);
    removeIdFromMinOrderQty(newQuantity);
  };

  useEffect(() => {
    const newTotal = price * quantity;
    if (updateSubtotal) {
      updateSubtotal(id, newTotal);
    }
  }, [price, quantity, id, updateSubtotal]);

  const handleDeleteClick = async () => {
    try {
      setLoading(true);
      console.log("id", variationId);
      if (onDelete && id) {
        toggleProduct(product, false);
        await onDelete(id, variationId);
      }
    } catch (error) {
      console.error("Error deleting product:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStockInfo = () => {
    if (stockCount > 10) {
      return {
        text: "In Stock",
        color: themeConfig.colors.success.main,
        displayCount: false,
      };
    } else if (stockCount > 0) {
      return {
        text: `${stockCount} left`,
        color: themeConfig.colors.warning.main,
        displayCount: true,
      };
    } else {
      return {
        text: "Out of Stock",
        color: themeConfig.colors.error.main,
        displayCount: false,
      };
    }
  };

  const stockInfo = getStockInfo();

  const safeDescription = description || "";
  const truncatedDescription =
    safeDescription.length > 120
      ? safeDescription.substring(0, 120) + ". . ."
      : safeDescription;

  const bodyCellSx = {
    py: 1.5,
    px: { xs: 1.5, md: 2 },
    verticalAlign: "middle",
    borderColor: themeConfig.colors.border,
  };

  const numericCellSx = {
    ...bodyCellSx,
    whiteSpace: "nowrap",
    fontVariantNumeric: "tabular-nums",
  };

  return (
    <TableRow
      sx={{
        verticalAlign: "middle",
        '&:hover': { backgroundColor: themeConfig.colors.background.neutral },
      }}
    >
      <TableCell data-cart-select data-label="Select product" padding="checkbox" align="center" sx={{ ...bodyCellSx, px: 1 }}>
        <Checkbox
          onChange={() => {
            toggleProduct(product);
            setNewQuantity(cart_product_id, quantity);
          }}
          disabled={
            deliveryType === "pickup"
              ? !isItemEligibleForDeliveryType(product, "pickup")
              : deliveryType === "delivery"
                ? !isItemEligibleForDeliveryType(product, "delivery")
                : false
          }
          checked={selected && !isDeleted}
        />
      </TableCell>

      {/* Product Column */}
      <TableCell data-cart-product sx={{ ...bodyCellSx, minWidth: 0 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, minWidth: 0 }}>
          {showImage && (<Box
            sx={{
              width: { xs: 76, md: 88 },
              height: { xs: 76, md: 88 },
              flex: "0 0 auto",
              overflow: "hidden",
              borderRadius: "6px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: themeConfig.colors.background.neutral,
            }}
          >
            <img
              src={resolveMediaUrl(productImg, "brand") || productImg}
              alt="Product"
              style={{
                ...imageStyle,
                filter: isDeleted ? "grayscale(100%)" : "none",
                pointerEvents: isDeleted ? "none" : "auto",
              }}
              onMouseEnter={handleMouseEnter}
              onMouseLeave={handleMouseLeave}
            />
          </Box>)}

          <Box sx={{ minWidth: 0, flex: "1 1 auto" }}>
            <Typography
              color={themeConfig.colors.text.primary}
              sx={{
                fontWeight: 600,
                fontSize: 14,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {productTitle}
            </Typography>
            {variationName && (
              <Chip
                label={variationName}
                size="small"
                sx={{
                  mt: 0.5,
                  maxWidth: '100%',
                  '& .MuiChip-label': { overflow: 'hidden', textOverflow: 'ellipsis' },
                }}
              />
            )}
            <Typography
              variant="body2"
              color={themeConfig.colors.text.primary}
              sx={{
                mt: 0.5,
                opacity: 0.72,
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
              }}
            >
              {truncatedDescription}
            </Typography>
          </Box>
        </Box>
      </TableCell>

      {/* Price */}
      <TableCell data-label="Original unit price" align="right" sx={numericCellSx}>
        <Typography fontWeight={500} color={themeConfig.colors.text.primary} sx={{ whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>
          {rowPricing.unitPriceText}
        </Typography>
      </TableCell>

      {/* Quantity */}
      <TableCell data-cart-quantity data-label="Quantity" align="center" sx={bodyCellSx}>
        <Box
          sx={{
            width: 112,
            height: 34,
            mx: "auto",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            backgroundColor: themeConfig.colors.background.neutral,
            border: `1px solid ${themeConfig.colors.border}`,
            borderRadius: "6px",
            px: 0.75,
            gap: 0.5,
            pointerEvents: isDeleted ? "none" : "auto",
          }}
        >
          <Typography
            sx={{
              width: 24,
              textAlign: "center",
              fontSize: 18,
              fontWeight: 600,
              lineHeight: 1,
              cursor: quantity > 1 && !isDeleted ? "pointer" : "not-allowed",
              color: quantity > 1 ? themeConfig.colors.text.primary : themeConfig.colors.text.disabled,
            }}
            onClick={isDeleted ? undefined : handleDecrement}
          >
            -
          </Typography>
          <input
            type="number"
            value={quantity}
            onChange={handleInputChange}
            style={{
              width: "34px",
              textAlign: "center",
              border: "none",
              backgroundColor: "transparent",
              fontSize: "14px",
              outline: "none",
              color: themeConfig.colors.text.primary,
            }}
            disabled={loading || stockCount === 0 || isDeleted}
          />
          <Typography
            sx={{
              width: 24,
              textAlign: "center",
              fontSize: 18,
              fontWeight: 600,
              lineHeight: 1,
              cursor: quantity < stockCount && !isDeleted ? "pointer" : "not-allowed",
              color: quantity < stockCount ? themeConfig.colors.text.primary : themeConfig.colors.text.disabled,
            }}
            onClick={isDeleted || quantity >= stockCount ? undefined : handleIncrement}
          >
            +
          </Typography>
        </Box>
        {minOrderItems.includes(cart_product_id) && (
          <Typography variant="caption" color={themeConfig.colors.text.primary} sx={{ display: "block", mt: 0.75, lineHeight: 1.2 }}>
            Min Qty: {product?.product?.minimum_order_qty}
          </Typography>
        )}
      </TableCell>

      {/* Original and converted subtotals, before summary adjustments. */}
      <TableCell data-label="Original subtotal" align="right" sx={numericCellSx}>
        <Typography sx={{ whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>
          {rowPricing.subtotalText}
        </Typography>
      </TableCell>
      <TableCell data-label="Converted subtotal" align="right" sx={numericCellSx}>
        <Typography fontWeight={600} sx={{ whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>
          {rowPricing.convertedText}
        </Typography>
      </TableCell>
      {showDeleteButtonEachRow && (
        <TableCell data-label="Action" align="center" sx={{ ...bodyCellSx, px: 1 }}>
          <Button size="small" sx={{ minWidth: 0 }} onClick={handleDeleteClick}>
            <DeleteOutlinedIcon
              fontSize="small"
              sx={{ color: primary }}
            />
          </Button>
        </TableCell>
      )}
    </TableRow>
  );
}

export default ReviewsItem;
