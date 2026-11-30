import { useShopCurrency } from "@/hooks/useShopCurrency.js";
import {
    Box,
    Breadcrumbs,
    Button,
    Checkbox,
    CircularProgress,
    Drawer,
    Grid,
    MenuItem,
    Slider,
    Typography,
} from "@mui/material";
import ProductCard from "../../components/hot-card/ProductCards/ProductCard/index.jsx";
import { Link, useNavigate, useParams } from "@/lib/router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import ProductImage from "../../assets/img/productImg/product1.jpeg";
import ProductsService from "../../service/product/ProductsService.js";
import CategoryService from "../../service/category/CategoryService.js";
import DefaultProductImage from "../../assets/img/Product.png";
import CategoryVendorBanner from "../../components/banner/CategoryVendorBanner.jsx";
import FilterIcon from "../../assets/filterIcon.png";
import { getCurrentVendorId } from "../../utils/shopUtils.js";
import { useSelector } from "react-redux";
import { useThemeConfig } from "../../context/themeHooks.js";

const calculateDiscountedPrice = (unitPrice, discountType, discountValue) => {
    if (!unitPrice) return 0;
    if (discountType === "PERCENTAGE") {
        return unitPrice - unitPrice * (discountValue / 100);
    }
    if (discountType === "FLAT") {
        return unitPrice - discountValue;
    }
    return unitPrice;
};

