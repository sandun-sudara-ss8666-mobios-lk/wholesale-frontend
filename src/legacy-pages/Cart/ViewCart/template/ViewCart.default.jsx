import { cartTableSx } from "@/components/pricing/cartLayout.js";
import CartTableColumns from "@/components/pricing/CartTableColumns.jsx";
import useCartPrices from "@/hooks/useCartPrices.js";
import CartConvertedHeading from "@/components/pricing/CartConvertedHeading.jsx";
import { useContext, useEffect, useState } from "react";
import {
  Box,
  Button,
  Checkbox,
  Divider,
  Grid,
  Paper,
  Radio,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  useMediaQuery,
} from "@mui/material";
import { useTranslation } from "react-i18next";
import { useNavigate } from "@/lib/router";
import { useDispatch, useSelector } from "react-redux";
import ReviewsItem from "../../../../components/item_cards/review-item-card.jsx";
import ProductsService from "../../../../service/product/ProductsService.js";
import ProductImage from "../../../../assets/img/productImg/product1.jpeg";
import useFormatPrice from "@/hooks/useShopCurrency.js";
import { setCheckoutData } from "../../../../features/checkoutSlice.js";
import emptyCart from "../../../../assets/empty-cart.png";
import { ProductContext } from "../../../../utils/ProductProvider.jsx";
import Swal from "sweetalert2";
import ConfirmAddress from "../../ConfirmAddress/index.jsx";
import { clearBuyNowData } from "../../../../features/buyNowSlice.js";
import ProductContainer from "../../../../components/container/ProductContainer/index.jsx";
import store from "@/store/store.js";
import { useThemeConfig } from "../../../../context/themeHooks.js";
import { useCurrentShopSlug } from "../../../../utils/shopUtils.js";
import pageService from "../../../../service/mainServices/PageService.js";
import LoadingSpinner from "../../../../components/loading-animation/LoadingSpinner.jsx";
import { useCart } from "../../../../utils/CartProvider.jsx";
import { resolveMediaUrl } from "@/utils/mediaUtils.js";
import { isItemEligibleForDeliveryType } from "../../../../utils/guestCart.js";

const defaultPageContent = {
  pageTitle: "Cart",
  orderSummaryTitle: "Order Summary",
  subTotalText: "Subtotal",
  discountText: "Discount",
  totalText: "Total",
  payButtonText: "Pay",
  isShowProductImage: true,
  isShowDiscount: false,
  isShowDeleteButtonEachRow: false
}

const getCartTableHeaderCellSx = (themeConfig) => ({
  color: themeConfig.colors.text.primary,
  fontSize: 13,
  fontWeight: 600,
  lineHeight: 1.2,
  whiteSpace: "normal",
  py: 1.5,
  px: { xs: 1.5, md: 2 },
  borderBottom: `1px solid ${themeConfig.colors.border}`,
});

