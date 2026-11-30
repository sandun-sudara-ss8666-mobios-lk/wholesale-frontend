import { Avatar, Box, Button, Checkbox, Typography } from "@mui/material";
import React, { useState } from "react";
import ReviewsItem from "../item_cards/review-item-quotation-card";
import { useThemeConfig } from "../../context/themeHooks.js";

const VendorCard = ({
  vendor,
  products,
  selectedItems,
  userAllDetails,
  toggleProduct,
  removeProduct,
  fetchCartDetails,
  selectedProducts,
  handleSelectProduct,
  handleVendorSelect,
  handleCommentChange,
  handleFileUpload,
  handleFileRemove,
  copyReplyData,
  productData,
  fileUploadLoading,
  setCartProducts,
  cartQAllProducts, //user quotation all products, without vendor grouping
}) => {
  const { themeConfig } = useThemeConfig();
  const [openModal, setOpenModal] = useState(false);
  const isDisabled = vendor.is_disabled;

  const hasDeletedProducts = products.some(item => item.product.is_deleted);
  const nonDeletedProducts = products.filter(item => !item.product.is_deleted);
  const hasOnlyDeletedProducts = products.length > 0 && nonDeletedProducts.length === 0;

  const handleOpenModal = () => setOpenModal(true);
  const handleCloseModal = () => setOpenModal(false);

  // const handleFileUpload = (e) => {
  //   const files = Array.from(e.target.files);
  //   setSelectedFiles((prev) => [...prev, ...files]);
  // };

  // const handleSaveComment = () => {
  //   console.log("Comment:", comment);
  //   console.log("File:", selectedFiles);
  //   handleCloseModal();
  //   // Perform save logic (e.g., API call to save comment and file)
  // };
  return (
    <Box
      sx={{
        p: 2,
        border: `1px solid ${themeConfig.colors.border}`,
        borderRadius: "10px",
        // height: "100%",
        mb: 2.5,
      }}
    >
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Box display={"flex"} alignItems={"center"} gap={1}>
          <Checkbox
            disabled={isDisabled || hasOnlyDeletedProducts}
            checked={nonDeletedProducts.length > 0 && nonDeletedProducts.every((item) => selectedItems[item.id])}
            onChange={() => handleVendorSelect(vendor.id, products)}
          />
          <Avatar
            src={`${process.env.NEXT_PUBLIC_BASE_URL}/media/${
              vendor?.shop?.image
            }?type=profile`}
            alt="vendor logo"
            sx={{
              width: { xs: 30, md: 40 },
              height: { xs: 30, md: 40 },
              opacity: isDisabled ? 0.5 : 1,
              filter: isDisabled ? "grayscale(100%)" : "none",
            }}
          />
          <Typography variant="subtitle1" fontWeight={500} color={"grey"}>
            Seller : {vendor?.shop?.name}
          </Typography>
        </Box>
      </Box>
      <Box pl={3} mt={3}>
        {products.map((item) => {
          const product = item?.product;
          const variationId = item?.productAttributeCombination?.id;
          const variation = item?.productAttributeCombination;
          const variationName = item?.productAttributeCombination?.variation;
          return (
            <Box
              key={item.id}
              sx={{ display: "flex", alignItems: "start", gap: 1 }}
            >
              {product ? (
                <ReviewsItem
                  product={item}
                  productImg={
                    variation?.image
                      ? `${process.env.NEXT_PUBLIC_BASE_URL}/media/${
                          variation.image
                        }?type=brand`
                      : product.thumbnail
                      ? `${process.env.NEXT_PUBLIC_BASE_URL}/media/${
                          product.thumbnail
                        }?type=brand`
                      : ProductImage
                  }
                  productTitle={product.name || "No Title"}
                  price={(function () {
                    const parsedPrice = parseFloat(
                      variation?.price !== undefined &&
                        variation?.price !== null
                        ? variation.price
                        : product.unit_price
                    );
                    const parsedDiscount = parseFloat(product.discount);

                    if (isNaN(parsedPrice) || parsedPrice <= 0) return ""; // Invalid or zero price
                    if (isNaN(parsedDiscount) || parsedDiscount <= 0)
                      return parsedPrice; // No valid discount

                    let discountedPrice = parsedPrice;

                    if (product.discount_type === "PERCENT") {
                      if (parsedDiscount > 100) return parsedPrice; // Invalid percentage
                      discountedPrice =
                        parsedPrice - (parsedPrice * parsedDiscount) / 100;
                    } else if (product.discount_type === "FLAT") {
                      discountedPrice = parsedPrice - parsedDiscount;
                    }

                    return Math.max(0, discountedPrice); // Ensure price doesn't go below 0
                  })()}
                  strikePrice={
                    variation?.price !== undefined && variation?.price !== null
                      ? variation.price
                      : product.unit_price
                  }
                  stockCount={
                    product?.productAttributeCombination?.stock ??
                    product?.current_stock ??
                    0
                  }
                  discount={product.discount || 0}
                  discount_type={product.discount_type}
                  tax={product.tax || 0}
                  tax_type={product.tax_type}
                  slug={product.slug}
                  id={product.id}
                  userId={userAllDetails?.id}
                  initialQuantity={item?.quantity}
                  onDelete={removeProduct}
                  onQuantityChange={(newQuantity) =>
                    handleQuantityChange(product.id, newQuantity)
                  }
                  variationId={variationId}
                  variationName={variationName}
                  fetchCartDetail={fetchCartDetails}
                  description={product?.short_description}
                  selectedItems={selectedItems}
                  onSelectChange={() => handleSelectProduct(item.id)}
                  handleSelectProduct={handleSelectProduct}
                  // onSelectChange={() => calculateSummary(selectedItems)}
                  selected={selectedProducts.some(
                    (p) => p.product.id === product.id
                  )}
                  toggleProduct={toggleProduct}
                  removeProduct={removeProduct}
                  handleCommentChange={(comment) =>
                    handleCommentChange(product.id, comment)
                  }
                  handleFileUpload={(files) =>
                    handleFileUpload(product.id, files)
                  }
                  handleFileRemove={(vendorId, fileIndex) =>
                    handleFileRemove(product.id, fileIndex)
                  }
                  fileUploadLoading={fileUploadLoading}
                  productData={productData[product.id] || {}}
                  copyReplyData={copyReplyData}
                  setCartProducts={setCartProducts}
                  isDeleted={product.is_deleted}
                  allProductIds={products.map((p) => p.id)}
                  cartQAllProducts={cartQAllProducts} //user quotation all products, without vendor grouping
                />
              ) : (
                <></>
              )}
            </Box>
          );
        })}
      </Box>
    </Box>
  );
};

export default VendorCard;
