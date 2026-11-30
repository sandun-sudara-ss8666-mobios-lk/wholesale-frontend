import {Alert, Box, Card, CardContent, CardMedia, Fab, Skeleton, Snackbar, Tooltip, Typography,} from "@mui/material";
import {Heart} from "lucide-react";
import {AddShoppingCart as AddShoppingCartIcon} from "@mui/icons-material";
import {alpha, useTheme} from "@mui/material/styles";
import React, {useEffect, useRef, useState} from "react";
import {useNavigate} from "@/lib/router";
import {useSelector} from "react-redux";
import ProductsService from "../../../service/product/ProductsService.js";
import useFormatPrice from "@/hooks/useShopCurrency.js";
import QuickViewModal from "../../quick-view-modal/QuickViewModal.jsx";
import {useCart} from "../../../utils/CartProvider.jsx";
import Swal from "sweetalert2";
import QuotationService from "../../../service/quotation/QuotationService.js";
import {useThemeConfig} from "../../../context/themeHooks.js";
import { useCurrentShopSlug } from "../../../utils/shopUtils.js";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
// import ApprovedIcon from "../../../public/verifiedIcon2.png";
//import { Visibility as VisibilityIcon } from '@mui/icons-material';

function ProductCard({
    // combinations,
    // eslint-disable-next-line react/prop-types
    discount,
    // eslint-disable-next-line react/prop-types
    discount_type,
    // eslint-disable-next-line react/prop-types
    productImg,
    // eslint-disable-next-line react/prop-types
    productTitle,
    // eslint-disable-next-line react/prop-types
    price,
    // eslint-disable-next-line react/prop-types
    productType,
    strikePrice,
    // eslint-disable-next-line react/prop-types
    slug,
    // eslint-disable-next-line react/prop-types
    brandName,
    // eslint-disable-next-line react/prop-types
    hoverImage,
    // eslint-disable-next-line react/prop-types
    id,
    // eslint-disable-next-line react/prop-types
    // variationId = null,
    vendorId,
    soldCount,
    stockCount,
    combinationId,
    productDescription,
    shopName,
    isWishlist,
    moq,
    isQuotationEnable,
    isNewProduct,
    BadgeLable,
    verified
}) {
  const formatPrice = useFormatPrice();
    const theme = useTheme();
   const { themeConfig} = useThemeConfig()
    const [isHovered, setIsHovered] = useState(false);
    const [isInCart, setIsInCart] = useState(false);
    const [isInWishList, setIsInWishList] = useState(isWishlist || false);
    const [isFavorite, setIsFavorite] = useState(isWishlist || false);
    const [isLoading, setIsLoading] = useState(false);
    const [isImageLoaded, setIsImageLoaded] = useState(false); // Track image load state
    const navigate = useNavigate();
    const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);
    const [value, setValue] = useState(4.5);
    const { cartProducts, fetchCartDetails, fetchQuotationCartDetails } =
        useCart();
    const { user: userAllDetails } = useSelector((state) => state.user);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [product, setProduct] = useState(null);

    const titleRef = useRef(null);
    const shopNameRef = useRef(null);
    const [isTitleTruncated, setIsTitleTruncated] = useState(false);
    const [isShopNameTruncated, setIsShopNameTruncated] = useState(false);

    // Access Redux user state
    const shopSlug = useCurrentShopSlug();
    const user = useSelector((state) => state.user.user);
    const accessToken = user?.access_token;

    const toggleFavorite = () => {
        setIsFavorite((prev) => !prev);
    };

    // Add state for alert management
    const [alertState, setAlertState] = useState({
        open: false,
        message: "",
        severity: "success",
    });

    const fetchProductData = async (productId) => {
        try {
            setIsLoading(true);
            const response = await ProductsService.getProduct({
                product_id: productId, // Pass the product ID dynamically
                page: "1",
                limit: "4",
            });
            if (response?.data) {
                setProduct(response?.data);
                return response.data;
            }
            return null;
        } catch (err) {
            console.error("Failed to fetch product:", err);
            return null;
        } finally {
            setIsLoading(false);
        }
    };

    const attributeValues = product?.attributeValue;
    const combinations = product?.combination;
    const image = product?.thumbnail;
    const additionalImages = product?.image;
    const currentStock = product?.current_stock;
    const is_buy_enabled = product?.is_buy_enabled;
    //const isWishList = product;

    // console.log("attributes values on product card : ",attributeValues)
    //console.log("combination images on product card : ",combinationImages)
    // console.log("is wishlist on product card : ", isWishlist);

    const handleCloseAlert = () => {
        setAlertState((prev) => ({ ...prev, open: false }));
    };

    // const handleProductClick = (openInNewWindow = false) => {
    //     const productUrl = `/products/${slug || "default-slug"}/${id || "default-id"}`;
    //     const vendorDetails = sessionStorage.getItem("vendorDetails");

    //     if (openInNewWindow) {
    //         if (vendorDetails) {
    //             localStorage.setItem("vendorDetailsBridge", vendorDetails);
    //         }

    //         window.open(productUrl, "_blank", "noopener,noreferrer");
    //     } else {
    //         navigate(productUrl);
    //     }
    // };

    // Check if text is truncated
    useEffect(() => {
        const checkTruncation = () => {
            if (titleRef.current) {
                setIsTitleTruncated(titleRef.current.scrollWidth > titleRef.current.clientWidth);
            }
            if (shopNameRef.current) {
                setIsShopNameTruncated(shopNameRef.current.scrollWidth > shopNameRef.current.clientWidth);
            }
        };

        // Check truncation after component mounts and on window resize
        checkTruncation();
        window.addEventListener('resize', checkTruncation);

        return () => window.removeEventListener('resize', checkTruncation);
    }, [productTitle, shopName]);


    const handleProductClick = (openInNewWindow = false) => {
        const productUrl = `/products/${slug || "default-slug"}/${id || "default-id"}`;
        const vendorDetails = JSON.parse(sessionStorage.getItem("vendorDetails"));
        if (openInNewWindow) {
            const newWindow = window.open(
                productUrl,
                "_blank"
                // "noopener,noreferrer"
            );

            if (newWindow) {
                // Save to window.name (lightweight storage per tab)
                newWindow.name = JSON.stringify({
                    vendorDetails,
                    vendorId
                });
            }
        } else {
            navigate(productUrl, { state: { vendorDetails, vendorId } });
        }
    };

    const handleMouseEnter = () => setIsHovered(true);
    const handleMouseLeave = () => setIsHovered(false);

    const handleProtectedProductAction = () => {
        if (!accessToken) {
            navigate(`/login`);
            return true;
        }

        if (combinationId) {
            const productUrl = `/products/${slug || "default-slug"}/${id || "default-id"}`;
            window.open(productUrl, "_blank", "noopener,noreferrer");
            return true;
        }

        return false;
    };

    const handleCartClick = async () => {
        if (combinationId) {
            const productUrl = `/products/${slug || "default-slug"}/${id || "default-id"}`;
            window.open(productUrl, "_blank", "noopener,noreferrer");
            return;
        }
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

        try {
            setIsLoading(true);

            // const cartResponse = await ProductsService.getCartList({
            //     user_id: user.id
            // });
            //
            // const existingCartItem = cartResponse.data?.[0]?.cart_product?.find(
            //     item => item.product_id === id
            // );
            //
            // if (existingCartItem) {
            //     Toast.fire({
            //         icon: "warning",
            //         title: `${productTitle} is already in your cart!`,
            //     });
            //     return;
            // }

            const response = await ProductsService.addProductToCart({
                user_id: user?.id ?? null,
                product_id: id,
                qty: 1,
                product: {
                    id,
                    name: productTitle,
                    thumbnail: productImg,
                    unit_price: price,
                    discount,
                    discount_type,
                    current_stock: stockCount,
                    slug,
                    minimum_order_qty: moq,
                },
            });

            if (response.status === 400) {
                Toast.fire({
                    icon: "warning",
                    title: response.message,
                });
                return; // **Prevent execution from reaching the catch block**
            }

            fetchCartDetails(user?.id ?? null);
            setIsInCart(true);

            Toast.fire({
                icon: "success",
                title: `${productTitle} added to cart successfully!`,
            });
        } catch (error) {
            const errorMessage =
                error.response?.data?.message || "Product is currently out of stock";
            Toast.fire({
                icon: "error",
                title: errorMessage,
            });
            console.error("Add to cart error:", error);
        } finally {
            setIsLoading(false);
            window.dispatchEvent(new Event("cart-updated"));
        }
    };
    const handleRequestQuotation = async () => {
        if (handleProtectedProductAction()) {
            return;
        }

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

        try {
            setIsLoading(true);
            var product_id = product?.id != null ? product?.id : id;
            var product_name = product?.name != null ? "Product" : "Product";
            const payload = {
                user_id: user.id,
                product_id: product_id,
                qty: 1,
            };

            // console.log("payload : ", payload);
            await QuotationService.addProductToCart(payload);

            fetchQuotationCartDetails(user.id);
            Toast.fire({
                icon: "success",
                title: `${product_name} added to quotation successfully!`,
            });
        } catch (error) {
            console.error("Failed to add product to quotation", error);
            Toast.fire({
                icon: "error",
                title: "Failed to add product to quotation",
            });
        } finally {
            setIsLoading(false);
            window.dispatchEvent(new Event("quotation-updated"));
            // dispatch(clearBuyNowData());
        }
    };

    // const handleCartClickRemove = async () => {
    //     if (!accessToken) {
    //         navigate("/login");
    //         return;
    //     }
    //     const Toast = Swal.mixin({
    //         toast: true,
    //         position: "top-end",
    //         showConfirmButton: false,
    //         timer: 3000,
    //         timerProgressBar: true,
    //         didOpen: (toast) => {
    //             toast.onmouseenter = Swal.stopTimer;
    //             toast.onmouseleave = Swal.resumeTimer;
    //         },
    //     });
    //
    //     try {
    //         setIsLoading(true);
    //
    //         await ProductsService.removeProductFromCart({
    //             user_id: user.id,
    //             product_id: id
    //         });
    //
    //         fetchCartDetails(userAllDetails.id);
    //         setIsInCart(false);
    //
    //         Toast.fire({
    //             icon: "success",
    //             title: `${productTitle} removed from cart successfully!!`,
    //         });
    //     } catch (error) {
    //         showAlert("Failed to remove product from cart!", "error");
    //         console.error("Remove from cart error:", error);
    //     } finally {
    //         setIsLoading(false);
    //     }
    // };

    const toggleCart = async () => {
        if (isLoading) return; // Prevent action if already loading

        try {
            await handleCartClick(); // Call handleCartClick once to toggle state
        } catch (error) {
            console.error("Error toggling cart:", error);
        }
    };

    const handleWishListToggle = async () => {
        if (!accessToken) {
            navigate(`/login`);
            return;
        }
        // if (combinationId) {
        //     const productUrl = `/products/${slug || "default-slug"}/${id || "default-id"}`;
        //     window.open(productUrl, "_blank", "noopener,noreferrer");
        //     return;
        // }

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

        try {
            setIsLoading(true);
            const currentWishlistState = isInWishList;

            if (currentWishlistState) {
                // Remove from Wishlist
                const response = await ProductsService.removeProductFromWishList({
                    user_id: user.id,
                    product_id: id,
                });

                if (response.status === 200) {
                    Toast.fire({
                        icon: "success",
                        title: `${productTitle} removed from Wish List`,
                    });
                    setIsInWishList(false);
                    // setIsFavorite(false);
                } else {
                    throw new Error("Failed to remove from Wish List");
                }
            } else {
                // Add to Wishlist
                const response = await ProductsService.addProductToWishlist({
                    user_id: user.id,
                    product_id: id,
                });
                if (response.status === 201) {
                    Toast.fire({
                        icon: "success",
                        title: `${productTitle} added to Wish List`,
                    });
                    setIsInWishList(true);
                    // setIsFavorite(true);
                } else {
                    throw new Error("Failed to add to Wish List");
                }
            }
        } catch (error) {
            Toast.fire({
                icon: "error",
                text: `${productTitle} Failed to update Wish List`,
            });
            console.error("Wish List error:", error);
        } finally {
            setIsLoading(false);
        }
    };

    // console.log("product view details on product card : ",product);

    useEffect(() => {
        const existingCartItem = cartProducts.some((item) => {
            const itemProductId = item?.product_id ?? item?.product?.id;
            const itemVariationId = item?.variation_id ?? item?.productAttributeCombination?.id;

            return (
                String(itemProductId) === String(id) &&
                (combinationId == null
                    ? itemVariationId == null
                    : String(itemVariationId) === String(combinationId))
            );
        });

        setIsInCart(existingCartItem);
    }, [id, combinationId, cartProducts]);

    const getFormattedDiscount = () => {
        if (!discount || discount <= 0) return null;

        if (discount_type === "FLAT") {
            return ` ${formatPrice(discount)}`;
        } else if (discount_type === "PERCENT") {
            return `${discount}%`;
        }
        return null;
    };

    // const handleQuickViewOpen = () => setIsQuickViewOpen(true);
    const handleQuickViewOpen = async (action) => {
        if (isLoading) return;
        const fetchedProduct = await fetchProductData(id);
        const hasCombinations = !!(fetchedProduct?.combination && fetchedProduct.combination.length > 0);

        if (hasCombinations) {
            setIsQuickViewOpen(true);
        } else if (action === "cart") {
            toggleCart();
        } else if (action === "quotation") {
            handleRequestQuotation();
        }
    };
    const handleQuickViewClose = () => {
        setIsQuickViewOpen(false);
    };

    const handleImageLoad = () => {
        setIsImageLoaded(true); // Set to true once the image has loaded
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

    useEffect(() => {
        const bridgedVendor = localStorage.getItem("vendorDetailsBridge");
        const alreadyHasSession = sessionStorage.getItem("vendorDetails");

        if (bridgedVendor && !alreadyHasSession) {
            // Move from localStorage to sessionStorage
            sessionStorage.setItem("vendorDetails", bridgedVendor);
            localStorage.removeItem("vendorDetailsBridge"); // optional cleanup
        }
    }, []);



    return (
        <>
            <Snackbar
                open={alertState.open}
                autoHideDuration={3000}
                onClose={handleCloseAlert}
                anchorOrigin={{ vertical: "top", horizontal: "right" }}
            >
                <Alert
                    onClose={handleCloseAlert}
                    severity={alertState.severity}
                    variant="outlined"
                    sx={{
                        width: "100%",
                        backgroundColor: themeConfig.colors.background.paper,
                    }}
                >
                    {alertState.message}
                </Alert>
            </Snackbar>

            <Card
               sx={{
                    height: { sm: "300px", md: "315px", lg: "365px" },
                    cursor: "pointer",
                    boxShadow: themeConfig.custom.shadow.z1,
                    bgcolor:  themeConfig.colors.primary.lighter,
                    borderRadius: "12px",
                    overflow: "hidden",
                    position: "relative",
                    "&:hover": {
                        boxShadow: themeConfig.custom.shadow.z8,
                        transform: "translateY(-2px)",
                        transition: "all 0.3s ease"
                    }
                }}
            >
                {!isImageLoaded && (
                    <Skeleton
                        variant="rectangular"
                        sx={{
                            height: { xs: 240 },
                            borderRadius: "10px",
                            backgroundColor: themeConfig.colors.background.neutral,
                        }}
                    />
                )}
                <Box sx={{ display: "flex", justifyContent: "center" }}>
                    {/* Product Image */}
                    <CardMedia
                        component="img" // Ensure this is explicitly set to render an <img> element
                        sx={{
                            height: { xs: 200, sm: 220, lg: 260 },
                            width: "100%",
                            objectFit: "cover",
                            transition: "transform 0.3s ease-in-out",
                            display: isImageLoaded ? "block" : "none",
                        }}
                        onClick={() => handleProductClick()}
                        onLoad={handleImageLoad}
                        onError={() => setIsImageLoaded(true)} // Ensure skeleton hides on error too
                        onMouseEnter={handleMouseEnter}
                        onMouseLeave={handleMouseLeave}
                        // src={isHovered && hoverImage ? hoverImage : productImg} // Conditionally use hoverImage
                        src={productImg} // Conditionally use hoverImage
                        alt={productTitle || "Product image"}
                    />
                </Box>
                {/* Container for Discount and Badge */}
                <Box
                    sx={{
                        position: "absolute",
                        top: 8,
                        left: 8,
                        display: "flex",
                        flexDirection: "column",
                        gap: "4px", // Adds spacing when both are present
                    }}
                >
                    {/* Discount View (Only if discount exists) */}
                    {discount != null && discount > 0 && (
                        <Box
                            sx={{
                                backgroundColor: theme.palette.error.main,
                                color: theme.palette.common.white,
                                padding: "5px 10px",
                                borderRadius: "5px",
                                display: "block",
                            }}
                            onClick={() => handleProductClick()}
                        >
                            <Typography sx={{ fontWeight: 700, fontSize: "12px" }}>
                                {getFormattedDiscount()}
                            </Typography>
                        </Box>
                    )}

                    {/* Badge View (Only if isNewProduct is "Y" and BadgeLabel exists) */}
                    {isNewProduct === "Y" && BadgeLable && (
                        <Box
                            sx={{
                                backgroundColor: BadgeLable === "NEW" ? "green" : "purple",
                                color: "white",
                                px: 1,
                                py: 0.5,
                                borderRadius: "5px",
                                fontSize: "11px",
                                fontWeight: 400,
                                display: "inline-block", // Allows width to adjust based on text length
                                width: "fit-content",
                            }}
                            onClick={() => handleProductClick()}
                        >
                            <Typography sx={{ fontWeight: 700, fontSize: "12px" }}>
                                {BadgeLable}
                            </Typography>
                        </Box>
                    )}
                </Box>

                <Box
                    sx={{
                        position: "absolute",
                        bottom: 16,
                        left: "50%",
                        transform: "translateX(-50%)",
                        opacity: isHovered ? 1 : 0,
                        transition: "opacity 0.3s ease-in-out",
                        zIndex: 2,
                    }}
                    onMouseEnter={handleMouseEnter}
                    onMouseLeave={handleMouseLeave}
                >
                    {/* Add Quick View Button if needed */}
                    {/*<Fab*/}
                    {/*        size="small"*/}
                    {/*        onClick={handleQuickViewOpen}*/}
                    {/*        sx={{*/}
                    {/*            backgroundColor: "#F3F3F3",*/}
                    {/*            "&:hover": {*/}
                    {/*                backgroundColor: "#F2F2F2",*/}
                    {/*            },*/}
                    {/*        }}*/}
                    {/*    >*/}
                    {/*        <VisibilityIcon />*/}
                    {/*    </Fab> */}
                </Box>
                {/* {productType != "Service" && (
                    <Box sx={{ position: "absolute", top: 8, right: 8 }}>
                        <Avatar
                            onClick={handleProductClick}
                            src={hoverImage}
                            sx={{ width: "35px", height: "35px", marginTop: "5px" }}
                        />
                    </Box>
                )} */}

                {/* {isQuotationEnable && (
                    <Box
                        sx={{
                            position: "absolute",
                            top: { xs: 62, lg: 120 },
                            right: { xs: 7, md: 7 },
                        }}
                    >
                        <Fab
                            aria-label="quotation"
                            onClick={() => handleQuickViewOpen("quotation")}
                            sx={{
                                boxShadow: "none",
                                width: "35px",
                                height: "35px",
                                backgroundColor: themeConfig.colors.background.neutral,
                                "&:hover": {
                                    backgroundColor: themeConfig.colors.border,
                                },
                            }}
                        >
                            <FileMinus
                                size={20}
                                // onClick={toggleFavorite}
                                style={{
                                    cursor: "pointer",
                                    color: themeConfig.colors.text.primary,
                                    fill: "none",
                                    backgroundColor: "transparent",
                                    border: "none",
                                    transition: "all 0.3s ease-in-out",
                                }}
                            />
                        </Fab>
                    </Box>
                )} */}
                {/*Favourite Fab*/}
                <Box
                    sx={{
                        position: "absolute",
                        top: productType != "Service" ? { xs: 100, lg: 160 } : { xs: 140, lg: 200 },
                        right: { xs: 7, md: 7 },
                    }}
                >
                    <Fab
                        aria-label="Add to favorites"
                        // onClick={() => handleQuickViewOpen('wishlist')}
                        onClick={handleWishListToggle}
                        sx={{
                            boxShadow: "none",
                            width: "35px",
                            height: "35px",
                            backgroundColor: themeConfig.colors.background.neutral,
                            "&:hover": {
                                backgroundColor: themeConfig.colors.background.neutral,
                            },
                        }}
                    >
                        {/* <Heart size={20} style={{ color: isWishlist ? "white" : "#000" }} /> */}
                        <Heart
                            size={20}
                            onClick={toggleFavorite}
                            style={{
                                color: isInWishList ? theme.palette.primary.main : themeConfig.colors.text.primary, // Change color based on wishlist state
                                fill: isInWishList ? theme.palette.primary.main : "none",
                                cursor: "pointer",
                                //     color:  "#000000",
                                // fill:   "none",
                                backgroundColor: "transparent",
                                border: "none",
                                transition: "all 0.3s ease-in-out",
                            }}
                        />
                    </Fab>
                </Box>
                {/*Add to cart Fab*/}
                {productType != "Service" &&
                    <Box sx={{ position: "absolute", top: { xs: 140, lg: 200 }, right: 8 }}>
                        {/*<Fab*/}
                        {/*    aria-label="Add to cart"*/}
                        {/*    onClick={() => handleQuickViewOpen("cart")}*/}
                        {/*    sx={{*/}
                        {/*        boxShadow: "none",*/}
                        {/*        width: "35px",*/}
                        {/*        height: "35px",*/}
                        {/*        backgroundColor: "#F3F3F3",*/}
                        {/*        "&:hover": {*/}
                        {/*            backgroundColor: "#F2F2F2",*/}
                        {/*        },*/}
                        {/*    }}*/}
                        {/*>*/}
                        {/*    <AddShoppingCartIcon size={20} style={{ color: "#000" }} />*/}
                        {/*</Fab>*/}
                        <Fab
                            aria-label="Add to cart"
                            // onClick={toggleCart}
                            onClick={() => handleQuickViewOpen('cart')}
                            sx={{
                                boxShadow: "none",
                                width: "35px",
                                height: "35px",
                                backgroundColor: themeConfig.colors.background.neutral,
                                "&:hover": {
                                    backgroundColor: themeConfig.colors.background.neutral,
                                },
                            }}
                        >
                            {isInCart ? (
                                <ShoppingCartIcon
                                    size={20}
                                    style={{ color: themeConfig.colors.text.primary }}
                                />
                            ) : (
                                <AddShoppingCartIcon
                                    size={20}
                                    style={{ color: themeConfig.colors.text.primary }}
                                />
                            )}
                        </Fab>
                    </Box>
                }
                {/*BTOB Authorized badge*/}
                {/* <Box sx={{ position: "absolute", top: { xs: 150, lg: 210 }, left: 8 }}>
          <img
            src={ApprovedIcon}
            alt="BTOB Authorized"
            style={{ width: "25px", height: "25px" }}
          />
        </Box> */}

                {/* {verified && (

                    <Box sx={{ position: "absolute", top: { xs: 150, lg: 210 }, left: 8 }}>
                        <Box
                            sx={{
                                backgroundColor: theme.palette.primary.main,
                                color: "white",
                                px: 1,
                                py: 0.5,
                                borderRadius: "5px",
                                fontSize: "12px",
                                fontWeight: 500,
                                display: "flex", // Align text and icon
                                alignItems: "center",
                                gap: "4px", // Small gap between text and icon
                            }}
                        >
                            Verified <Verified sx={{ fontSize: 16 }} />
                        </Box>
                    </Box>
                )} */}

                <CardContent sx={{p: "8px"}} onClick={() => handleProductClick()}>
                    {isTitleTruncated ? (
                        <Tooltip title={productTitle} arrow
                            slotProps={{
                                popper: {
                                    modifiers: [
                                        {
                                            name: 'offset',
                                            options: {
                                                offset: [0, -10], // Reduce gap between tooltip and element
                                            },
                                        },
                                    ],
                                },
                            }}>
                            <Typography
                                ref={titleRef}
                                fontWeight="500"
                                textAlign="start"
                                sx={{
                                    fontSize: "15px",
                                    overflow: "hidden",
                                    textOverflow: "ellipsis",
                                    whiteSpace: "nowrap",
                                }}
                                                                color={themeConfig.colors.text.primary}
                                                            >
                                                                {productTitle
                                                                    .toLowerCase()
                                                                    .split(" ")
                                                                    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
                                                                    .join(" ")}
                                                            </Typography>
                                                        </Tooltip>
                                                    ) : (
                                                        <Typography
                                                            ref={titleRef}
                                                            fontWeight="500"
                                                            textAlign="start"
                                                            sx={{
                                                                fontSize: "15px",
                                                                overflow: "hidden",
                                                                textOverflow: "ellipsis",
                                                                whiteSpace: "nowrap",
                                                            }}
                                                            color={themeConfig.colors.text.primary}
                        >
                            {productTitle
                                .toLowerCase()
                                .split(" ")
                                .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
                                .join(" ")}
                        </Typography>
                    )}

                    {/*Rating*/}
                    {/*<Box sx={{ display: "flex",alignItems:{xs:"start",md:'center'}, gap: 2, mt: "2px" ,flexDirection:{xs:'column',sm:'row'}}}>*/}
                    {/*    /!* MUI Rating Component *!/*/}
                    {/*    <Rating*/}
                    {/*        name="product-rating"*/}
                    {/*        value={value}*/}
                    {/*        precision={0.5}*/}
                    {/*        readOnly*/}
                    {/*        size="small"*/}
                    {/*        sx={{*/}
                    {/*            color: "#757575",*/}
                    {/*            "& .MuiRating-icon": { fontSize: "9px" }, // Adjust star icon size*/}
                    {/*            "& .MuiRating-iconEmpty": { fontSize: "9px" }, // Ensure empty stars also scale*/}
                    {/*        }}                            />*/}
                    {/*    <Typography fontWeight="500" color="gray" variant="p" sx={{display:{xs:'none',md:'block'}}}>*/}
                    {/*        {soldCount} Sold*/}
                    {/*    </Typography>*/}
                    {/*</Box>*/}

                    {/*Shop Details*/}
                    <Typography
                        fontWeight="500"
                        color="gray"
                        variant="p"
                        sx={{ display: { xs: "none", md: "block" } }}
                    >
                        {productDescription
                            ? productDescription.length > 20
                                ? productDescription.slice(0, 20) + "..."
                                : productDescription
                            : ""}
                    </Typography>

                    {/* Shop Name with conditional tooltip */}
                    {/* {isShopNameTruncated ? (
                        <Tooltip title={shopName} arrow>
                            <Typography
                                ref={shopNameRef}
                                fontWeight="500"
                                color="primary"
                                variant="p"
                                sx={{
                                    display: { xs: "none", md: "block" },
                                    overflow: "hidden",
                                    textOverflow: "ellipsis",
                                    whiteSpace: "nowrap",
                                    cursor: "pointer",
                                    "&:hover": {
                                        color: "primary.main"
                                    }
                                }}
                            >
                                {shopName}
                            </Typography>
                        </Tooltip>
                    ) : (
                        <Typography
                            ref={shopNameRef}
                            fontWeight="500"
                            color="primary"
                            variant="p"
                            sx={{
                                display: { xs: "none", md: "block" },
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "nowrap",
                                cursor: "pointer",
                                "&:hover": {
                                    color: "primary.main"
                                }
                            }}
                        >
                            {shopName}
                        </Typography>
                    )} */}

                    <Box
                        sx={{
                            display: "flex",
                            gap: 1,
                            mt: "2px",
                            alignItems: { xs: "start", md: "center" },
                        }}
                    >
                        <Typography
                            fontWeight="700"
                            sx={{
                                fontSize: "16px",
                                whiteSpace: "nowrap",
                                color: theme.palette.primary.main,
                                backgroundColor: alpha(theme.palette.primary.main, 0.08),
                                px: 1,
                                py: 0.25,
                                borderRadius: "8px",
                                lineHeight: 1.2,
                                boxShadow: `inset 0 0 0 1px ${alpha(theme.palette.primary.main, 0.12)}`,
                            }}
                        >
                            {formatPrice(price)}
                        </Typography>
                        {strikePrice > 0 && (
                            <Typography
                                fontWeight="500"
                                color={alpha(theme.palette.text.secondary, 0.75)}
                                sx={{
                                    textDecoration: "line-through",
                                    fontSize: "11px",
                                    whiteSpace: "nowrap",
                                    display: { xs: "none", md: "block" },
                                    alignSelf: "center",
                                }}
                            >
                                {formatPrice(strikePrice)}
                            </Typography>
                        )}
                    </Box>

                    {moq > 0 && (
                        <Box
                            sx={{
                                display: "flex",
                                gap: 1,
                                mt: "2px",
                                alignItems: { xs: "start", md: "center" },
                            }}
                        >
                            <Typography
                                fontWeight="500"
                                sx={{ fontSize: "13px", whiteSpace: "nowrap" }}
                            >
                                Min. order:
                            </Typography>
                            <Typography
                                fontWeight="500"
                                color={themeConfig.colors.text.disabled}
                                sx={{ fontSize: "13px", whiteSpace: "nowrap" }}
                            >
                                {moq}
                            </Typography>
                        </Box>
                    )}

                    {/*<Box sx={{ display: "flex",alignItems:{xs:"start",md:'center'}, justifyContent:'space-between', gap: 2, mt: "2px" ,flexDirection:{xs:'column',sm:'row'}}}>*/}

                    {/*<Avatar src={hoverImage} sx={{width:'30px',height:'30px'}}/>*/}

                    {/*<Box*/}
                    {/*    sx={{*/}
                    {/*        display: "flex",*/}
                    {/*        alignItems: "center",*/}
                    {/*        gap: 1,*/}
                    {/*    }}*/}
                    {/*>*/}
                    {/*    <Box*/}
                    {/*        sx={{*/}
                    {/*            width: "10px",*/}
                    {/*            height: "10px",*/}
                    {/*            backgroundColor: stockInfo.color,*/}
                    {/*            borderRadius: "50%",*/}
                    {/*            animation: stockCount > 10 ? "blink 1.5s infinite" : "none",*/}
                    {/*            "@keyframes blink": {*/}
                    {/*                "0%": { opacity: 1 },*/}
                    {/*                "50%": { opacity: 0.5 },*/}
                    {/*                "100%": { opacity: 1 },*/}
                    {/*            },*/}
                    {/*        }}*/}
                    {/*    />*/}
                    {/*    <Typography*/}
                    {/*        variant="body2"*/}
                    {/*        sx={{ color: stockInfo.color ,display:{xs:'none',md:'block'},whiteSpace:'nowrap' }}*/}
                    {/*    >*/}
                    {/*        {stockInfo.text}*/}

                    {/*    </Typography>*/}
                    {/*    <Typography*/}
                    {/*        variant="body2"*/}
                    {/*        sx={{ color:"#5d5348" ,display:{xs:'none',md:'block'},whiteSpace:'nowrap' }}*/}
                    {/*    >*/}

                    {/*    </Typography>*/}
                    {/*</Box>*/}
                    {/*    </Box>*/}

                    {/*<Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>*/}
                    {/*    /!*<Box sx={{ display: "flex", p: "4px", gap: 1, alignItems: "center", bgcolor: brandName ? theme.palette.primary.main : "transparent", borderRadius: "5px" }}>*!/*/}
                    {/*    /!*    <Typography variant="p" fontSize="12px" fontWeight={500} sx={{ color: "#fff",whiteSpace:'nowrap' }}>*!/*/}
                    {/*    /!*        {brandName && brandName.length > 12 ? `${brandName.slice(0, 12)}...` : brandName}*!/*/}
                    {/*    /!*    </Typography>*!/*/}
                    {/*    /!*</Box>*!/*/}
                    {/*    /!*<Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>*!/*/}
                    {/*    /!*    <Box sx={{*!/*/}
                    {/*    /!*        width: "10px",*!/*/}
                    {/*    /!*        height: "10px",*!/*/}
                    {/*    /!*        backgroundColor: "#279a4c",*!/*/}
                    {/*    /!*        borderRadius: "50%",*!/*/}
                    {/*    /!*        animation: "blink 1.5s infinite",*!/*/}
                    {/*    /!*        '@keyframes blink': {*!/*/}
                    {/*    /!*            '0%': { opacity: 1 },*!/*/}
                    {/*    /!*            '50%': { opacity: 0.5 },*!/*/}
                    {/*    /!*            '100%': { opacity: 1 },*!/*/}
                    {/*    /!*        },*!/*/}
                    {/*    /!*    }} />*!/*/}
                    {/*    /!*    <Typography variant="p" sx={{ color: "#279a4c",display:{xs:'none',md:'block'} }}>In Stock</Typography>*!/*/}
                    {/*    /!*</Box>*!/*/}
                    {/*    /!* Stock Info *!/*/}

                    {/*</Box>*/}
                </CardContent>
            </Card>
            <QuickViewModal
                open={isQuickViewOpen}
                handleClose={handleQuickViewClose}
                productDetails={{
                    id,
                    productTitle,
                    isWishlist,
                    price,
                    is_buy_enabled,
                    productImg,
                    combinations,
                    attributeValues,
                    image,
                    additionalImages,
                    currentStock,
                    strikePrice,
                    discount,
                    discount_type,
                    productDescription,
                }}
                quotation={isQuotationEnable}
            />
        </>
    );
}

export default ProductCard;
