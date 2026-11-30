import { useShopCurrency } from "@/hooks/useShopCurrency.js";
import React, { useEffect, useState, useRef, useContext } from "react";
import {
  Box,
  Button,
  Card,
  Checkbox,
  CircularProgress,
  Grid,
  IconButton,
  Snackbar,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
} from "@mui/material";
import { Trash } from "lucide-react";
import {useThemeConfig} from "../../context/themeHooks.js";
import ProductsService from "../../service/product/ProductsService.js";
import { useSelector } from "react-redux";
import { QuotationProductContext } from "../../utils/QuotationProductProvider.jsx";
import QuotationService from "../../service/quotation/QuotationService.js";
import AttachEmailIcon from "@mui/icons-material/AttachEmail";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import DeleteIcon from "@mui/icons-material/Delete";
import DescriptionIcon from "@mui/icons-material/Description";



function ReviewsItem({
  product,
  productImg,
  productTitle,
  price,
  onDelete,
  initialQuantity = 1,
  id,
  variationId,
  description,
  stockCount,
  updateSubtotal,
  variationName,
  selectedItems,
  onSelectChange,
  toggleProduct,
  handleCommentChange,
  handleFileUpload,
  handleFileRemove,
  productData,
  fileUploadLoading,
  setCartProducts,
  isDeleted,
  copyReplyData,
  allProductIds,
  cartQAllProducts, // user quotation all products, without vendor grouping
}) {
  const currency = useShopCurrency();
  const {themeConfig} = useThemeConfig();
  const productId = product.id;
  const [quantity, setQuantity] = useState(initialQuantity);
  const [totalPrice, setTotalPrice] = useState(price * initialQuantity);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const { user: userAllDetails } = useSelector((state) => state.user);
  const { setNewQuantity, calculateSummary, removeProduct } = useContext(
    QuotationProductContext
  );
  const [openModal, setOpenModal] = useState(false);
  const [copyDialogOpen, setCopyDialogOpen] = useState(false);
  const [selectedProductIds, setSelectedProductIds] = useState([]);
  const handleOpenModal = () => setOpenModal(true);
  const handleCloseModal = () => setOpenModal(false);

  const handleMouseEnter = () => setIsHovered(true);
  const handleMouseLeave = () => setIsHovered(false);

  const handleCopyToClipboard = () => {
    // const sourceDraft = replyDrafts[copySourceCustomer];
    // const updatedDrafts = { ...replyDrafts };
    // targetCustomerIds.forEach((id) => {
    //   updatedDrafts[id] = {
    //     message: sourceDraft.message,
    //     files: [...sourceDraft.files], // copy File objects (won't re-upload yet)
    //   };
    // });
    // setReplyDrafts(updatedDrafts);
  };

  const imageStyle = {
    transition: "transform 0.3s ease-in-out",
    transform: isHovered ? "scale(1.1)" : "scale(1)",
    borderRadius: "10px",
  };

  const updateCartQuantity = async (newQuantity) => {
    try {
      setLoading(true);
      setError(null);

      await QuotationService.updateCart({
        user_id: userAllDetails?.id,
        product_id: id,
        variation_id: variationId,
        qty: newQuantity,
      });
      // fetchCartDetail();

      setSuccess(true); // Show success notification
    } catch (err) {
      console.error("Error updating cart quantity:", err.message);
      setError("Failed to update cart quantity. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleIncrement = async () => {
    const newQuantity = quantity + 1;
    await updateQuantity(newQuantity);
  };

  const handleDecrement = async () => {
    if (quantity > 1) {
      const newQuantity = quantity - 1;
      await updateQuantity(newQuantity);
    }
  };

  const handleInputChange = async (e) => {
    const value = e.target.value;
    const parsedValue = parseInt(value, 10);

    if (value === "") {
      setQuantity("");
    } else if (!isNaN(parsedValue)) {
      const newQuantity = Math.max(parsedValue, 1);
      setQuantity(newQuantity);
    }
    // await setNewQuantity(id, newQuantity);
    // await calculateSummary();
    // updateCartQuantity(newQuantity);
    // setCartProducts((prevProducts) =>
    //     prevProducts.map((product) => ({
    //         ...product,
    //         items: product.items.map((item) =>
    //             item.id === productId ? { ...item, quantity: newQuantity } : item
    //         ),
    //     }))
    // );
  };

  const handleInputBlur = async () => {
    if (quantity === "" || quantity <= 0) {
      await updateQuantity(1);
    } else {
      await updateQuantity(quantity);
    }
  };

  const updateQuantity = async (newQuantity) => {
    setQuantity(newQuantity);
    await setNewQuantity(id, newQuantity);
    await calculateSummary();
    updateCartQuantity(newQuantity);
    setCartProducts((prevProducts) =>
      prevProducts.map((product) => ({
        ...product,
        items: product.items.map((item) =>
          item.id === productId ? { ...item, quantity: newQuantity } : item
        ),
      }))
    );
  };

  // Update total price whenever quantity changes
  useEffect(() => {
    const newTotal = price * quantity;
    setTotalPrice(newTotal);
    // Update the subtotal whenever total price changes
    if (updateSubtotal) {
      updateSubtotal(id, newTotal);
    }
  }, [price, quantity, id, updateSubtotal]);

  const handleDeleteClick = () => {
    if (onDelete && id) {
      // Remove product from selected products in ProductProvider
      toggleProduct(product, false); // Assuming toggleProduct handles selection/deselection

      // Update the subtotal to remove this item's price
      // if (updateSubtotal) {
      //   updateSubtotal(id, 0); // Set price to 0 for this item
      // }
      onDelete(id); // Trigger delete callback
      // fetchCartDetails(userAllDetails.id); // Refresh cart details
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
  React.useEffect(() => {
    if (isDeleted && selectedItems[product.id]) {
      onSelectChange(product.id);
    }
  }, [isDeleted]);

  const truncatedDescription =
    description.length > 120
      ? description.substring(0, 120) + ". . ."
      : description;

  let typography = (
    <Typography variant="body2" color="textSecondary" mt={2}>
      {truncatedDescription}
    </Typography>
  );

  const handleCopyToOthers = () => {
    copyReplyData(product.id, selectedTargetProductIds);
    setCopyDialogOpen(false);
  };

  return (
    <>
      <Checkbox
        disabled={isDeleted}
        checked={!isDeleted && Boolean(selectedItems[product.id])} // Check if the item is selected
        onChange={() => onSelectChange(product.id)} // Toggle item selection
      />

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
          <Grid
            item
            xs={12}
            md={2}
            p={1}
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {/* Product Image */}
            <Box
              sx={{
                flexShrink: 0,
                width: { md: "100%", xs: "50%" },
                height: { md: "120px", xs: "100px" },
                overflow: "hidden",
                borderRadius: "8px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: themeConfig.colors.background.neutral,
                px: "2px",
              }}
            >
              <img
                src={productImg}
                alt="Product"
                style={{
                  objectFit: "cover",
                  filter: isDeleted ? "grayscale(100%)" : imageStyle,
                  pointerEvents: isDeleted ? "none" : "auto",
                  objectPosition: "top",
                }}
                onMouseEnter={handleMouseEnter}
                onMouseLeave={handleMouseLeave}
                width="100%"
                height="100%"
              />
            </Box>
          </Grid>
          <Grid item xs={12} md={7}>
            {/* Product Info */}
            <Box sx={{ flexGrow: 1, pt: 2, pb: 2 }}>
              <Typography
                sx={{
                  color: isDeleted ? themeConfig.colors.text.disabled : themeConfig.colors.text.primary,
                  lineHeight: "17px",
                  fontSize: "14px",
                  fontWeight: "500",
                }}
              >
                {productTitle}
              </Typography>
              <Box
                sx={{
                  display: "flex",
                  flexDirection: { xs: "column", sm: "row" },
                  alignItems: "center",
                  gap: 2,
                  width: "100%",
                }}
              >
                <Typography
                  variant="subtitle2"
                  sx={{ color: isDeleted ? themeConfig.colors.text.disabled : "primary" }}
                  fontWeight={500}
                >
                  {variationName}
                </Typography>

                {/* Stock Info */}
                {/* <Box
                                sx={{
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: {xs: "flex-start", sm: "center"},
                                    gap: 1,
                                }}
                            >
                                <Box
                                    sx={{
                                        width: "10px",
                                        height: "10px",
                                        backgroundColor: stockInfo.color,
                                        borderRadius: "50%",
                                        animation:
                                            stockCount > 10 ? "blink 1.5s infinite" : "none",
                                        "@keyframes blink": {
                                            "0%": {opacity: 1},
                                            "50%": {opacity: 0.5},
                                            "100%": {opacity: 1},
                                        },
                                    }}
                                />
                                <Typography variant="body2" sx={{color: stockInfo.color}}>
                                    {stockInfo.text}
                                </Typography>
                            </Box> */}
              </Box>

              {typography}
              <Box
                sx={{
                  display: "flex",
                  gap: 3,
                  alignItems: "center",
                  marginTop: "12px",
                }}
              >
                <Typography
                  sx={{
                    lineHeight: "17px",
                    fontWeight: "500",
                    color: isDeleted ? themeConfig.colors.text.disabled : themeConfig.colors.primary.dark,
                    fontSize: "16px",
                  }}
                >
                  {currency}{" "}
                  {new Intl.NumberFormat("en-US", {
                    style: "decimal",
                    maximumFractionDigits: 2,
                    minimumFractionDigits: 2,
                  }).format(totalPrice)}
                </Typography>

                {/* <Typography
                    sx={{
                      fontWeight: "500",
                      fontSize: "16px",

                      color: themeConfig.colors.text.secondary,
                      textDecoration: "line-through",
                    }}
                  >
                {currency}{" "}
                {new Intl.NumberFormat("en-US", {
                  style: "decimal",
                  maximumFractionDigits: 2,
                  minimumFractionDigits: 2,
                }).format(strikePrice)}

                  </Typography> */}
              </Box>
            </Box>
          </Grid>
          <Grid
            item
            xs={12}
            md={3}
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "end",
            }}
          >
            <Box display={"flex-row"}>
              <Button
                variant="contained"
                onClick={handleOpenModal}
                disabled={isDeleted}
              >
                Comment <AttachEmailIcon sx={{ ml: 1 }} />
              </Button>
              {/* Quantity Selector and Remove Button */}
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 1,
                  mt: 4,
                }}
              >
                {/* Quantity Selector */}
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
                    pointerEvents: isDeleted ? "none" : "auto", // Disable click if isDeleted is true
                  }}
                >
                  <Typography
                    sx={{
                      cursor:
                        quantity > 1 && !isDeleted ? "pointer" : "not-allowed",
                      userSelect: "none",
                      fontSize: "16px",
                      padding: "0 8px",
                      color: quantity > 1 && !isDeleted ? "inherit" : themeConfig.colors.text.disabled,
                    }}
                    onClick={isDeleted ? undefined : handleDecrement} // Disable click if isDeleted is true
                  >
                    -
                  </Typography>
                  <input
                    type="number"
                    value={quantity}
                    onChange={handleInputChange}
                    onBlur={handleInputBlur}
                    style={{
                      width: "40px",
                      textAlign: "center",
                      border: "none",
                      backgroundColor: "transparent",
                      fontSize: "12px",
                      outline: "none",
                    }}
                    disabled={loading || stockCount === 0 || isDeleted} // Disable input if isDeleted is true
                    min={1}
                  />
                  <Typography
                    sx={{
                      cursor: "pointer",
                      userSelect: "none",
                      fontSize: "16px",
                      padding: "0 8px",
                      color: themeConfig.colors.text.disabled,
                    }}
                    onClick={handleIncrement} // Disable click if isDeleted is true
                  >
                    +
                  </Typography>
                </Box>

                {/* Remove Button */}
                {loading ? (
                  <CircularProgress size={24} sx={{ ml: 0.3, mr: 1.2 }} />
                ) : (
                  <IconButton
                    onClick={handleDeleteClick}
                    sx={{
                      color: themeConfig.colors.error.main,
                      "&:hover": {
                        backgroundColor: themeConfig.colors.error.lighter,
                      },
                    }}
                  >
                    <Trash size={20} />
                  </IconButton>
                )}
              </Box>
            </Box>
          </Grid>
        </Grid>

        {/* Loading Indicator */}
      </Card>
      {/* Snackbar for Error Handling */}
      {error && (
        <Snackbar
          open={Boolean(error)}
          autoHideDuration={3000}
          onClose={() => setError(null)}
          message={error}
        />
      )}

      {/* Snackbar for Success Notification */}
      {success && (
        <Snackbar
          open={success}
          autoHideDuration={3000}
          onClose={() => setSuccess(false)}
          message="Quotation cart updated successfully"
        />
      )}

      {/* Dialog Modal */}
      <Dialog
        open={openModal}
        onClose={handleCloseModal}
        fullWidth
        maxWidth="md"
      >
        <DialogTitle fontWeight={500} mb={1}>
          Enter Comment for {productTitle}
        </DialogTitle>
        <DialogContent>
          <TextField
            placeholder="Comment..."
            multiline
            rows={8}
            fullWidth
            variant="outlined"
            value={productData?.comments || ""}
            onChange={(e) => handleCommentChange(e.target.value)}
          />
          <Box mt={4}>
            <Button variant="contained" component="label" size="medium">
              <Typography>Upload Files</Typography>
              {fileUploadLoading ? (
                <CircularProgress
                  size={18}
                  sx={{ color: themeConfig.colors.background.paper, ml: 1.5, mr: -0.3 }}
                />
              ) : (
                <UploadFileIcon sx={{ ml: 1 }} />
              )}

              <input
                type="file"
                hidden
                multiple
                onChange={(e) => {
                  handleFileUpload(Array.from(e.target.files)); // Corrected to `files`
                }}
              />
            </Button>
          </Box>
          <Box mt={2} display="flex" flexWrap="wrap" gap={2}>
            {productData?.files?.map((file, index) => (
              <Box
                key={index}
                sx={{
                  width: 220,
                  border: `1px solid ${themeConfig.colors.border}`,
                  borderRadius: "8px",
                  boxShadow: 2,
                  p: 1,
                }}
              >
                <Box
                  width="100%"
                  display={"flex"}
                  justifyContent={"space-between"}
                  mb={1}
                >
                  <DescriptionIcon fontSize="large" />
                  <IconButton
                    size="small"
                    color="error"
                    onClick={() => handleFileRemove(product.id, index)}
                  >
                    <DeleteIcon />
                  </IconButton>
                </Box>

                <Typography variant="body2" noWrap px={1}>
                  {file.replace(/^\d+-/, "")}
                </Typography>
              </Box>
            ))}
          </Box>
        </DialogContent>
        <DialogActions>
          {/* <Button variant="outlined" onClick={handleCloseModal}>
            Cancel
          </Button> */}
          <Button variant="contained" onClick={() => setCopyDialogOpen(true)}>
            Copy Comment to Other Products
          </Button>
          <Button variant="contained" onClick={handleCloseModal}>
            Save Draft
          </Button>
        </DialogActions>
      </Dialog>
      <Dialog
        open={copyDialogOpen}
        onClose={() => setCopyDialogOpen(false)}
        fullWidth
      >
        <DialogTitle>Copy comment to other products</DialogTitle>
        <DialogContent>
          {cartQAllProducts
            // ?.filter((item) => item.id !== id)
            .filter((item) => item.id !== product?.id)
            .map((item) => {
              const vendorName = item.product?.shop?.name || "Unknown Vendor"; // Add fallback
              const productName = item.product?.name || "Unnamed Product";

              return (
                <Box key={item.id} display="flex" alignItems="center" mb={1}>
                  <Checkbox
                    checked={selectedProductIds.includes(item.product?.id)}
                    onChange={(e) => {
                      // setSelectedProductIds((prev) =>
                      //   e.target.checked
                      //     ? [...prev, item.id]
                      //     : prev.filter((p) => p !== item.id)
                      // );
                      setSelectedProductIds((prev) =>
                        e.target.checked
                          ? [...prev, item.product?.id]
                          : prev.filter((p) => p !== item.product?.id)
                      );
                    }}
                  />
                  <Typography>{`${vendorName} - ${productName}`}</Typography>
                </Box>
              );
            })}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCopyDialogOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={() => {
              copyReplyData(id, selectedProductIds); // ✅ pass source ID and target IDs
              setCopyDialogOpen(false);
            }}
          >
            Copy
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

export default ReviewsItem;
