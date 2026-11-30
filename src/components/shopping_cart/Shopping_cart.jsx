import {
  Box,
  Grid,
  Typography,
  Button,
  useTheme,
  CircularProgress,
} from "@mui/material";
import ProductCard from "./CartProducts.jsx";
import CartImage from "../../assets/cart/shopping-cart.png";
import { useNavigate } from "@/lib/router";
import { useThemeConfig } from "../../context/themeHooks.js";
import ProductsService from "../../service/product/ProductsService.js";
import { useEffect, useState } from "react";
import ProductImage from "../../assets/img/Product.png";
import { useSelector } from "react-redux";
import emptyCart from "../../assets/emptyCart.png";
import calculateDiscountedPrice from "../../utils/discount.js";
import LoadingSpinner from "../loading-animation/LoadingSpinner.jsx";
import { useCart } from "../../utils/CartProvider.jsx";
import { useCurrentShopSlug } from "../../utils/shopUtils.js";
import { resolveMediaUrl } from "@/utils/mediaUtils.js";


function Shopping_cart({ onClose }) {
  const { themeConfig } = useThemeConfig();
  const { setBadgeCount } = useCart();
  const theme = useTheme();
  const navigate = useNavigate();
  const shopSlug = useCurrentShopSlug();
  const [cartProducts, setCartProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { user: userAllDetails } = useSelector((state) => state.user);
  const currency = process.env.NEXT_PUBLIC_CURRENCY || "$";
  // const handleCheckout = () => {
  //   navigate("/checkout");
  //   onClose();
  // };

  const handleViewCart = () => {
    const cartPath = `/view-cart`;

    if (sessionStorage.getItem("vendorDetails")) {

      sessionStorage.removeItem("vendorDetails");
      window.name = "";
    }

    onClose?.();
    navigate(cartPath);
  };

  const getCartIdentity = () => {
    const userId = userAllDetails?.id || null;
    if (userId) return { user_id: userId };

    return { user_id: null };
  };

  const fetchCartDetails = async () => {
    try {
      setLoading(true);
      setError(null); // Reset error state

      const cartIdentity = getCartIdentity();
      const response = await ProductsService.getCartList(cartIdentity);
      const cartData = response?.data?.[0]?.cart_product || [];
      setBadgeCount(cartData.length);
      setCartProducts(cartData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveProduct = async (productId, variationId = null) => {
    try {
      const cartIdentity = getCartIdentity();
      await ProductsService.removeProductFromCart({
        ...cartIdentity,
        product_id: productId,
        variation_id: variationId,
      });
      fetchCartDetails();
    } catch (error) {
      // console.error("Error removing product from cart:", error.message);
    }
  };

  // const calculatePrice = (price, discountType, discountValue) => {
  //     // const normalizedType = discountType.toUpperCase();
  //     if (discountType == "PRECENT") {
  //       return price - price * (discountValue / 100);
  //     } else if (discountType == "FLAT") {
  //       return price - discountValue;
  //     }
  //     return price;
  //   };

  useEffect(() => {
    fetchCartDetails();
    const handleCartUpdated = () => {
      fetchCartDetails();
    };
    window.addEventListener("cart-updated", handleCartUpdated);
    return () => window.removeEventListener("cart-updated", handleCartUpdated);
  }, [userAllDetails?.id]);

  const subtotal = cartProducts.reduce((total, cartItem) => {
    const product = cartItem?.product;
    const variation = cartItem?.productAttributeCombination;

    if (product) {
      const price = variation?.price ?? product.unit_price ?? 0;
      const finalPrice = calculateDiscountedPrice(
        price,
        product.discount_type,
        product.discount
      );
      // Multiply the final price by the quantity and add to the subtotal
      return total + finalPrice * (cartItem?.quantity || 1);
    }
    return total;
  }, 0);

  const handleQuantityChange = (productId, newQuantity) => {
    setCartProducts((prev) =>
      prev.map((cartItem) =>
        cartItem.id === productId
          ? { ...cartItem, quantity: newQuantity }
          : cartItem
      )
    );
  };

  return (
    <Box
      sx={{
        borderRadius: "25px",
        padding: 2,
        height: "100%",
        width: { xs: "20rem", sm: "25rem" },
      }}
    >
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          flexDirection: "row",
        }}
      >
        <Typography
          sx={{
            color: themeConfig.colors.text.primary,
            lineHeight: "27px",
            fontSize: "18px",
            fontWeight: "600",
          }}
        >
          Shopping Cart
        </Typography>
        <img src={CartImage} alt="Shopping Cart" height="28px" width="28px" />
      </Box>

      <Box
        sx={{
          display: "flex",
          gap: 2,
          flexDirection: "column",
          height: "40vh",
          overflow: "hidden",
          mt: 2,
        }}
      >
        <Box
          sx={{
            display: "flex",
            gap: 2,
            flexDirection: "column",
            overflow: "auto",
            flex: 1,
          }}
        >
          <Grid container spacing={2}>
            {loading ? (
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  width: "100%",
                  height: "50%"
                }}
              >
                <LoadingSpinner />

              </Box>
            ) : error ? (
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "center",
                  width: "100%",
                  mt: 5,
                }}
              >
                <Typography color="error">Something Went Wrong</Typography>
              </Box>
            ) : cartProducts.length > 0 ? (
              // cartProducts.map((cartItem) => {
              //     const product = cartItem?.product;
              //     const variation = cartItem?.productAttributeCombination;
              //
              //     const variationId = cartItem?.productAttributeCombination?.id;
              //
              //     console.log("testingdddd products : ",product);
              //     if (!product) {
              //         return null;
              //     }
              //     // const finalPrice = calculateDiscountedPrice(
              //     //     product.unit_price,
              //     //     product.discount_type,
              //     //     product.discount
              //     // );
              //     // console.log("dfgh final price : ", finalPrice);
              //     return (
              //         <Grid item xs={12} sm={6} md={4} lg={12} key={cartItem.id}>
              //
              //             <ProductCard
              //                 // productImg={
              //                 //     product.thumbnail
              //                 //         ? `${process.env.NEXT_PUBLIC_BASE_URL}/media/${product.thumbnail}?type=brand`
              //                 //         : ProductImage
              //                 // }
              //                 productImg={
              //                     variation.image
              //                         ? `${process.env.NEXT_PUBLIC_BASE_URL}/media/${variation.image}?type=brand`
              //                         : product.thumbnail
              //                 }
              //                 productTitle={product.name || "No Title"}
              //                 // price={product.unit_price - (product.discount || 0)}
              //                 strikePrice={16}
              //                 discount={product.discount || 0}
              //                 discount_type= {product.discount_type}
              //                 // price={finalPrice * cartItem?.quantity}
              //                 price={
              //                     calculateDiscountedPrice(
              //                         // product.unit_price,
              //                         variation.price,
              //                         product.discount_type,
              //                         product.discount
              //                     )
              //                 }
              //                 slug={product.slug}
              //                 id={product.id}
              //                 userId={userAllDetails?.id}
              //                 initialQuantity={cartItem?.quantity}
              //                 onDelete={handleRemoveProduct}
              //                 onQuantityChange={(newQuantity) => handleQuantityChange(product.id, newQuantity)}
              //                 variationId={variationId}
              //                 cartDetails={fetchCartDetails}
              //             />
              //         </Grid>
              //     );
              // })
              cartProducts.map((cartItem, index) => {
                const product = cartItem?.product;

                const variation = cartItem?.productAttributeCombination;
                { console.log(variation) }

                const variationId = cartItem?.productAttributeCombination?.id;
                const variationName =
                  cartItem?.productAttributeCombination?.variation || null;

                if (!product) {
                  return null; // Skip rendering if product data is missing
                }

                return (
                  <Grid item xs={12} key={cartItem.id || variationId || index}>
                    <ProductCard product={product} source_pricing={product.source_pricing}
                      productImg={
                        resolveMediaUrl(
                          variation?.image || product?.thumbnail || product?.imageSrc || product?.image,
                          "brand"
                        ) || ProductImage
                      }
                      productTitle={product.name || "No Title"}
                      strikePrice={16}
                      stockCount={
                        variation?.stock ??
                        product?.current_stock ??
                        0
                      }
                      discount={product.discount || 0}
                      discount_type={product.discount_type}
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
                      slug={product.slug}
                      id={product.id}
                      userId={userAllDetails?.id}
                      initialQuantity={cartItem?.quantity}
                      onDelete={handleRemoveProduct}
                      onQuantityChange={(newQuantity) =>
                        handleQuantityChange(product.id, newQuantity)
                      }
                      variationId={variationId}
                      variationNAme={variationName}
                      cartDetails={fetchCartDetails}
                      isDeleted={product.is_deleted}
                      minOrderQty={product.minimum_order_qty}

                    />
                  </Grid>
                );
              })
            ) : (
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "center",
                  mt: 5,
                  width: { xs: "100%", sm: "25rem" },
                  flexDirection: "column",
                  alignItems: "center",
                  height: "100%",
                }}
              >
                <img src={emptyCart} width="70px" />
                <Typography variant="body2" color="textSecondary">
                  Your shopping cart is empty
                </Typography>
              </Box>
            )}
          </Grid>
        </Box>
      </Box>

      {/*<Typography*/}
      {/*    variant="subtitle1"*/}
      {/*    sx={{*/}
      {/*        color: "#757575",*/}
      {/*        mt: 2,*/}
      {/*        lineHeight: "17px",*/}
      {/*        fontSize: "16px",*/}
      {/*        fontWeight: "500",*/}
      {/*    }}*/}
      {/*>*/}
      {/*    <span style={{ color: theme.palette.primary.main }}>Subtotal : </span>*/}
      {/*    {currency}{" "}*/}
      {/*    {new Intl.NumberFormat("en-US", {*/}
      {/*        style: "decimal",*/}
      {/*        maximumFractionDigits: 2,*/}
      {/*    }).format(subtotal)}*/}
      {/*    /=            </Typography>*/}

      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          flexDirection: "column",
          gap: 2,
          mt: 3,
        }}
      >
        <Button
          variant="outlined"
          fullWidth
          color="primary"
          onClick={handleViewCart}
        >
          VIEW CART
        </Button>

        {/*<Button variant="contained" color="primary" onClick={handleCheckout}>*/}
        {/*    PROCEED TO CHECKOUT*/}
        {/* </Button>*/}
      </Box>
    </Box>
  );
}

export default Shopping_cart;
