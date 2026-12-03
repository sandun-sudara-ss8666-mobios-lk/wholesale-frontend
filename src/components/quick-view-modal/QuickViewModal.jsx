import { useEffect, useState } from "react";
import {
  Box,
  Button,
  CardMedia,
  Chip,
  CircularProgress,
  Grid,
  IconButton,
  Modal,
  Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { Heart } from "lucide-react";
import { useTheme } from "@mui/material/styles";
import { useThemeConfig } from "../../context/themeHooks.js";
import useFormatPrice from "@/hooks/useShopCurrency.js";
import { DEFAULT_PRODUCT_IMAGE as productImgPlaceholder, handleImageError as applyMediaFallback } from "../../utils/mediaUtils.js";
import calculateDiscount from "../../utils/discountAmount.js";
import ProductsService from "../../service/product/ProductsService.js";
import Swal from "sweetalert2";
import { useDispatch, useSelector } from "react-redux";
import { setOrderData } from "../../features/buyNowSlice.js";
import { useCart } from "../../utils/CartProvider.jsx";
import { useNavigate } from "@/lib/router";
import QuotationService from "../../service/quotation/QuotationService.js";
import { useCurrentShopSlug } from "../../utils/shopUtils.js";

// eslint-disable-next-line react/prop-types
function QuickViewModal({
  open,
  handleClose,
  productDetails,
  onAddToCart,
  onBuyNow,
  attributeValues,
  quotation,
}) {
  const formatPrice = useFormatPrice();
  const theme = useTheme();
  const { themeConfig } = useThemeConfig();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state) => state.user.user);
  const shopSlug = useCurrentShopSlug();
  // const attributes = productDetails.combinations;
  const [mainImage, setMainImage] = useState(
    productDetails?.productImg || productImgPlaceholder
  );
  const [selectedVariations, setSelectedVariations] = useState({});
  const [isInCart, setIsInCart] = useState(false);
  const { fetchCartDetails, fetchQuotationCartDetails } = useCart();
  const [loadingImages, setLoadingImages] = useState({});
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(false);
  const [selectedAttributes, setSelectedAttributes] = useState({});
  const [isFavorite, setIsFavorite] = useState(
    productDetails?.isWishlist || false
  );
  const [isAttributeSelected, setIsAttributeSelected] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [currentCombinationStock, setCurrentCombinationStock] = useState(() => {
    return productDetails?.currentStock
      ? Math.max(0, productDetails.currentStock)
      : 0;
  });
  const [currentPrice, setCurrentPrice] = useState(productDetails?.price || "");
  const [currentStrikePrice, setCurrentStrikePrice] = useState(
    productDetails?.strikePrice || ""
  );
  // const [currentCombinationStock, setCurrentCombinationStock] = useState(Math.max(0, currentStock));

  const orderDetails = useSelector((state) => state.buyNow.orderData);
  const attributes =
    productDetails?.attributeValues ??
    productDetails?.attributeValue ??
    productDetails?.attributes ??
    attributeValues ??
    [];
  const combinations =
    productDetails?.combinations ?? productDetails?.combination ?? [];
  const image = productDetails?.productImg;
  const additionalImages = productDetails?.additionalImages ?? [];
  const accessToken = user?.access_token;
  //const isWishList = productDetails?.isWishlist;

  const toggleFavorite = () => {
    setIsFavorite((prev) => !prev);
  };

  const discountedPrice = calculateDiscount(
    currentPrice,
    productDetails?.discount_type,
    productDetails?.discount,
    1
  );

  //    console.log("attributes dhfghdgfhgdhgfhd : ",attributes);
  //    console.log("combination images quick view modal : ",productDetails?.combinations);
  //    console.log("thumbnail images quick view modal hdhdh : ",image);
  //    console.log("additional images quick view modal hdhdh : ",additionalImages);
  //    console.log("price quick view modal hdhdh : ",combinations);
  //console.log("is wishlist true on quick view modal : ",isWishList);

  const attributeNames = [
    ...new Set(attributes.map((attr) => attr?.attribute?.name).filter(Boolean)),
  ];

  // const thumbnailImages = Array.from(
  //     new Set([
  //         productDetails?.productImg || productImgPlaceholder,
  //         ...(productDetails?.combinations?.map((comb) => comb.image) || []),
  //     ])
  // ).filter(Boolean);
  const handleAttributeSelection = (allSelected) => {
    setIsAttributeSelected(allSelected);
  };

  // console.log("quantity of item in quick view modal : ",quantity);
  // console.log("is attribute selected  quick view modal : ",isAttributeSelected);
  //console.log("is attribute selected  quick view modal : ",handleAttributeSelection());

  const thumbnailImages = [
    image,
    ...combinations.map(
      (comb) =>
        `${process.env.NEXT_PUBLIC_BASE_URL}/media/${comb.image}?type=brand`
    ),
    ...additionalImages.map(
      (img) => `${process.env.NEXT_PUBLIC_BASE_URL}/media/${img.name}?type=brand`
    ),
  ].filter(Boolean);

  const handleImageError = applyMediaFallback(productImgPlaceholder);

  const handleThumbnailClick = (image) => {
    setMainImage(image);
  };

  // Get MOQ value from product details or combinations
  const getCurrentMOQ = () => {
    const selectedValues = Object.values(selectedAttributes).filter(Boolean);
    const selectedVariation = selectedValues.join("-");

    if (selectedValues.length > 0) {
      const combination = combinations.find(
        (comb) => comb.variation === selectedVariation
      );
      return combination?.moq || productDetails?.moq || 1;
    }

    return productDetails?.moq || 1;
  };


  // Validation function
  const validateQuantity = (newQuantity, isQuotation = false) => {
    if (newQuantity === "" || newQuantity === null) {
      setErrorMessage("Please enter a valid whole number");
      return false;
    }

    const numericQuantity = Number(newQuantity);

    if (isNaN(numericQuantity) || !/^[0-9]+$/.test(numericQuantity)) {
      setErrorMessage("Please enter a valid quantity");
      return false;
    }

    if (isQuotation) {
      setErrorMessage("");
      return true;
    }

    const currentMOQ = getCurrentMOQ();

    if (currentCombinationStock === 0) {
      setErrorMessage("Product is out of stock");
      return false;
    }

    if (numericQuantity < currentMOQ) {
      setErrorMessage(`Minimum order quantity is ${currentMOQ}`);
      return false;
    }

    if (numericQuantity > currentCombinationStock) {
      setErrorMessage("Exceeds available stock.");
      return false;
    }

    setErrorMessage("");
    return true;
  };

  // Validation function for attributes`
  const validateAttributes = () => {
    if (!isAttributeSelected && productDetails?.combinations?.length > 0) {
      setErrorMessage("Please select all variants before adding to cart");
      return false;
    }
    setErrorMessage("");
    return true;
  };

  const combinationValidate = () => {
    //alert("running combination function");
    const selectedValues = Object.values(selectedAttributes).filter(Boolean);
    const selectedVariation = selectedValues.join("-");

    // Only proceed if we have selected values
    if (selectedValues.length === 0) {
      setMainImage(image || productImgPlaceholder);
      const stock = productDetails?.currentStock
        ? Math.max(0, Number(productDetails.currentStock))
        : 0;
      setCurrentCombinationStock(stock);
      setCurrentPrice(productDetails?.price || "");
      setCurrentStrikePrice(productDetails?.strikePrice || "");

      if (stock > 0) {
        setErrorMessage("");
      } else {
        validateQuantity(quantity, quotation);
      }
      return;
    }

    const combination = combinations.find(
      (comb) => comb.variation === selectedVariation
    );

    setErrorMessage("");

    if (combination) {
      const combinationImagePath = `${process.env.NEXT_PUBLIC_BASE_URL}/media/${combination.image
        }?type=brand`;
      setMainImage(combinationImagePath);
      setCurrentCombinationStock(Math.max(0, combination.stock));
      // Update prices based on combination
      setCurrentPrice(combination.price || productDetails?.price);
      setCurrentStrikePrice(combination.price || productDetails?.strikePrice);

      //   const discountedPrice = calculateDiscountedPrice(
      //     combination.price,
      //     discountType,
      //     discount
      //   );

      //console.log("discounted value sbhbshbd : ", discount?.type);

      // setCurrentCombinationPrice(discountedPrice);
      dispatch(
        setOrderData({
          ...selectedAttributes,
          productId: productDetails?.id,
          combinationId: combination.id,
          combinationImage: combination.image,
          variation: combination.variation,
          //   quantity: quantity,
          //   price: discountedPrice,
          //   stock: combination.stock,
        })
      );
    } else {
      setMainImage(image || productImg);
      setCurrentCombinationStock(
        productDetails?.currentStock
          ? Math.max(0, productDetails.currentStock)
          : 0
      );
      setCurrentPrice(productDetails?.price || 0);
      setCurrentStrikePrice(productDetails?.strikePrice || 0);
      // setCurrentCombinationStock(Math.max(0, currentStock));

      // If no combination is selected, calculate discount on base price
      //   const baseDiscountedPrice = calculateDiscountedPrice(
      //     unitPrice,
      //     discountType,
      //     discount
      //   );
      //   setCurrentCombinationPrice(baseDiscountedPrice);

      //   dispatch(
      //     setOrderData({
      //       ...selectedAttributes,
      //       combinationId: 0,
      //       quantity: quantity,
      //       price: baseDiscountedPrice,
      //       stock: currentStock,
      //     })
      //   );
    }
    validateQuantity(quantity, quotation);
  };

  const handleVariationSelect = (variationName, value) => {
    setSelectedVariations((prev) => ({
      ...prev,
      [variationName]: prev[variationName] === value ? null : value,
    }));
  };

  // const handleAddToCart = () => {
  //     console.log("handle add to cart on quickView modal : ",onAddToCart);
  //     console.log("product id quickView modal : ", productDetails.id);
  //     //console.log("handle add to cart on quickView modal : ",onAddToCart);
  //     if (onAddToCart) {
  //         onAddToCart({
  //             productId: productDetails.id,
  //             variations: selectedVariations,
  //             quantity,
  //         });
  //     }
  // };

  const handleAddToCart = async () => {
    // const availableStock = combinaionStock ?? product.current_stock;

    // if (orderDetails?.quantity > availableStock) {
    //   setErrorMessage(`Only ${availableStock} items available in stock`);
    //   return;
    // }
    // Close the modal after successful addition
    // handleClose();

    if (!validateAttributes()) {
      return;
    }

    if (!validateQuantity(quantity)) {
      return;
    }

    const Toast = Swal.mixin({
      toast: true,
      position: "top-end",
      showConfirmButton: false,
      timer: 3000,
      timerProgressBar: true,
      didOpen: (toast) => {
        toast.parentElement.style.zIndex = "9999";
        toast.onmouseenter = Swal.stopTimer;
        toast.onmouseleave = Swal.resumeTimer;
      },
    });

    try {
      setLoading(true);
      // dispatch(clearBuyNowData());

      const selectedValues = Object.values(selectedAttributes).filter(Boolean);
      const selectedVariation = selectedValues.join("-");
      const selectedCombination = combinations.find(
        (comb) => comb.variation === selectedVariation || (orderDetails?.combinationId && comb.id === orderDetails.combinationId)
      );

      const payload = {
        user_id: user?.id ?? null,
        product_id: productDetails.id,
        qty: quantity || 1,
        product: {
          id: productDetails.id,
          name: productDetails.productTitle,
          thumbnail: productDetails.productImg,
          unit_price: productDetails.price,
          discount: productDetails.discount,
          discount_type: productDetails.discountType,
          current_stock: productDetails.currentStock,
          slug: productDetails.slug,
          minimum_order_qty: productDetails.moq,
        },
        productAttributeCombination: selectedCombination || null,
      };

      if (orderDetails?.combinationId || selectedCombination?.id) {
        payload.variation_id = orderDetails?.combinationId || selectedCombination?.id;
      }

      const res = await ProductsService.addProductToCart(payload);
      if (res?.status === 400) {
        Toast.fire({
          icon: "warning",
          title: res.message,
        });
        return;
      }

      setIsInCart(true);
      fetchCartDetails(user?.id ?? null);
      Toast.fire({
        icon: "success",
        title: `${productDetails.productTitle} added to cart successfully!`,
      });

      handleCloseAndReset();
    } catch (error) {
      console.error("Failed to add product to cart:", error);
      const msg = error?.response?.data?.message || error?.message || "Failed to add product to cart!";
      Toast.fire({
        icon: "error",
        title: msg,
      });
    } finally {
      setLoading(false);
    }

    //fetchDefaultAddress(userAllDetails?.id);
  };

  const handleReqQuotation = async () => {
    if (!accessToken) {
      navigate(`/login`);
      return;
    }

    if (!validateAttributes()) {
      return;
    }

    if (!validateQuantity(quantity, true)) {
      return;
    }


    const Toast = Swal.mixin({
      toast: true,
      position: "top-end",
      showConfirmButton: false,
      timer: 3000,
      timerProgressBar: true,
      didOpen: (toast) => {
        toast.parentElement.style.zIndex = "9999";
        toast.onmouseenter = Swal.stopTimer;
        toast.onmouseleave = Swal.resumeTimer;
      },
    });

    try {
      setLoading(true);
      // dispatch(clearBuyNowData());

      const payload = {
        user_id: user.id,
        product_id: productDetails.id,
        qty: quantity || 1,
      };

      if (orderDetails?.combinationId) {
        payload.variation_id = orderDetails.combinationId;
      }

      await QuotationService.addProductToCart(payload);

      setIsInCart(true);
      fetchCartDetails(user.id);
      Toast.fire({
        icon: "success",
        title: `${productDetails.productTitle} added to quotation cart successfully!`,
      });

      handleCloseAndReset();
    } catch (error) {
      console.error("Failed to add product to quotation:", error);
      Toast.fire({
        icon: "error",
        title: "Failed to add product to quotation!",
      });
    } finally {
      setLoading(false);
    }

    //fetchDefaultAddress(userAllDetails?.id);
  };

  const handleBuyNow = () => {
    if (onBuyNow) {
      onBuyNow({
        productId: productDetails.id,
        variations: selectedVariations,
        quantity,
      });
    }
  };

  const handleImageLoadStart = (index) => {
    setLoadingImages((prev) => ({ ...prev, [index]: true }));
  };

  const handleImageLoadEnd = (index) => {
    setLoadingImages((prev) => ({ ...prev, [index]: false }));
  };

  const handleAttributeSelect = (attrName, value) => {
    setQuantity(1);

    const newAttributes = {
      ...selectedAttributes,
      [attrName]: selectedAttributes[attrName] === value ? null : value,
    };
    setSelectedAttributes(newAttributes);

    const allAttributesSelected = attributeNames.every(
      (name) =>
        newAttributes[name] !== null && newAttributes[name] !== undefined
    );

    // console.log("all attributes selected on quick View Modal : ",allAttributesSelected);
    // console.log("selected attributes  in quick modal page : ", selectedAttributes);

    handleAttributeSelection(allAttributesSelected);
  };

  const handleIncrement = () => {
    const isQuotationMode = quotation;
    const currentMOQ = getCurrentMOQ();

    let newQuantity;
    if (quantity === "") {
      newQuantity = isQuotationMode ? 1 : currentMOQ;
    } else {
      newQuantity = quantity + 1;
    }

    if (validateQuantity(newQuantity, isQuotationMode)) {
      setQuantity(newQuantity);
      setErrorMessage("");
    }
  };

  // const handleDecrement = () => {
  //     const newQuantity = Math.max(1, quantity - 1);
  //     setQuantity(newQuantity);
  //     updateCartQuantity(newQuantity);
  // };

  const handleDecrement = () => {
    const isQuotationMode = quotation;
    const currentMOQ = getCurrentMOQ();

    let newQuantity;
    if (quantity === "") {
      newQuantity = isQuotationMode ? 1 : currentMOQ;
    } else {
      const minQuantity = isQuotationMode ? 1 : currentMOQ;
      newQuantity = Math.max(minQuantity, quantity - 1);
    }

    if (validateQuantity(newQuantity, isQuotationMode)) {
      setQuantity(newQuantity);
      setErrorMessage(""); // Clear error when reducing quantity
    }
  };

  // const handleInputChange = (e) => {
  //     const value = parseInt(e.target.value, 10);
  //     const newQuantity = isNaN(value) || value <= 0 ? 1 : value;
  //     setQuantity(newQuantity);
  //     updateCartQuantity(newQuantity);
  // };
  // const handleInputChange = (e) => {
  //     const value = e.target.value;
  //     // const newQuantity = isNaN(value) || value < 1 ? 1 : value;
  //     // if (validateQuantity(newQuantity)) {
  //     //     setQuantity(newQuantity);
  //     // }
  //     // Allow empty value or numbers
  //     if (value === '' || !isNaN(value)) {
  //         setQuantity(value === '' ? '' : parseInt(value));
  //     }
  // };

  const handleInputChange = (e) => {
    const value = e.target.value;
    const isQuotationMode = quotation;

    // Allow empty value or numbers
    if (value === "" || !isNaN(value)) {
      const newQuantity = value === "" ? "" : parseInt(value, 10);

      // For immediate feedback, validate if not empty
      if (newQuantity !== "") {
        const isValid = validateQuantity(newQuantity, isQuotationMode);
        if (isValid) setErrorMessage("");
      } else {
        setErrorMessage(""); // Clear error for empty input
      }

      setQuantity(newQuantity);
    }
  };


  const handleCloseAndReset = () => {
    const isQuotationMode = quotation;
    const currentMOQ = getCurrentMOQ();

    // Reset quantity based on mode
    setQuantity(isQuotationMode ? 1 : currentMOQ);
    setSelectedAttributes({});
    setErrorMessage("");
    setMainImage(productDetails?.productImg || productImgPlaceholder);
    handleClose();
  };

  useEffect(() => {
    combinationValidate();
  }, [selectedAttributes, quantity]);

  useEffect(() => {
    if (productDetails) {
      setCurrentCombinationStock(
        productDetails?.currentStock
          ? Math.max(0, productDetails.currentStock)
          : 0
      );
      // Set initial quantity based on mode
      const isQuotationMode = quotation;
      const currentMOQ = productDetails?.moq || 1;
      setQuantity(isQuotationMode ? 1 : currentMOQ);
    }
  }, [productDetails, quotation]);


  //-------------unsure comment section with supun-------------//
  //   useEffect(() => {
  //     if (productDetails?.combinations?.length > 0) {
  //       setIsAttributeSelected(false);
  //     } else {
  //       setIsAttributeSelected(true);
  //     }
  //   }, [productDetails]);

  //-------------end unsure comment with supun-------------//

  // console.log("attributes combinations nvfhvdhdvdvfd ; ",attributes)

  // const attributeNames =
  //     productDetails?.attributes?.map((attr) => attr.attribute.name) || [];

  // console.log("product details asdfgh : ",productDetails);
  // console.log("attributes names asdfgh : ",attributeNames);
  // console.log("attributes values quickViewModal : ",productDetails.attributeValues)

  return (
    <Modal
      open={open}
      onClose={handleCloseAndReset}
      aria-labelledby="quick-view-modal-title"
      aria-describedby="quick-view-modal-description"
    >
      <Box
        sx={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: { xs: "95%", sm: "90%" },
          maxWidth: 900,
          bgcolor: "background.paper",
          border: "none",
          boxShadow: 24,
          p: { xs: 2, sm: 3 },
          borderRadius: "10px",
          overflowY: "auto",
          maxHeight: "85vh",
          "&::-webkit-scrollbar": {
            display: "none",
          },
          scrollbarWidth: "none",
          msOverflowStyle: "none",
        }}
      >
        {/* Close Icon */}
        <IconButton
          onClick={handleCloseAndReset}
          sx={{
            position: "absolute",
            top: 8,
            right: 8,
            color: theme.palette.grey[700],
          }}
        >
          <CloseIcon />
        </IconButton>

        <Grid container spacing={3}>
          {/* Thumbnail Section */}
          <Grid item xs={4} md={1.5}>
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                gap: 1,
                height: "300px",
                overflow: "auto",
              }}
            >
              {thumbnailImages.map((img, index) => (
                <Box
                  key={index}
                  onClick={() => handleThumbnailClick(img)}
                  sx={{
                    width: "60px",
                    height: "60px",
                    borderRadius: "4px",
                    cursor: "pointer",
                    objectFit: "contain",
                    border:
                      mainImage === img
                        ? `2px solid ${theme.palette.primary.main}`
                        : "none",
                    transition: "all 0.2s ease",
                    "&:hover": { transform: "scale(1.05)" },
                  }}
                >
                  {loadingImages[index] ? (
                    <CircularProgress size={24} />
                  ) : (
                    <img
                      src={img}
                      alt={`Thumbnail ${index + 1}`}
                      onError={handleImageError}
                      onLoadStart={() => handleImageLoadStart(index)}
                      onLoad={() => handleImageLoadEnd(index)}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "contain",
                        borderRadius: "4px",
                      }}
                    />
                  )}
                </Box>
              ))}
            </Box>
          </Grid>

          {/* Main Image Section */}
          <Grid item xs={8} md={5.5}>
            <Box
              sx={{
                width: "100%",
                height: "300px",
                borderRadius: "8px",
                overflow: "hidden",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                // position: "relative",
              }}
            >
              <CardMedia
                component="img"
                alt={mainImage}
                width="100%"
                image={mainImage}
                onError={handleImageError}
                sx={{
                  objectFit: "cover",
                  borderRadius: "8px",
                  border: `0.5px solid ${themeConfig.colors.border}`,
                  height: { md: "100%", xs: "70%" },
                }}
              />
              {/*<img*/}
              {/*    src={mainImage}*/}
              {/*    alt="Main product view"*/}
              {/*    onError={handleImageError}*/}
              {/*    style={{ width: "100%", height: "100%", objectFit: "contain" }}*/}
              {/*/>*/}
            </Box>
          </Grid>

          {/* Product Details Section */}
          <Grid item xs={12} md={5}>
            <Typography variant="h6" fontWeight={600} mb={2}>
              {productDetails?.productTitle || "Product Title"}
            </Typography>
            <Typography variant="body2" color="text.secondary" mb={2}>
              {productDetails?.productDescription ||
                "Product description here."}
            </Typography>

            {/* Variations */}
            <Box>
              {attributeNames.map((attrName) => (
                <Box key={attrName}>
                  <Typography variant="h6" fontWeight={500}>
                    {attrName}
                  </Typography>
                  <Box
                    sx={{ display: "flex", gap: 1, mb: 2, flexWrap: "wrap" }}
                  >
                    {attributes
                      .filter((attr) => attr?.attribute?.name === attrName)
                      .map((attr) => (
                        <Box
                          key={attr.id}
                          onClick={() =>
                            handleAttributeSelect(attrName, attr.value)
                          }
                          sx={{
                            borderRadius: "5px",
                            cursor: "pointer",
                            "&:hover": {
                              transform: "scale(1.05)",
                              transition: "all 0.2s ease-in-out",
                            },
                          }}
                        >
                          <Chip
                            sx={{
                              width: "auto",
                              height: "35px",
                              padding: "0 8px",
                              border:
                                selectedAttributes[attrName] === attr.value
                                  ? `2px solid ${theme.palette.primary.main}`
                                  : `1px solid ${themeConfig.colors.border}`,
                              backgroundColor: themeConfig.colors.background.neutral,
                              color:
                                selectedAttributes[attrName] === attr.value
                                  ? themeConfig.colors.text.primary
                                  : themeConfig.colors.text.secondary,
                              "& .MuiChip-label": {
                                whiteSpace: "nowrap",
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                              },
                            }}
                            label={attr.value}
                            variant="outlined"
                            onClick={() =>
                              handleAttributeSelect(attrName, attr.value)
                            }
                          />
                        </Box>
                      ))}
                  </Box>
                </Box>
              ))}
            </Box>

            {/* Price */}
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 3 }}>
              <Typography variant="h5" color={theme.palette.primary.main}>
                {formatPrice(
                  productDetails?.combinations
                    ? currentStrikePrice - discountedPrice
                    : currentPrice
                )}
              </Typography>
              {productDetails?.discount && (
                <Typography
                  variant="body1"
                  color="text.secondary"
                  sx={{ textDecoration: "line-through" }}
                >
                  {formatPrice(currentStrikePrice)}
                </Typography>
              )}
            </Box>

            {/* Quantity component */}
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
              <Typography variant="h6" fontWeight={500}>
                Quantity
              </Typography>

              {!quotation && (
                <Typography
                  variant="body2"
                  sx={{
                    backgroundColor: themeConfig.colors.info.lighter,
                    padding: "2px 8px",
                    borderRadius: "12px",
                    fontSize: "10px",
                    color: themeConfig.colors.primary.main,
                  }}
                >
                  Minimum order quantity: {getCurrentMOQ()}
                </Typography>
              )}

              {/*<Typography*/}
              {/*    variant="body1"*/}
              {/*    sx={{*/}
              {/*    backgroundColor: "#f0f2ff",*/}
              {/*    padding: "4px 12px",*/}
              {/*    borderRadius: "16px",*/}
              {/*    fontWeight: 500,*/}
              {/*    display: "inline-flex",*/}
              {/*    alignItems: "center",*/}
              {/*    }}*/}
              {/*>*/}
              {/*    {Math.max(0, currentCombinationStock)} items*/}
              {/*</Typography>       */}
            </Box>

            {/* Quantity Selector and Remove Button */}
            {/* <Box
                            sx={{
                                display: "flex",
                                flexDirection: "row",
                                alignItems: "center",
                                gap: 1,
                                mb:2,
                            }}
                        > */}
            {/* Quantity Selector */}
            <Box sx={{ display: "flex", gap: 19 }}>
              <Box
                sx={{
                  backgroundColor: themeConfig.colors.background.neutral,
                  color: themeConfig.colors.text.secondary,
                  border: `solid 1.3px ${themeConfig.colors.border}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  borderRadius: "40px",
                  padding: "4px",
                  gap: "4px",
                  width: "40%",
                }}
              >
                <Typography
                  sx={{
                    cursor: "pointer",
                    userSelect: "none",
                    fontSize: "16px",
                    padding: "0 8px",
                  }}
                  onClick={handleDecrement}
                >
                  -
                </Typography>
                <input
                  type="number"
                  value={quantity === "" ? "" : quantity}
                  onChange={handleInputChange}
                  style={{
                    width: "40px",
                    textAlign: "center",
                    border: "none",
                    backgroundColor: "transparent",
                    fontSize: "12px",
                    outline: "none",
                  }}
                  disabled={loading}
                  min={quotation ? "1" : getCurrentMOQ()}
                  max={quotation ? undefined : currentCombinationStock}
                />
                <Typography
                  sx={{
                    cursor: "pointer",
                    userSelect: "none",
                    fontSize: "16px",
                    padding: "0 8px",
                  }}
                  onClick={handleIncrement}
                >
                  +
                </Typography>
              </Box>

              {/*<Box sx={{ display: "flex", gap: 1 }}>*/}
              {/*    <Box*/}
              {/*    onClick={handleFavoriteClick}*/}
              {/*    sx={{*/}
              {/*        width: 40,*/}
              {/*        height: 40,*/}
              {/*        borderRadius: "50%",*/}
              {/*        backgroundColor: "#F3F3F3",*/}
              {/*        display: "flex",*/}
              {/*        alignItems: "center",*/}
              {/*        justifyContent: "center",*/}
              {/*        cursor: "pointer",*/}
              {/*        transition: "all 0.2s ease",*/}
              {/*        "&:hover": {*/}
              {/*        transform: "scale(1.1)",*/}
              {/*        },*/}
              {/*    }}*/}
              {/*    >*/}
              {/*    /!* <Heart size={20} color="#000" /> *!/*/}
              {/*    <Heart*/}
              {/*        size={20}*/}
              {/*        onClick={toggleFavorite}*/}
              {/*        style={{*/}
              {/*        color: isFavorite ? theme.palette.primary.main : "gray",*/}
              {/*        fill:  isFavorite ? theme.palette.primary.main : "transparent",*/}
              {/*        backgroundColor: "transparent",*/}
              {/*        border: "none",*/}
              {/*        }}*/}
              {/*    />*/}
              {/*    </Box>*/}
              {/*</Box>*/}
            </Box>

            {errorMessage && (
              <Typography
                color="error"
                sx={{
                  fontSize: "12px",
                  mt: 1,
                  textAlign: "center",
                  width: "100%",
                  fontWeight: 500,
                  padding: "4px 8px",
                  backgroundColor: themeConfig.colors.error.lighter,
                  borderRadius: "4px",
                }}
              >
                {errorMessage}
              </Typography>
            )}

            {/* Remove Button */}
            {/* <IconButton
                                // onClick={handleDeleteClick}
                                sx={{
                                    color: themeConfig.colors.error.main,
                                    "&:hover": {
                                        backgroundColor: themeConfig.colors.error.lighter,
                                    },
                                }}
                            >
                                <Trash size={20} />
                            </IconButton> */}
            {/* </Box> */}

            {/* Actions */}
            <Box sx={{ display: "flex", gap: 2, mt: 3 }}>
              <Button
                fullWidth
                variant="contained"
                color="primary"
                disabled={!quotation}
                onClick={handleReqQuotation}
              >
                Request Quotation
              </Button>
            </Box>

            <Box sx={{ display: "flex", gap: 2, mt: 1 }}>
              <Button
                fullWidth
                variant="outlined"
                color="primary"
                disabled={!productDetails?.is_buy_enabled}
                onClick={handleAddToCart}
              >
                Add to Cart
              </Button>
            </Box>
          </Grid>
        </Grid>
      </Box>
    </Modal>
  );
}

export default QuickViewModal;