function SubCategory() {
  const currency = useShopCurrency();
    const { themeConfig } = useThemeConfig();
    const navigate = useNavigate();
    const { categorySlug, categoryId, subSlug, subId, subSubSlug, subSubId } = useParams();
    const [newArrivalProducts, setNewArrivalProducts] = useState([]);
    const [subCategoriesList, setSubCategoriesList] = useState([]);
    const [selectedCategoryId, setSelectedCategoryId] = useState(null); // Track selected subcategory
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [hasMore, setHasMore] = useState(true);
    const [priceRange, setPriceRange] = useState([1, 1000000]);
    const [isLoading, setIsLoading] = useState(true);
    const [freeDeliveryTicked, setFreeDeliveryTicked] = useState(null); // Free delivery filter state
    const [page, setPage] = useState(1);  // Page for pagination
    const [fadeOut, setFadeOut] = useState(false);
    const observerRef = useRef(null);
    const [pickupTicked, setpickupTicked] = useState(null);
    const [shipTicked, setShipTicked] = useState(null);
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const vendorId = getCurrentVendorId()
    const { shopSlug } = useSelector((state) => state.shop)

    // Fetch products based on selected category and price range
    const fetchProducts = async () => {
        const startPrice = priceRange[0] === 0 && priceRange[1] === 1 ? 0.01 : priceRange[0];
        const endPrice = priceRange[0] === 0 && priceRange[1] === 1 ? 0.01 : priceRange[1];

        try {
            setLoading(true);
            const response = await ProductsService.getProductsList({
                category_id: categoryId,
                sub_category_id: subId,
                status: "ACTIVE",
                page: page,
                limit: 20,
                startPrice: startPrice,
                endPrice: endPrice,
                is_free_delivery: freeDeliveryTicked,
                is_pickup_available: pickupTicked !== null ? pickupTicked : undefined,
                is_shipping_available: shipTicked !== null ? shipTicked : undefined,
                sort_by: "LATEST",
                is_approved: "APPROVED",
                vendor_id: vendorId

            });

            if (!response?.data?.data) {
                throw new Error("Invalid response format from API");
            }

            const newProducts = response.data.data;

            // Append new products to the existing list to prevent duplicates
            setNewArrivalProducts((prevProducts) => {
                const uniqueProducts = [
                    ...prevProducts,
                    ...newProducts.filter(product => !prevProducts.some(p => p.id === product.id))
                ];
                return uniqueProducts;
            });


            // If no products are returned, set `hasMore` to false
            if (newProducts.length < 20) {
                setHasMore(false);
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const fetchSubSubCategories = async () => {

        try {
            // if (subId === "all") {
            //     setSubCategoriesList([]);
            //     return;
            // }
            const response = await CategoryService.getSubSubCategories({
                sub_category_id: subId,
                vendor_id: vendorId,
            });

            if (!response?.data) {
                throw new Error("Invalid response format from API");
            }

            setSubCategoriesList(response.data);
        } catch (err) {
            setError(err.message);
        }
    };

    // Handle price range changes
    const handlePriceRangeChange = (event, newValue) => {
        setPriceRange(newValue);
    };

    // Infinite scroll observer to load more products
    const lastProductRef = useCallback((node) => {
        if (loading || !hasMore) return;
        if (observerRef.current) observerRef.current.disconnect();
        observerRef.current = new IntersectionObserver((entries) => {
            if (entries[0].isIntersecting) {
                setPage((prevPage) => prevPage + 1); // Increment page when the last product is visible
            }
        });
        if (node) observerRef.current.observe(node);
    }, [loading, hasMore]);

    // Fetch products on categoryId change or freeDeliveryTicked change
    useEffect(() => {
        setNewArrivalProducts([]);  // Clear previous products
        setPage(1);  // Reset to first page
        fetchProducts();  // Fetch new products based on filters
    }, [categoryId, freeDeliveryTicked, selectedCategoryId, priceRange]);  // Ensure this listens to filter changes

    // Fetch subcategories when categoryId changes
    useEffect(() => {
        fetchSubSubCategories();
    }, [categoryId]);

    // Handle Category Selection (Subcategory checkboxes)
    const handleCategorySelect = (categorySlug, categoryId, subSlug, subId, subSubSlug, subSubId) => {
        navigate(`/categories/${categorySlug}/${categoryId}/${subSlug}/${subId}/${subSubSlug}/${subSubId}`);
    };

    // onClick={() => handleCategorySelect(categorySlug, categoryId, subSlug, subId, subcategory.slug, subcategory.id)}

    // Handle the Free Delivery filter change
    // const handleFreeDeliveryChange = (event) => {
    //     const isChecked = event.target.checked;
    //     setFreeDeliveryTicked(isChecked ? "true" : null); // Set the `freeDeliveryTicked` state based on checkbox
    // };

    return (
        <>
            {/* <Box
                sx={{
                    mt: {
                        xs: -2,
                    },
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    "& > div": {
                        // Target the inner Box of BannerCarousel
                        borderRadius: 0,

                    },
                }}
            >

                <CategoryVendorBanner categoryId={subId} type={"SUB_CATEGORY"}/>

            </Box> */}
            <Box mt={2}>
                {/*Breadcrumbs*/}
                <Breadcrumbs aria-label="breadcrumb" sx={{ mb: 1 }}>
                    <Link to={`/`} style={{ textDecoration: "none", color: "primary", fontWeight: 500 }}>
                        Home
                    </Link>
                    <Link
                        to={`/categories/${categorySlug}/${categoryId}`}
                        style={{ textDecoration: "none", color: "primary", fontWeight: 500 }}
                    >
                        <Typography sx={{ fontWeight: 500 }}>{categorySlug.replace(/-/g, " ").toUpperCase()}</Typography>
                    </Link>
                    <Link
                        to={`/categories/${categorySlug}/${categoryId}/${subSlug}/${subId}`}
                        style={{ textDecoration: "none", color: "inherit" }}
                    >
                        <Typography sx={{ color: themeConfig.colors.secondary.main, fontWeight: 500 }}>
                            {subSlug.replace(/-/g, " ").toUpperCase()}</Typography>
                    </Link>
                </Breadcrumbs>

                <Grid container mt={2} spacing={2}>
                    <Grid container sx={{ display: { xs: "flex", md: "none" } }} spacing={1}>
                        <Grid item xs={8} sm={4} ml={2}>
                            <Button onClick={() => setIsDrawerOpen(true)} fullWidth variant="outlined"
                                sx={{ fontSize: "10px" }}>FILTERS {" "} <img src={FilterIcon} style={{
                                    width: '15px',
                                    height: '15px',
                                    marginLeft: '5px'
                                }} />/ CATEGORIES</Button>
                        </Grid>
                    </Grid>
                    <Drawer anchor="left" open={isDrawerOpen} onClose={() => setIsDrawerOpen(false)}>
                        <Box width={250} p={2}>
                            <Typography sx={{ textAlign: "start" }} variant="h6">
                                FILTER BY
                            </Typography>
                            <Box sx={{ mt: 2, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                <Typography fontWeight={500} variant="subtitle1">
                                    Free Delivery
                                </Typography>
                                <Checkbox
                                    name="is_free_delivery"
                                    checked={freeDeliveryTicked === true}
                                    onChange={(e) => {
                                        // Reset page and product list when toggling free delivery filter
                                        setIsDrawerOpen(false);
                                        setFreeDeliveryTicked(e.target.checked ? true : null);
                                        setPage(1); // Reset page to 1
                                        setNewArrivalProducts([]); // Clear existing product list
                                        setHasMore(true); // Ensure pagination works properly again
                                    }}
                                />
                            </Box>
                            {/*Pickup-available*/}
                            <Box
                                sx={{
                                    // mt: 2,
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "center",
                                }}
                            >
                                <Typography fontWeight={500} variant="subtitle1">
                                    Pickup Available
                                </Typography>
                                <Checkbox
                                    name="is_pickup_available"
                                    checked={pickupTicked === true}
                                    onChange={(e) => {
                                        setIsDrawerOpen(false);
                                        setpickupTicked(e.target.checked ? true : null);
                                        setPage(1); // Reset page to 1
                                        setNewArrivalProducts([]); // Clear existing product list
                                        setHasMore(true); // Ensure pagination works properly again
                                        fetchProducts(true); // Call fetchProducts when pickup filter is toggled
                                    }}
                                />

                            </Box>
                            {/*Delivery available*/}
                            <Box
                                sx={{
                                    // mt: 2,
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "center",
                                }}
                            >
                                <Typography fontWeight={500} variant="subtitle1">
                                    Delivery Available
                                </Typography>
                                <Checkbox
                                    name="is_shipping_available"
                                    checked={shipTicked === true}
                                    onChange={(e) => {
                                        setIsDrawerOpen(false);
                                        setShipTicked(e.target.checked ? true : null);
                                        setPage(1); // Reset page to 1
                                        setNewArrivalProducts([]); // Clear existing product list
                                        setHasMore(true); // Ensure pagination works properly again
                                        fetchProducts(true); // Call fetchProducts when pickup filter is toggled
                                    }}
                                />

                            </Box>
                            <Typography sx={{ mt: 2 }} variant="subtitle1">
                                Price Range ({currency})
                            </Typography>
                            <Typography sx={{ mt: 1, fontWeight: 'bold' }} variant="body1">
                                Selected Range: {`${priceRange[0]} - ${priceRange[1]}`}
                            </Typography>
                            <Slider
                                value={priceRange}
                                onChange={(event, newValue) => {
                                    if (newValue[0] < newValue[1]) {
                                        setPriceRange(newValue);
                                    }
                                }}
                                valueLabelDisplay="auto"
                                valueLabelFormat={(value) => `${value} ${currency}`}
                                min={1}
                                max={1000000}
                                disableSwap
                            />


                            {/* Sub categories */}
                            {subCategoriesList.length > 0 && (
                                <Box sx={{
                                    display: 'flex',
                                    p: 1,
                                    backgroundColor: themeConfig.colors.background.neutral,
                                    borderRadius: 1,
                                    flexDirection: "column",
                                    // height: '100%',
                                }}>
                                    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                    </Box>
                                    <Typography sx={{ textAlign: "start" }} fontWeight={600} variant="subtitle1">
                                        Categories
                                    </Typography>
                                    <Box mt={1}>
                                        {subCategoriesList.map((subcategory) => (
                                            <MenuItem
                                                key={subcategory.id}
                                                sx={{
                                                    display: "flex",
                                                    flexDirection: "row",
                                                    gap: 1,
                                                    mt: 0.5,
                                                }}
                                                onClick={() => handleCategorySelect(categorySlug, categoryId, subSlug, subId, subcategory.slug, subcategory.id)}
                                            >
                                                {/*<Checkbox*/}
                                                {/*    checked={selectedCategoryId === subcategory.id} // Check if this category is selected*/}
                                                {/*/>*/}
                                                {subcategory.name}
                                            </MenuItem>
                                        ))}
                                    </Box>
                                </Box>
                            )}
                        </Box>
                    </Drawer>


                    <Grid item md={3} sx={{ borderRight: `1px solid ${themeConfig.colors.border}`, p: 2, display: { xs: "none", md: "block" } }}>
                        <Typography sx={{ textAlign: "start" }} variant="h6">
                            FILTER BY
                        </Typography>
                        <Box sx={{ mt: 2, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                            <Typography fontWeight={500} variant="subtitle1">
                                Free Delivery
                            </Typography>
                            <Checkbox
                                name="is_free_delivery"
                                checked={freeDeliveryTicked === true}
                                onChange={(e) => {
                                    // Reset page and product list when toggling free delivery filter
                                    setFreeDeliveryTicked(e.target.checked ? true : null);
                                    setPage(1); // Reset page to 1
                                    setNewArrivalProducts([]); // Clear existing product list
                                    setHasMore(true); // Ensure pagination works properly again
                                }}
                            />
                        </Box>
                        {/*Pickup-available*/}
                        <Box
                            sx={{
                                // mt: 2,
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                            }}
                        >
                            <Typography fontWeight={500} variant="subtitle1">
                                Pickup Available
                            </Typography>
                            <Checkbox
                                name="is_pickup_available"
                                checked={pickupTicked === true}
                                onChange={(e) => {
                                    setpickupTicked(e.target.checked ? true : null);
                                    setPage(1); // Reset page to 1
                                    setNewArrivalProducts([]); // Clear existing product list
                                    setHasMore(true); // Ensure pagination works properly again
                                    fetchProducts(true); // Call fetchProducts when pickup filter is toggled
                                }}
                            />

                        </Box>
                        {/*Delivery available*/}
                        <Box
                            sx={{
                                // mt: 2,
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                            }}
                        >
                            <Typography fontWeight={500} variant="subtitle1">
                                Delivery Available
                            </Typography>
                            <Checkbox
                                name="is_shipping_available"
                                checked={shipTicked === true}
                                onChange={(e) => {
                                    setShipTicked(e.target.checked ? true : null);
                                    setPage(1); // Reset page to 1
                                    setNewArrivalProducts([]); // Clear existing product list
                                    setHasMore(true); // Ensure pagination works properly again
                                    fetchProducts(true); // Call fetchProducts when pickup filter is toggled
                                }}
                            />

                        </Box>
                        <Typography sx={{ mt: 2 }} variant="subtitle1">
                            Price Range ({currency})
                        </Typography>
                        <Typography sx={{ mt: 1, fontWeight: 'bold' }} variant="body1">
                            Selected Range: {`${priceRange[0]} - ${priceRange[1]}`}
                        </Typography>
                        <Slider
                            value={priceRange}
                            onChange={(event, newValue) => {
                                if (newValue[0] < newValue[1]) {
                                    setPriceRange(newValue);
                                }
                            }}
                            valueLabelDisplay="auto"
                            valueLabelFormat={(value) => `${value} ${currency}`}
                            min={1}
                            max={1000000}
                            disableSwap
                        />


                        {/* Sub categories */}
                        {subCategoriesList.length > 0 && (
                            <Box sx={{
                                display: 'flex',
                                p: 1,
                                backgroundColor: themeConfig.colors.background.neutral,
                                borderRadius: 1,
                                flexDirection: "column",
                                // height: '100%',
                            }}>
                                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                </Box>
                                <Typography sx={{ textAlign: "start" }} fontWeight={600} variant="subtitle1">
                                    Categories
                                </Typography>
                                <Box mt={1}>
                                    {subCategoriesList.map((subcategory) => (
                                        <MenuItem
                                            key={subcategory.id}
                                            sx={{
                                                display: "flex",
                                                flexDirection: "row",
                                                gap: 1,
                                                mt: 0.5,
                                            }}
                                            onClick={() => handleCategorySelect(categorySlug, categoryId, subSlug, subId, subcategory.slug, subcategory.id)}
                                        >
                                            {/*<Checkbox*/}
                                            {/*    checked={selectedCategoryId === subcategory.id} // Check if this category is selected*/}
                                            {/*/>*/}
                                            {subcategory.name}
                                        </MenuItem>
                                    ))}
                                </Box>
                            </Box>
                        )}
                    </Grid>


                    <Grid item xs={12} md={9}>
                        <Grid container spacing={2}>
                            {newArrivalProducts.length > 0 ? (
                                newArrivalProducts.map((product, index) => {
                                    const isLastProduct = newArrivalProducts.length === index + 1;
                                    return (
                                        <Grid
                                            item
                                            xs={6}
                                            sm={4} md={4} lg={3} xl={3}
                                            key={product.id}
                                            ref={isLastProduct ? observerRef : null}
                                        >
                                            <ProductCard product={product} source_pricing={product.source_pricing}
                                                productImg={
                                                    product.thumbnail
                                                        ? `${process.env.NEXT_PUBLIC_BASE_URL}/media/${product.thumbnail}?type=brand`
                                                        : ProductImage
                                                }
                                                productTitle={product.name || "No Title"}
                                                price={calculateDiscountedPrice(
                                                    product.unit_price,
                                                    product.discount_type,
                                                    product.discount
                                                )}
                                                strikePrice={product.unit_price || 0}
                                                discount={product.discount || 0}
                                                discount_type={product.discount_type}
                                                slug={product.slug}
                                                id={product.id}
                                                brandName={product.brand?.name || "No Brand"}
                                                soldCount={product.order_count}
                                                stockCount={product.current_stock}
                                                hoverImage={
                                                    product.brand?.image
                                                        ? `${process.env.NEXT_PUBLIC_BASE_URL}/media/${product.brand?.image}?type=brand`
                                                        : DefaultProductImage
                                                }
                                                productDescription={product.short_description || ""}
                                                moq={product.minimum_order_qty}
                                                isNewProduct={product.is_new_product}
                                                BadgeLable={product.badge_label}
                                                verified={product.shop?.vendor?.is_verified === "Y" ? true : false}
                                                productType={product.product_type?.name || "Physical"}
                                                shopName={product.shop?.name || ""}

                                            />
                                        </Grid>
                                    );
                                })
                            ) : (
                                <Box sx={{
                                    display: 'flex',
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    flexDirection: 'column',
                                    width: '100%'
                                }}>
                                    {/*<img src={NoOrderIcon} alt="No products found" style={{ width: '80px', height: '80px' }} />*/}
                                    {/*<Typography sx={{ textAlign: 'center', width: '100%', mt: 2 }}>*/}
                                    {/*    No products found*/}
                                    {/*</Typography>*/}
                                </Box>
                            )}
                            {loading && (
                                <Box sx={{ display: "flex", justifyContent: "center", width: "100%" }}>
                                    <CircularProgress />
                                </Box>
                            )}
                            {!hasMore && !loading && (
                                <Typography sx={{ textAlign: "center", width: "100%", mt: 2 }}>
                                    No more products to load
                                </Typography>
                            )}

                        </Grid>
                    </Grid>
                </Grid>
            </Box>
        </>
    );
}

export default SubCategory;
