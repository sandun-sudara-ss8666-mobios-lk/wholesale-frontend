import { useEffect, useState } from "react";
import { Box, Grid, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import FavouriteItem from "../../components/item_cards/favourite-item-card.jsx";
import ProductsService from "../../service/product/ProductsService.js";
import { useSelector } from "react-redux";
import ProductImage from "../../assets/img/Product.png";
import NoOrderIcon from "../../assets/noOrders.png"
import { useThemeConfig } from "../../context/themeHooks.js";

function Favorite() {
    const { themeConfig } = useThemeConfig();
    const { t } = useTranslation();
    const [selectAll, setSelectAll] = useState(false);
    const [checkedItems, setCheckedItems] = useState({});
    const [wishList, setWishList] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const { user: userAllDetails } = useSelector((state) => state.user);


    // Fetch wishlist data
    const fetchWishList = async () => {
        try {
            setLoading(true);
            setError(null);

            const response = await ProductsService.getWishList({
                user_id: userAllDetails?.id,
            });

            const data = response?.data;
            console.log("Wish List Data:", response);

            const wishListData = Array.isArray(data?.[0]?.wish_list_product)
                ? data[0].wish_list_product
                : [];

            console.log("dddddddddd:", wishListData)
            setWishList(wishListData);
        } catch (err) {
            console.error("Error fetching Wish List details:", err.message);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    // Fetch wishlist when user details are available
    useEffect(() => {
        if (userAllDetails?.id) {
            fetchWishList();
        }
    }, [userAllDetails?.id]);

    const calculateDiscountedPrice = (price, discountType, discount) => {
        if (discountType === "PERCENT") {
            return price - (price * discount) / 100;
        } else if (discountType === "FLAT") {
            return price - discount;
        }
        return price;
    };

    // Handle Select All Checkbox
    const handleSelectAll = () => {
        const newCheckedState = !selectAll;
        setSelectAll(newCheckedState);
        setCheckedItems(
            wishList.reduce((acc, item) => {
                acc[item.id] = newCheckedState;
                return acc;
            }, {})
        );
    };

    // Handle individual item checkbox
    const handleItemCheck = (id) => {
        setCheckedItems((prevState) => ({
            ...prevState,
            [id]: !prevState[id],
        }));
    };

    // Add state for alert management
    const [alertState, setAlertState] = useState({
        open: false,
        message: '',
        severity: 'success',
    });

    const handleCloseAlert = () => {
        setAlertState((prev) => ({ ...prev, open: false }));
    };

    const showAlert = (message, severity = 'success') => {
        setAlertState({
            open: true,
            message,
            severity,
        });
    };

    return (
        <>
            <Grid container>
                <Grid item xs={12} md={7}>
                    <Typography variant="h6" fontWeight={600}>
                        {t("Wishlist ")} ({wishList.length})
                    </Typography>
                </Grid>
                {/*<Grid item xs={12} md={5}>*/}
                {/*    <TextField*/}
                {/*        placeholder="Search What You Need"*/}
                {/*        fullWidth*/}
                {/*        sx={{*/}
                {/*            "& .MuiOutlinedInput-root": {*/}
                {/*                borderRadius: "30px",*/}
                {/*                height: "40px",*/}
                {/*                mt: "5px",*/}
                {/*            },*/}
                {/*        }}*/}
                {/*        InputProps={{*/}
                {/*            endAdornment: (*/}
                {/*                <InputAdornment position="start">*/}
                {/*                    <SearchIcon />*/}
                {/*                </InputAdornment>*/}
                {/*            ),*/}
                {/*        }}*/}
                {/*    />*/}
                {/*</Grid>*/}
            </Grid>

            {/*<Box sx={{ display: "flex", alignItems: "center", gap: 1, mt: 2 }}>*/}
            {/*    <Checkbox onChange={handleSelectAll} checked={selectAll} />*/}
            {/*    <Typography variant="body1">*/}
            {/*        {t("selectAll")} ({wishList.length})*/}
            {/*    </Typography>*/}
            {/*</Box>*/}

            <Grid container spacing={2} ml="2px" sx={{
                overflowY: "auto",
                maxHeight: "calc(100vh - 100px)",
                p: { md: 2, xs: 1 },
                mt: "3px",
                width: "100%",
                height: "510px",
                bgcolor: themeConfig.colors.background.neutral,
                borderRadius: '10px',
            }}>
                {loading ? (
                    <Typography>Loading...</Typography>
                ) : error ? (
                    <Typography color="error">{error}</Typography>
                ) : wishList.length === 0 ? (
                    <Box
                        sx={{
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            justifyContent: "center",
                            width: "100%",
                            minHeight: "100%",
                            flex: 1,
                            gap: 1,
                        }}
                    >
                        <img src={NoOrderIcon.src} alt="No orders found" style={{ width: '80px', height: '80px' }} />
                        <Typography variant="body2" color="textSecondary" sx={{ textAlign: 'center' }}>
                            No items in your wishlist.
                        </Typography>
                    </Box>
                ) : (
                    wishList.map((product) => {
                        const variation = product.productAttributeCombination;
                        const sellerImage = `${process.env.NEXT_PUBLIC_BASE_URL}/media/${product?.product?.shop?.image}?type=profile`
                        const sellerDetails = product?.product?.shop || {}; // Ensure sellerDetails is defined

                        const productImage = variation?.image
                            ? `${process.env.NEXT_PUBLIC_BASE_URL}/media/${variation.image}?type=brand`
                            : product.product.thumbnail
                                ? `${process.env.NEXT_PUBLIC_BASE_URL}/media/${product.product.thumbnail}?type=brand`
                                : ProductImage;

                        const productPrice = variation
                            ? calculateDiscountedPrice(variation.price, product.product.discount_type, product.product.discount)
                            : calculateDiscountedPrice(product.product.unit_price, product.product.discount_type, product.product.discount);

                        return (
                            <Grid item xs={12} md={12} key={product.product.id} overflowY="auto">
                                <Box sx={{ borderRadius: "10px" }}>
                                    <Box >
                                        <FavouriteItem
                                            itemImage={productImage}
                                            item={product.product.name || "No Item Name"}
                                            description1={product.product.short_description || "No Description"}
                                            sellerId={sellerDetails.id || ""} // Default to empty string if undefined
                                            sellerName={sellerDetails.name || ""} // Default to empty string if undefined
                                            sellerProfilePic={sellerImage || ""} // Default to empty string if undefined
                                            price={productPrice}
                                            strikePrice={product.product.discount ? product.product.unit_price : 0}
                                            fetchWishList={fetchWishList}
                                            variationId={variation ? variation.id : null} // Ensures null is passed if variation is undefined
                                            isDisableBuyNow={product?.product?.is_buy_enabled}
                                            id={product.product.id}
                                            wishListId={product.id}
                                            isDeleted={product.product.is_deleted}

                                        />
                                    </Box>
                                </Box>
                            </Grid>
                        );
                    })
                )}
            </Grid>




        </>
    );
}

export default Favorite;
