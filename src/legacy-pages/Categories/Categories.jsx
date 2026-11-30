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
import { Link, useLocation, useNavigate, useParams } from "@/lib/router";
import { useCallback, useEffect, useRef, useState } from "react";
import ProductImage from "../../assets/img/productImg/product1.jpeg";
import ProductsService from "../../service/product/ProductsService.js";
import CategoryService from "../../service/category/CategoryService.js";
import DefaultProductImage from "../../assets/img/Product.png";
import CategoryVendorBanner from "../../components/banner/CategoryVendorBanner.jsx";
import FilterIcon from "../../assets/filterIcon.png"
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

function Categories() {
  const currency = useShopCurrency();
    const { themeConfig } = useThemeConfig();
    const { categorySlug, categoryId } = useParams();
    const navigate = useNavigate();
    const { state } = useLocation();        // <-- grab the state
    const { vendor_id, product_id } = state || {};
    const vendorId = getCurrentVendorId()
    const { shopSlug } = useSelector((state) => state.shop)

    const [newArrivalProducts, setNewArrivalProducts] = useState([]);
    const [subCategoriesList, setSubCategoriesList] = useState([]);
    const [selectedCategoryId, setSelectedCategoryId] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [hasMore, setHasMore] = useState(true);
    const [priceRange, setPriceRange] = useState([1, 1000000]);
    const [freeDeliveryTicked, setFreeDeliveryTicked] = useState(null);
    const [pickupTicked, setpickupTicked] = useState(null);
    const [shipTicked, setShipTicked] = useState(null);

    const [page, setPage] = useState(1);
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);

    const observerRef = useRef(null);

    // Fetch products based on selected category and price range
    const fetchProducts = async (reset = false) => {
        const startPrice = priceRange[0] === 0 && priceRange[1] === 1 ? 0.01 : priceRange[0];
        const endPrice = priceRange[0] === 0 && priceRange[1] === 1 ? 0.01 : priceRange[1];

        try {
            setLoading(true);
            const response = await ProductsService.getProductsList({
                name: categoryId === "all" ? categorySlug : null,
                category_id: categoryId === "all" ? null : categoryId,
                vendor_id: vendorId,
                product_id,
                sub_category_id: selectedCategoryId || null,
                status: "ACTIVE",
                is_approved: "APPROVED",
                page: page,
                limit: 20,
                startPrice: startPrice,
                endPrice: endPrice,
                is_free_delivery: freeDeliveryTicked,
                // is_pickup_available: pickupTicked !== null ? pickupTicked : undefined, // Ensure it's passed as true/false or omitted if null
                // is_shipping_available: shipTicked !== null ? shipTicked : undefined, // Ensure it's passed as true/false or omitted if null
                is_pickup_available: pickupTicked, // Ensure it's passed as true/false or omitted if null
                is_shipping_available: shipTicked, // Ensure it's passed as true/false or omitted if null
                sort_by: "LATEST",

            });

            if (!response?.data?.data) {
                throw new Error("Invalid response format from API");
            }

            const newProducts = response.data.data;

            setNewArrivalProducts((prevProducts) =>
                reset ? newProducts : [...prevProducts, ...newProducts]
            );

            if (newProducts.length < 10) {
                setHasMore(false);
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    // Fetch subcategories for the selected category
    const fetchSubCategories = async () => {
        try {
            if (categoryId === "all") {
                setSubCategoriesList([]);
                return;
            }
            const response = await CategoryService.getSubCategories({
                category_id: categoryId,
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

    // Fetch subcategories when categoryId changes
    useEffect(() => {
        fetchSubCategories();
    }, [categoryId]);

    // Reset product list when filters change
    useEffect(() => {
        // Reset the page to 1 and clear the existing product list when filters change
        setPage(1);
        setNewArrivalProducts([]);
        setHasMore(true);
        fetchProducts(true);
    }, [categoryId, freeDeliveryTicked, pickupTicked, shipTicked, selectedCategoryId, priceRange]);

    // Fetch more products when reaching the bottom
    const lastProductRef = useCallback(
        (node) => {
            if (loading || !hasMore) return;

            if (observerRef.current) observerRef.current.disconnect();

            observerRef.current = new IntersectionObserver((entries) => {
                if (entries[0].isIntersecting) {
                    setPage((prevPage) => prevPage + 1);
                }
            });

            if (node) observerRef.current.observe(node);
        },
        [loading, hasMore]
    );

    useEffect(() => {
        if (page > 1) fetchProducts();
    }, [page]);

    const handleCategorySelect = (categorySlug, categoryId, subSlug, subId) => {
        navigate(`/categories/${categorySlug}/${categoryId}/${subSlug}/${subId}`);
    };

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
                    height: { xs: "auto", md: "100%" },
                    "& > div": {
                        // Target the inner Box of BannerCarousel
                        borderRadius: 0,

                    },
                }}
            >

                <CategoryVendorBanner categoryId={categoryId} type={"CATEGORY"} />
            </Box> */}


            <Box mt={2}>
                <Breadcrumbs aria-label="breadcrumb" sx={{ mb: 3, color: "primary" }}>
                    <Link to={`/`} style={{ textDecoration: "none", color: "primary", fontWeight: 500 }}>
                        Home
                    </Link>
                    <Link
                        to={`/categories/${categorySlug}/${categoryId}`}
                        style={{ textDecoration: "none", }}
                    >
                        <Typography sx={{ color: themeConfig.colors.secondary.main, fontWeight: 500 }}>
                            {categorySlug.replace(/-/g, " ").toUpperCase()}
                        </Typography>
                    </Link>
                </Breadcrumbs>
                {/*Filter Button*/}
                <Grid container sx={{ display: { xs: "flex", md: "none" } }} spacing={1}>
                    <Grid item xs={8} sm={4}>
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
                        {/*Free Delivary*/}
                        <Box
                            sx={{
                                mt: 2,
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                            }}
                        >
                            <Typography fontWeight={500} variant="subtitle1">
                                Free Delivery
                            </Typography>
                            {/* <Checkbox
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
                        /> */}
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
                            {/* <Checkbox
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
                        /> */}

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


                        {/* Subcategories */}
                        {subCategoriesList.length > 0 && (
                            <Box sx={{
                                display: 'flex',
                                p: 1,
                                backgroundColor: themeConfig.colors.background.neutral,
                                borderRadius: 1,
                                flexDirection: "column",
                                // height: '100%',
                            }}>
                                <Typography fontWeight={600} variant="subtitle1">
                                    Categories
                                </Typography>
                                <Box mt={1}>
                                    {subCategoriesList.map((subcategory) => (
                                        <MenuItem
                                            key={subcategory.id}
                                            onClick={() =>
                                                handleCategorySelect(
                                                    categorySlug,
                                                    categoryId,
                                                    subcategory.name,
                                                    subcategory.id
                                                )
                                            }
                                        >
                                            {subcategory.name}
                                        </MenuItem>
                                    ))}
                                </Box>
                            </Box>
                        )}
                    </Box>
                </Drawer>

                <Grid container mt={2} spacing={2}>
                    {/* Left Sidebar - Filters */}
                    <Grid item sm={4} md={3}
                        sx={{ borderRight: `1px solid ${themeConfig.colors.border}`, p: 2, display: { xs: "none", md: "block" } }}>
                        <Typography sx={{ textAlign: "start" }} variant="h6">
                            FILTER BY
                        </Typography>

                        {/*Free Delivary*/}
                        <Box
                            sx={{
                                mt: 2,
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                            }}
                        >
                            <Typography fontWeight={500} variant="subtitle1">
                                Free Delivery
                            </Typography>
                            {/* <Checkbox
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
                /> */}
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
                            {/* <Checkbox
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
                /> */}
                            <Checkbox
                                name="is_pickup_available"
                                checked={pickupTicked === true}
                                onChange={(e) => {
                                    setIsDrawerOpen(false);
                                    setpickupTicked(e.target.checked ? true : null);
                                    setPage(1); // Reset page to 1
                                    setNewArrivalProducts([]); // Clear existing product list
                                    setHasMore(true); // Ensure pagination works properly again
                                    //fetchProducts(true); // Call fetchProducts when pickup filter is toggled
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
                                    //fetchProducts(true); // Call fetchProducts when pickup filter is toggled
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


                        {/* Subcategories */}
                        {subCategoriesList.length > 0 && (
                            <Box sx={{
                                display: 'flex',
                                p: 1,
                                backgroundColor: themeConfig.colors.background.neutral,
                                borderRadius: 1,
                                flexDirection: "column",
                                // height: '100%',
                            }}>
                                <Typography fontWeight={600} variant="subtitle1">
                                    Categories
                                </Typography>
                                <Box mt={1}>
                                    {subCategoriesList.map((subcategory) => (
                                        <MenuItem
                                            key={subcategory.id}
                                            onClick={() =>
                                                handleCategorySelect(
                                                    categorySlug,
                                                    categoryId,
                                                    subcategory.name,
                                                    subcategory.id
                                                )
                                            }
                                        >
                                            {subcategory.name}
                                        </MenuItem>
                                    ))}
                                </Box>
                            </Box>
                        )}
                    </Grid>

                    {/* Products Grid */}
                    <Grid item xs={12} md={9}>

                        <Grid container spacing={2}>
                            {newArrivalProducts.map((product, index) => {
                                const isLastProduct = newArrivalProducts.length === index + 1;
                                return (
                                    <Grid
                                        item
                                        xs={6}
                                        sm={4} md={4} lg={3} xl={3}
                                        key={product.id}
                                        ref={isLastProduct ? lastProductRef : null}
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
                                            isQuotationEnable={product.is_quotation_enabled}
                                        />
                                    </Grid>
                                );
                            })}
                        </Grid>
                        {loading && (
                            <CircularProgress
                                sx={{ display: "block", margin: "20px auto" }}
                            />
                        )}
                        {!hasMore && !loading && (
                            <Typography textAlign="center" mt={2}>
                                No more products to load
                            </Typography>
                        )}
                    </Grid>
                </Grid>
            </Box>
        </>
    );
}

export default Categories;