function ViewCart() {
  const formatPrice = useFormatPrice();
  const shopSlug = useCurrentShopSlug();
  const { themeConfig } = useThemeConfig();
  const {
    selectedProducts,
    summary,
    toggleProduct,
    isAllSelected,
    setIsAllSelected,
    removeProduct,
    setSelectedProducts,
    calculateSummary,
    deliveryType,
    setDeliveryType,
    setMinOrderItems,
  } = useContext(ProductContext);
  const { subtotal, tax, shippingCost, processingFee, isProcessingFee, discount, total } = summary;
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user: userAllDetails } = useSelector((state) => state.user);
  const { fetchCartDetails: refreshCartBadge } = useCart();
  const getCartIdentity = () => {
    if (userAllDetails?.id) {
      return { user_id: userAllDetails.id };
    }

    return { user_id: null };
  };
  const dispatch = useDispatch();
  const [selectedItems, setSelectedItems] = useState({});
  const [cartProducts, setCartProducts] = useState([]);
  const getRowPricing = useCartPrices(cartProducts);

  const [, setLoading] = useState(false);
  const [, setError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const isSmall = useMediaQuery("(max-width: 375px)");
  const isMedium = useMediaQuery("(min-width: 376px) and (max-width: 1199px)");
  const isLarge = useMediaQuery("(min-width: 1200px) and (max-width: 1999px)");
  const isExtraLarge = useMediaQuery("(min-width: 2000px)");

  const [pageLoading, setPageLoading] = useState(true);
  const [pageContent, setPageContent] = useState(null);

  let token = store.getState()?.user?.user?.access_token;


  const getPageLimit = () => {
    if (isSmall) return 4; // 320px to 375px
    if (isMedium) return 4; // 376px to 1199px
    if (isLarge) return 6; // 1200px to 1499px
    if (isExtraLarge) return 6; // 1500px and forward
    return 1; // Default limit
  };

  const fetchCartDetails = async () => {
    const cartIdentity = getCartIdentity();

    try {
      setLoading(true);
      setError(null);

      const response = await ProductsService.getCartList(cartIdentity);

      const products = response?.data?.[0]?.cart_product || [];

      const transformedProducts = products.map((product) => ({
        ...product,
        product: {
          ...product.product,
          productAttributeCombination: {
            ...product.productAttributeCombination,
          },
          cart_product_id: product?.cart_product_id,
          quantity: product?.quantity || 1,
        },
      }));
      console.log("transformedProducts", transformedProducts);
      setCartProducts(() => transformedProducts);
      if (deliveryType) {
        const filtered = transformedProducts.filter((product) => isItemEligibleForDeliveryType(product, deliveryType));
        setSelectedProducts(() => filtered);
      } else {
        setSelectedProducts(() => transformedProducts);
      }

      calculateSummary();
    } catch (err) {
      console.error("Error fetching cart details:", err.message);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };
  const handleSelectProduct = (productId) => {
    setSelectedItems((prev) => {
      const updatedSelectedItems = { ...prev, [productId]: !prev[productId] };

      const updatedSelectedProducts = cartProducts.filter(
        (product) => updatedSelectedItems[product.product.id]
      );
      setSelectedProducts(updatedSelectedProducts);

      // Update the "Select All" state
      setIsAllSelected(updatedSelectedProducts.length === cartProducts.length);

      return updatedSelectedItems;
    });
  };

  const handleRemoveProduct = async (productId, variation_id) => {
    const cartIdentity = getCartIdentity();
    try {
      await ProductsService.removeProductFromCart({
        ...cartIdentity,
        product_id: productId,
        variation_id: variation_id,
      });
      removeProduct(productId, variation_id);
      console.log("Remove from cart response:", variation_id);
      setCartProducts((prev) =>
        prev.filter((product) =>
          variation_id
            ? !(
              product.product.id === productId &&
              product?.productAttributeCombination?.id === variation_id
            )
            : product.product.id !== productId
        )
      );
      refreshCartBadge(cartIdentity.user_id);
    } catch (error) {
      console.error("Error removing product from cart:", error.message);
    }
  };
  const handleSelectAll = () => {
    const newSelectAll = !isAllSelected;
    setIsAllSelected(newSelectAll);

    if (newSelectAll) {
      const selectable = deliveryType
        ? cartProducts.filter((product) => isItemEligibleForDeliveryType(product, deliveryType))
        : cartProducts;
      setSelectedProducts(selectable);
      const newSelectedItems = {};
      selectable.forEach((product) => {
        newSelectedItems[product?.product?.id || product?.id] = true;
      });
      setSelectedItems(newSelectedItems);
    } else {
      setSelectedProducts([]);
      setSelectedItems({});
    }
  };

  const validateMinimumOrderQuantity = () => {
    const invalidProducts = selectedProducts
      .filter(
        (product) => product?.quantity < product?.product?.minimum_order_qty
      )
      .map((product) => product.cart_product_id);

    return invalidProducts;
  };

  const handleCheckout = () => {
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

    if (!deliveryType) {
      Toast.fire({
        icon: "error",
        title: "Please select a delivery method (Pickup or Delivery) before proceeding.",
      });
      return;
    }


    const invalidProducts = validateMinimumOrderQuantity();
    setMinOrderItems(invalidProducts);
    if (invalidProducts.length > 0) {
      Toast.fire({
        icon: "error",
        title:
          "Some products do not meet the minimum order quantity requirement.",
      });
      return;
    }
    const cartIdentity = getCartIdentity();
    const checkoutData = {
      selectedItems: selectedProducts,
      // TODO(BE): Add backend-generated guest_id to checkout data after guest cart/order APIs exist.
      subtotal: subtotal || 0,
      savings: discount || 0,
      tax: tax || 0,
      shippingCost: shippingCost || 0,
      processingFee: processingFee || 0,
      isProcessingFee: isProcessingFee || false,
      total: total || 0,
      quantity: selectedProducts?.length || 0,
      deliveryType: deliveryType,
      checkoutSource: "cart",
      checkout_source: "CART",
    };
    console.log(
      "selected products,",
      cartProducts.filter((item) => selectedItems[item.id])
    );
    console.log("selected items,", cartProducts);
    console.log("checkout data,", checkoutData);
    const validate = checkoutData.selectedItems.length > 0;

    if (!validate) {
      Toast.fire({
        icon: "error",
        title: "Please select at least one product to checkout.",
      });
      return;
    }
    else {
      dispatch(setCheckoutData(checkoutData));
      dispatch(clearBuyNowData());
      if (typeof window !== "undefined") {
        window.sessionStorage.setItem("last_checkout_source", "cart");
        window.sessionStorage.setItem("last_cart_url", `/view-cart`);
      }
      navigate(`/checkout`, {
        state: {
          checkoutSource: "cart",
          checkout_source: "CART",
          from: `/view-cart`,
          checkoutData,
        }
      });
    }
    //clear BuyNow
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
  };

  const handleQuantityChange = (productId, newQuantity) => {
    setCartProducts((prev) =>
      prev.map((cartItem) =>
        cartItem.id === productId
          ? { ...cartItem, quantity: newQuantity }
          : cartItem
      )
    );
  };

  const handleDeliveryTypeChange = (type) => {
    setDeliveryType(type);

    const filteredProducts = cartProducts.filter((product) => {
      return isItemEligibleForDeliveryType(product, type);
    });

    setSelectedProducts(filteredProducts);

    const updatedSelectedItems = {};
    filteredProducts.forEach((product) => {
      updatedSelectedItems[product?.product?.id || product?.id] = true;
    });
    setSelectedItems(updatedSelectedItems);
  };
  const fetchPageContent = async () => {
    try {
      const response = await pageService.getPageContent({
        slug: "view-cart",
      });
      console.log(response);
      if (response.components) {
        const main = response?.components?.find(c => c.type === 'Main');
        const summary = response?.components?.find(c => c.type === 'Summary');
        const table = response?.components?.find(c => c.type === 'Table');
        console.log("SSSSSSSSSSSSSSSSS", table);
        setPageContent({
          pageTitle: main?.props?.pageTitle,
          orderSummaryTitle: summary?.props?.orderSummaryTitle,
          subTotalText: summary?.props?.subTotalText,
          discountText: summary?.props?.discountText,
          totalText: summary?.props?.totalText,
          payButtonText: summary?.props?.payButtonText,
          isShowProductImage: table?.settings?.isShowProductImage,
          isShowDiscount: summary?.settings?.isShowDiscount,
          isShowDeleteButtonEachRow: table?.settings?.isShowDeleteButtonEachRow
        })
      } else {
        setPageContent(defaultPageContent)
      }
    } catch (e) {
      setPageContent(defaultPageContent)
    } finally {
      setPageLoading(false);
    }
  }

  useEffect(() => {
    fetchCartDetails();
  }, [userAllDetails?.id]);

  useEffect(() => {
    const handler = () => fetchCartDetails();
    window.addEventListener("cart-updated", handler);
    return () => window.removeEventListener("cart-updated", handler);
  }, []);

  useEffect(() => {
    setIsAllSelected(
      selectedProducts.length > 0 &&
      selectedProducts.length === cartProducts.length
    );
  }, [selectedProducts, cartProducts]);

  useEffect(() => {
    fetchPageContent();
  }, [])

  const renderCartRows = () => cartProducts.map((item) => {
    const product = item?.product;
    const variationId = item?.productAttributeCombination?.id;
    const variation = item?.productAttributeCombination;
    const variationName = item?.productAttributeCombination?.variation;

    if (!product) return null;

    return (
      <ReviewsItem
        getRowPricing={getRowPricing}
        showImage={pageContent.isShowProductImage}
        showDeleteButtonEachRow={pageContent.isShowDeleteButtonEachRow}
        key={item.cart_product_id}
        product={item}
        cart_product_id={item.cart_product_id}
        productImg={
          resolveMediaUrl(
            variation?.image || product?.thumbnail || product?.imageSrc || product?.image,
            "brand"
          ) || ProductImage
        }
        productTitle={product.name || "No Title"}
        price={(function () {
          const parsedPrice = parseFloat(
            variation?.price !== undefined && variation?.price !== null
              ? variation.price
              : product.unit_price
          );
          const parsedDiscount = parseFloat(product.discount);

          if (isNaN(parsedPrice) || parsedPrice <= 0) return "";
          if (isNaN(parsedDiscount) || parsedDiscount <= 0) return parsedPrice;

          let discountedPrice = parsedPrice;

          if (product.discount_type === "PERCENT") {
            if (parsedDiscount > 100) return parsedPrice;
            discountedPrice = parsedPrice - (parsedPrice * parsedDiscount) / 100;
          } else if (product.discount_type === "FLAT") {
            discountedPrice = parsedPrice - parsedDiscount;
          }

          return Math.max(0, discountedPrice);
        })()}
        strikePrice={
          variation?.price !== undefined && variation?.price !== null
            ? variation.price
            : product.unit_price
        }
        stockCount={product?.productAttributeCombination?.stock ?? product?.current_stock ?? 0}
        discount={product.discount || 0}
        discount_type={product.discount_type}
        tax={product.tax || 0}
        tax_type={product.tax_type}
        slug={product.slug}
        id={product.id}
        userId={userAllDetails?.id}
        initialQuantity={item?.quantity}
        onDelete={handleRemoveProduct}
        onQuantityChange={(newQuantity) => handleQuantityChange(product.id, newQuantity)}
        variationId={variationId}
        variationName={variationName}
        fetchCartDetail={fetchCartDetails}
        description={product?.short_description}
        selectedItems={selectedItems}
        onSelectChange={() => handleSelectProduct(item.id)}
        selected={selectedProducts.some((p) => p.cart_product_id === product.cart_product_id)}
        toggleProduct={toggleProduct}
        removeProduct={handleRemoveProduct}
        isDeleted={product.is_deleted}
      />
    );
  });

  console.log(pageContent)

  const showActionColumn = Boolean(pageContent?.isShowDeleteButtonEachRow);
  const tableHeaderCellSx = getCartTableHeaderCellSx(themeConfig);

  return (
    pageLoading ?
      <LoadingSpinner /> :
      <>
        <Typography variant="h4" sx={{ fontWeight: "bold", mt: 5 }}>
          {pageContent.pageTitle}
        </Typography>
        <Grid container spacing={2} alignItems="flex-start">
          <Grid
            item
            xs={12}
            xl={9}
            display={"flex"}
            justifyContent={"space-between"}
            alignItems={"center"}
            flexWrap="wrap"
            gap={1}
            mb={-1}
            mt={2}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Checkbox
                onChange={handleSelectAll}
                checked={isAllSelected}
                disabled={deliveryType}
              />
              <Typography variant="body1">
                {t("selectAll")} ({cartProducts.length})
              </Typography>
            </Box>
            <Box>
              <Radio
                checked={deliveryType === "pickup"}
                onChange={() => {
                  handleDeliveryTypeChange("pickup");
                  setIsModalOpen(false);
                }}
                value="pickup"
                name="radio-buttons"
                inputProps={{ "aria-label": "A" }}
              />
              Pickup
              <Radio
                checked={deliveryType === "delivery"}
                onChange={() => {
                  handleDeliveryTypeChange("delivery");
                  setIsModalOpen(false);
                }}
                // onClick={() => {
                //   setIsModalOpen(true);
                // }}
                sx={{ ml: 1 }}
                value="delivery"
                name="radio-buttons"
                inputProps={{ "aria-label": "B" }}
              />
              Delivery
            </Box>
          </Grid>
          <Grid item xs={12} xl={9}>
            <Box
              sx={{
                p: 2,
                border: `1px solid ${themeConfig.colors.border}`,
                borderRadius: "10px",
                alignSelf: "flex-start",
              }}
            >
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
                  <img src={emptyCart.src} width="70px" />
                  <Typography variant="body2" color="textSecondary">
                    There are no products in your shopping cart
                  </Typography>
                </Box>
              ) : (
                <TableContainer
                  component={Paper}
                  sx={{
                    width: "100%",
                    overflowX: "auto",
                    boxShadow: "none",
                    borderRadius: "8px",
                    border: `1px solid ${themeConfig.colors.border}`,
                    '&::-webkit-scrollbar': { height: 8 },
                    '&::-webkit-scrollbar-thumb': {
                      backgroundColor: themeConfig.colors.border,
                      borderRadius: "999px",
                    },
                  }}
                >
                  <Table
                    size="medium"
                    sx={{
                      ...cartTableSx,
                      '& .MuiTableCell-root': {
                        ...cartTableSx['& .MuiTableCell-root'],
                        borderColor: themeConfig.colors.border,
                      },
                    }}
                  >
                    <CartTableColumns showAction={showActionColumn} />
                    <TableHead>
                      <TableRow sx={{ backgroundColor: themeConfig?.colors?.primary?.lighter || themeConfig.colors.background.neutral }}>
                        <TableCell align="center" sx={{ ...tableHeaderCellSx, px: 1 }} />
                        <TableCell sx={tableHeaderCellSx}>Product</TableCell>
                        <TableCell align="right" sx={tableHeaderCellSx}>Original unit price</TableCell>
                        <TableCell align="center" sx={tableHeaderCellSx}>Quantity</TableCell>
                        <TableCell align="right" sx={tableHeaderCellSx}>Original subtotal</TableCell>
                        <TableCell align="right" sx={tableHeaderCellSx}><CartConvertedHeading /></TableCell>
                        {showActionColumn && (
                          <TableCell align="center" sx={{ ...tableHeaderCellSx, px: 1 }}>Action</TableCell>
                        )}
                      </TableRow>
                    </TableHead>
                    <TableBody sx={{ '& .MuiTableRow-root:last-of-type .MuiTableCell-root': { borderBottom: 0 } }}>
                      {renderCartRows()}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </Box>
          </Grid>
          <Grid item xs={12} xl={3}>
            <Box sx={{ border: `1px solid ${themeConfig.colors.border}`, borderRadius: "10px", p: 3 }}>
              <Typography variant="h5" sx={{ textAlign: "center", mb: 3 }}>{pageContent.orderSummaryTitle}</Typography>

              {/* Centered Price Summary Box */}
              <Box sx={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 2,
                borderRadius: "8px"
              }}>
                {/* Subtotal */}
                <Box sx={{ display: "flex", justifyContent: "space-between", width: "100%", maxWidth: "300px" }}>
                  <Typography variant="subtitle1">{pageContent.subTotalText}</Typography>
                  <Typography variant="subtitle1">{formatPrice(subtotal)}</Typography>
                </Box>

                {/* Tax */}
                <Box sx={{ display: "flex", justifyContent: "space-between", width: "100%", maxWidth: "300px" }}>
                  <Typography variant="subtitle1">{t("tax")}</Typography>
                  <Typography variant="subtitle1">{formatPrice(tax)}</Typography>
                </Box>

                {/* Discount */}
                {pageContent.isShowDiscount && (
                  <Box sx={{ display: "flex", justifyContent: "space-between", width: "100%", maxWidth: "300px" }}>
                    <Typography variant="subtitle1">{pageContent.discountText}</Typography>
                    <Typography variant="subtitle1" color="error">{formatPrice(discount)}</Typography>
                  </Box>
                )}

                {/* Divider before total */}
                <Divider sx={{ width: "100%", maxWidth: "300px", my: 1, }} />

                {/* Total */}
                <Box sx={{ display: "flex", justifyContent: "space-between", width: "100%", maxWidth: "300px" }}>
                  <Typography variant="h6" fontWeight={600}>{pageContent.totalText}</Typography>
                  <Typography variant="h6" fontWeight={600} >{formatPrice(total)}</Typography>
                </Box>
              </Box>

              {/* Checkout Button */}
              <Box sx={{ mt: 3 }}>
                <Button
                  variant="contained"
                  onClick={handleCheckout}
                  fullWidth
                  size="large"
                >
                  {pageContent.payButtonText}
                </Button>
              </Box>
            </Box>
          </Grid>
        </Grid>
        <ConfirmAddress
          open={isModalOpen}
          onClose={handleModalClose}
        />

        <Box sx={{ width: "100%", mt: 2 }}>
          {token && token !== "undefined" && (

            <ProductContainer
              title="RECOMMENDED PRODUCTS"
              type="NEW_ARRIVALS"
              limit={getPageLimit()}
              smallMedium={6}
              medium={3}
              large={2}
              extraLarge={2}
              // requestParams={{ category_id: 1 }}
              viewAllLink={`/view-all/${"NEW_ARRIVALS"}`}
            />
          )}
        </Box>
      </>
  );
}

export default ViewCart;
