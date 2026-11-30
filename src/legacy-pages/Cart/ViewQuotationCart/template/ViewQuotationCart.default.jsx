/* eslint-disable no-unused-vars, no-empty */
import React, { useContext, useEffect, useState } from "react";
import {
  Box,
  Button,
  Checkbox,
  Grid,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import emptyCart from "../../../../assets/emptyCart.png";
import { QuotationProductContext } from "../../../../utils/QuotationProductProvider.jsx";
import QuotationService from "../../../../service/quotation/QuotationService.js";
import VendorCard from "../../../../components/quotation/VendorCard.jsx";
import Swal from "sweetalert2";
import { useNavigate } from "@/lib/router";
import { useCart } from "../../../../utils/CartProvider.jsx";
import ProductContainer from "../../../../components/container/ProductContainer/index.jsx";
import store from "@/store/store.js";
import MDatePicker from "../../../../components/textfield/MDatePicker.jsx";
import dayjs from "dayjs";
import {useThemeConfig} from "../../../../context/themeHooks.js";

function ViewQuotationCart() {
  const { selectedProducts, setIsAllSelected } = useContext(
    QuotationProductContext
  );
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { user: userAllDetails } = useSelector((state) => state.user);
  const [selectedItems, setSelectedItems] = useState({});
  const [cartProducts, setCartProducts] = useState([]);
  const [productData, setProductData] = useState({});
  const [endDate, setEndDate] = useState(null);
  const [cartQAllProducts, setCartQAllProducts] = useState([]);

  const {themeConfig} = useThemeConfig();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const isSmall = useMediaQuery("(max-width: 375px)");
  const isMedium = useMediaQuery("(min-width: 376px) and (max-width: 1199px)");
  const isLarge = useMediaQuery("(min-width: 1200px) and (max-width: 1999px)");
  const isExtraLarge = useMediaQuery("(min-width: 2000px)");
  let token = store.getState()?.user?.user?.access_token;

  const getPageLimit = () => {
    if (isSmall) return 4;
    if (isMedium) return 4;
    if (isLarge) return 6;
    if (isExtraLarge) return 6;
    return 1;
  };

  const [fileUploadLoading, setFileUploadLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { fetchQuotationCartDetails } = useCart();

  useEffect(() => {
    if (userAllDetails?.id) {
      fetchCartDetails(true);
    }
  }, [userAllDetails?.id]);

  useEffect(() => {
    const handler = () => fetchCartDetails(true);
    window.addEventListener("quotation-updated", handler);
    return () => window.removeEventListener("quotation-updated", handler);
  }, []);

  const fetchCartDetails = async (isInitialFetch = false) => {
    try {
      setLoading(true);
      setError(null);
      const response = await QuotationService.getCartList({
        user_id: userAllDetails?.id,
      });
      const venderGroups = response?.data?.[0]?.vendorGroups || [];
      const quotationUserProductsGroups = response?.data?.[0]?.items || [];
      setCartProducts(venderGroups);
      setCartQAllProducts(quotationUserProductsGroups);
      if (isInitialFetch) {
        const initialSelectedItems = {};
        venderGroups.forEach((group) => {
          group.items.forEach((item) => {
            // Only pre-select active (non-deleted) products
            if (!item.product.is_deleted) {
              initialSelectedItems[item.id] = true;
            }
          });
        });
        setSelectedItems(initialSelectedItems);
        setIsAllSelected(true);
      }
    } catch (err) {
      console.error("Error fetching cart details:", err.message);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectProduct = (productId) => {
    setSelectedItems((prev) => ({
      ...prev,
      [productId]: !prev[productId],
    }));
  };

  const handleRemoveProduct = async (productId) => {
    try {
      await QuotationService.removeProductFromCart({
        user_id: userAllDetails?.id,
        product_id: productId,
      });
      await fetchCartDetails();
    } catch (error) {
      console.error("Error removing product from cart:", error.message);
    }
  };

  const handleVendorSelect = (vendorId, products) => {
    const activeProducts = products.filter(item => !item.product.is_deleted);

    const isAllSelectedForVendor = activeProducts.every(
      (item) => selectedItems[item.id]
    );
    const updatedSelectedItems = { ...selectedItems };

    // Only operate on active (non-deleted) products
    activeProducts.forEach((item) => {
      if (isAllSelectedForVendor) {
        delete updatedSelectedItems[item.id];
      } else {
        updatedSelectedItems[item.id] = true;
      }
    });

    setSelectedItems(updatedSelectedItems);
  };

  const handleSelectAll = () => {
    // Filter out deleted products when checking if all are selected
    const allActiveProducts = cartProducts
      .flatMap((group) => group.items)
      .filter(item => !item.product.is_deleted);

    const isAllSelected = allActiveProducts.every((item) => selectedItems[item.id]);

    const updatedSelectedItems = {};
    cartProducts.forEach((group) => {
      group.items.forEach((item) => {
        // Only select active (non-deleted) products
        if (!isAllSelected && !item.product.is_deleted) {
          updatedSelectedItems[item.id] = true;
        }
      });
    });

    setSelectedItems(isAllSelected ? {} : updatedSelectedItems);
  };

  useEffect(() => {
    setIsAllSelected(
      selectedProducts.length > 0 &&
      selectedProducts.length === cartProducts.length
    );
  }, [selectedProducts, cartProducts]);

  const handleCommentChange = (productId, comment) => {
    setProductData((prev) => ({
      ...prev,
      [productId]: {
        ...prev[productId],
        comments: comment,
      },
    }));
  };

  // const copyReplyData = (sourceProductId, targetProductIds = []) => {
  //   const sourceData = productData[sourceProductId];
  //   if (!sourceData) return;

  //   const updated = { ...productData };

  //   targetProductIds.forEach((targetId) => {
  //     updated[targetId] = {
  //       comments: sourceData.comments || "",
  //       files: [...(sourceData.files || [])], // safely copy
  //     };
  //   });

  //   setProductData(updated);
  // };

  // const copyReplyData = (fromProductId, toProductIds) => {
  //   const sourceData = productData[fromProductId];

  //   if (!sourceData) return;

  //   setProductData((prev) => {
  //     const updated = { ...prev };
  //     toProductIds.forEach((id) => {
  //       updated[id] = {
  //         ...updated[id],
  //         comments: sourceData.comments,
  //         files: [...(sourceData.files || [])], // ensure it's a new array
  //       };
  //     });
  //     console.log("updated updated", updated);
  //     return updated;
  //   });
  // };

  const copyReplyData = (fromProductId, toProductIds) => {
    const sourceData = productData[fromProductId];
    productData;
    if (!sourceData) return;

    setProductData((prev) => {
      const updated = { ...prev };
      toProductIds.forEach((id) => {
        updated[id] = {
          ...updated[id],
          comments: sourceData.comments,
          files: [...(sourceData.files || [])],
        };
      });
      return updated;
    });
  };

  const uploadFileToServer = async (file) => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("type", "quatation-document");

    try {
      const response = await QuotationService.uploadDocument(
        formData,
        userAllDetails?.id
      );
      return response;
    } catch (error) {
      console.error("Error uploading file:", error.message);
      return null;
    }
  };
  const handleFileUpload = async (productId, files = []) => {
    try {
      setFileUploadLoading(true);
      if (!Array.isArray(files)) {
        console.error("Invalid files input. Expected an array.");
        return;
      }

      const uploadedFilenames = [];

      for (const file of files) {
        const filename = await uploadFileToServer(file);
        if (filename) {
          uploadedFilenames.push(filename);
        }
      }
      setProductData((prev) => ({
        ...prev,
        [productId]: {
          ...prev[productId],
          files: [...(prev[productId]?.files || []), ...uploadedFilenames],
        },
      }));
    } catch (error) {
    } finally {
      setFileUploadLoading(false);
    }
  };

  const handleFileRemove = (productId, fileIndex) => {
    setProductData((prev) => {
      const updatedFiles = [...(prev[productId]?.files || [])];
      updatedFiles.splice(fileIndex, 1);

      return {
        ...prev,
        [productId]: {
          ...prev[productId],
          files: updatedFiles,
        },
      };
    });
  };


  const handleCheckout = async () => {
    const allProductsDeleted = cartProducts.length > 0 &&
      cartProducts.every(group =>
        group.items.every(item => item.product.is_deleted)
      );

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

    if (!endDate) {
      Toast.fire({
        icon: "warning",
        title: "End date is required",
        text: "Please select an end date before submitting your quotation.",
      });
      return;
    }

    if (allProductsDeleted) {
      Toast.fire({
        icon: "error",
        title: "Cannot Submit Quotation",
        text: "Requested products are deleted by Vendor",
      });
      return;
    }

    const dateOnly = dayjs(endDate).format("YYYY-MM-DD"); // in case you already store a string

    const checkoutData = cartProducts
      .map((vendorGroup) => {
        const selectedProducts = vendorGroup.items
          .filter((item) => selectedItems[item.id])
          .map((item) => ({
            product_id: item.product.id,
            ...(item?.productAttributeCombination
              ? { variation_id: item?.productAttributeCombination.id }
              : {}),
            qty: item.quantity,
            comment: productData[item.product.id]?.comments || "",
            documents: productData[item.product.id]?.files || [],
          }));

        if (selectedProducts.length === 0) {
          return null;
        }

        return {
          vendor_id: vendorGroup.vendor.id,
          product: selectedProducts,
        };
      })
      .filter(Boolean);

    if (checkoutData.length === 0) {
      Toast.fire({
        icon: "warning",
        title: "No products selected",
        text: "Please select at least one product before proceeding to checkout.",
      });
      return;
    }

    try {
      const response = await QuotationService.requestQuotation({
        user_id: userAllDetails?.id,
        vendorList: checkoutData,
        end_date: dateOnly,
      });

      if (response?.status === 201) {
        Toast.fire({
          icon: "success",
          title: `Request Quotation sent successfully!`,
        });
        navigate("/");
        fetchQuotationCartDetails(userAllDetails?.id);
      } else {
        Toast.fire({
          icon: "error",
          title: `Request Quotation failed!`,
        });
      }
    } catch (error) {
      console.error("Error during checkout:", error);
      Toast.fire({
        icon: "error",
        title: `An error occurred while processing your request.`,
      });
    }
  };

  return (
    <>
      <Typography variant="h6" mb={1.5}>
        {t("Request Quotation")}
      </Typography>

      <Box sx={{ display: "flex", alignItems: "center", gap: 1, mt: 2 }}>
        <Checkbox
          disabled={cartProducts
            .flatMap((group) => group.items)
            .filter(item => !item.product.is_deleted).length === 0}
          checked={
            cartProducts.length !== 0 &&
            cartProducts
              .flatMap((group) => group.items)
              .filter(item => !item.product.is_deleted)
              .every((item) => selectedItems[item.id])
          }
          onChange={handleSelectAll}
        />
        <Typography variant="body1">
          {t("selectAll")} ({cartProducts.filter(group =>
            group.items.some(item => !item.product.is_deleted)
          ).length})
        </Typography>
      </Box>

      <Grid container spacing={2}>
        <Grid item xs={12} sm={8} md={10}>
          {cartProducts.length === 0 ? (
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                height: "100%",
              }}
            >
              <img src={emptyCart} width="70px" />
              <Typography variant="body2" color="textSecondary">
                There are no products in your quotation cart
              </Typography>
            </Box>
          ) : (
            cartProducts.map((vendorGroup, index) => (
              <VendorCard
                key={index}
                vendor={vendorGroup.vendor}
                products={vendorGroup.items}
                selectedItems={selectedItems}
                userAllDetails={userAllDetails}
                toggleProduct={() => handleSelectProduct(vendorGroup)}
                handleSelectProduct={handleSelectProduct}
                removeProduct={handleRemoveProduct}
                fetchCartDetails={fetchCartDetails}
                selectedProducts={selectedProducts}
                handleVendorSelect={handleVendorSelect}
                handleCommentChange={handleCommentChange}
                handleFileUpload={handleFileUpload}
                handleFileRemove={handleFileRemove}
                copyReplyData={copyReplyData}
                productData={productData}
                fileUploadLoading={fileUploadLoading}
                setCartProducts={setCartProducts}
                cartQAllProducts={cartQAllProducts}
                setCartQAllProducts={setCartQAllProducts}
              />
            ))
          )}
        </Grid>
        <Grid item xs={12} sm={4} md={2}>
          <Box sx={{ border: `1px solid ${themeConfig.colors.border}`, borderRadius: "10px", p: 1 }}>
            <Grid container spacing={1}>
              <Grid item xs={12}>
                <MDatePicker
                  title="End Date"
                  placeholder="MM/DD/YYYY"
                  inputFormat="MM/dd/yyyy"
                  backgroundColor={themeConfig.colors.background.neutral}
                  value={endDate}
                  onChange={(newDate) => setEndDate(newDate)} // This will update the endDate state
                />
              </Grid>
              <Grid item xs={12}>
                <Button variant="contained" onClick={handleCheckout} fullWidth>
                  {t("Submit Quotation")}
                </Button>
              </Grid>
            </Grid>
          </Box>
        </Grid>
      </Grid>

      {token && token !== "undefined" && (
        <Grid item md={12}>
          <ProductContainer
            title="RECOMMENDED PRODUCTS"
            type="NEW_ARRIVALS"
            limit={getPageLimit()}
            smallMedium={6}
            medium={3}
            large={2}
            extraLarge={2}
            viewAllLink={`/view-all/${"NEW_ARRIVALS"}`}
          />
        </Grid>
      )}
    </>
  );
}

export default ViewQuotationCart;
