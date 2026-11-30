import { Alert, Box, Checkbox, CircularProgress, Grid, Typography, } from "@mui/material";
import ProductCard from "../../components/hot-card/ProductCards/ProductCard/index.jsx";
import { useLocation, useParams } from "@/lib/router";
import { useCallback, useEffect, useRef, useState } from "react";
import ProductImage from "../../assets/img/productImg/product1.jpeg";
import ProductsService from "../../service/product/ProductsService.js";
import DefaultProductImage from "../../assets/img/Product.png";
import { useDispatch, useSelector } from "react-redux";
import { setSearch } from "../../features/searchSlice.js";
import {useThemeConfig} from "../../context/themeHooks.js";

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

function VendorCategorySearch() {
    const {themeConfig} = useThemeConfig();
    const dispatch = useDispatch();
    const searchRedux = useSelector((state) => state.search);
    const { categorySlug, categoryId } = useParams();
    const location = useLocation();
    const [newArrivalProducts, setNewArrivalProducts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const [priceRange, setPriceRange] = useState([1, 1000000]);
    const [filters, setFilters] = useState({
        is_free_delivery: null,
        is_pickup_available: null,
        is_shipping_available: null,
    });

    const vendorIdFromPath = categorySlug && !isNaN(categorySlug) ? categorySlug : null;
    const vendorIdFromQuery = new URLSearchParams(location.search).get("vendor_id");
    const { vendorId: vendorIdParam } = useParams();
    const vendorId = vendorIdParam ? parseInt(vendorIdParam) : null;
    const observerRef = useRef(null);

    console.log("zzzzz", vendorId)

    useEffect(() => {
        if (categorySlug && categoryId) {
            dispatch(setSearch({ searchSlug: categorySlug, categoryId: categoryId }));
        }
    }, []);

    useEffect(() => {
        setPage(1);
        setNewArrivalProducts([]);
        setHasMore(true);
        fetchProducts(true);
    }, [searchRedux.searchSlug, searchRedux.categoryId, filters, priceRange]);

    useEffect(() => {
        if (page > 1) {
            fetchProducts();
        }
    }, [page]);

    const fetchProducts = async (reset = false) => {
        try {
            setLoading(true);
            const response = await ProductsService.getProductsList({
                name:
                    searchRedux.searchSlug === "all"
                        ? null
                        : searchRedux.searchSlug.toLowerCase().replace(/-/g, " "),
                category_id: searchRedux.categoryId === "all" ? null : searchRedux.categoryId,
                vendor_id: vendorId,
                status: "ACTIVE",
                is_approved: "APPROVED",
                sort_by: "LATEST",
                page: page,
                limit: 20,
                startPrice: priceRange[0],
                endPrice: priceRange[1],
                ...filters,
            });

            if (!response?.data?.data) throw new Error("Invalid response format from API");

            const newProducts = response.data.data;
            setNewArrivalProducts((prev) => (reset ? newProducts : [...prev, ...newProducts]));
            setHasMore(newProducts.length >= 10);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleFilterChange = (event) => {
        const { name, checked } = event.target;
        setFilters((prev) => ({
            ...prev,
            [name]: checked ? true : null,
        }));
        setPage(1);
        setNewArrivalProducts([]);
        setHasMore(true);
    };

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

    return (
        <Box sx={{ px: { xs: 0, sm: 4, md: 6, lg: 0, xl: 10 } }}>
            <Typography sx={{ textAlign: "start" }} variant="h6">
                {searchRedux.searchSlug.replace(/-/g, " ").toUpperCase()}
            </Typography>
            <Grid container mt={2} spacing={2}>
                <Grid item md={2} sx={{ borderRight: `1px solid ${themeConfig.colors.border}`, p: 2, display: { xs: "none", md: "block" } }}>
                    <Typography sx={{ textAlign: "start" }} variant="h6">FILTER BY</Typography>
                    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <Typography fontWeight={500} variant="subtitle1">Free Delivery</Typography>
                        <Checkbox name="is_free_delivery" checked={filters.is_free_delivery === true} onChange={handleFilterChange} />
                    </Box>
                    {/* <Box sx={{display: "flex", justifyContent: "space-between", alignItems: "center"}}>
                      <Typography fontWeight={500} variant="subtitle1">Pickup Available</Typography>
                      <Checkbox name="is_pickup_available" checked={filters.is_pickup_available === true} onChange={handleFilterChange} />
                  </Box>
                  <Box sx={{display: "flex", justifyContent: "space-between", alignItems: "center"}}>
                      <Typography fontWeight={500} variant="subtitle1">Delivery Available</Typography>
                      <Checkbox name="is_shipping_available" checked={filters.is_shipping_available === true} onChange={handleFilterChange} />
                  </Box> */}
                </Grid>

                <Grid item md={10}>
                    <Grid container spacing={2}>
                        {newArrivalProducts.length === 0 && !loading ? (
                            <Grid item xs={12} sx={{ textAlign: "center" }}>
                                <Alert severity="info">No products available</Alert>
                            </Grid>
                        ) : (
                            newArrivalProducts.map((product, index) => {
                                const isLastProduct = newArrivalProducts.length === index + 1;
                                return (
                                    <Grid
                                        item
                                        key={product.id}
                                        ref={isLastProduct ? lastProductRef : null}
                                        xs={6}
                                        sm={6} md={4} lg={3} xl={3}
                                    >
                                        <ProductCard product={product} source_pricing={product.source_pricing}
                                            productImg={product.thumbnail ? `${process.env.NEXT_PUBLIC_BASE_URL}/media/${product.thumbnail}?type=brand` : ProductImage}
                                            productTitle={product.name || "No Title"}
                                            price={calculateDiscountedPrice(product.unit_price, product.discount_type, product.discount)}
                                            strikePrice={product.unit_price || 0}
                                            discount={product.discount || 0}
                                            discount_type={product.discount_type}
                                            slug={product.slug}
                                            id={product.id}
                                            brandName={product.brand?.name || "No Brand"}
                                            soldCount={product.order_count}
                                            stockCount={product.current_stock}
                                            hoverImage={product.brand?.image ? `${process.env.NEXT_PUBLIC_BASE_URL}/media/${product.brand?.image}?type=brand` : DefaultProductImage}
                                            productDescription={product.short_description || ""}
                                            moq={product.minimum_order_qty}
                                            isNewProduct={product.is_new_product}
                                            BadgeLable={product.badge_label}
                                            verified={product.shop?.vendor?.is_verified === "Y"}
                                            productType={product.product_type?.name || "Physical"}
                                        />
                                    </Grid>
                                );
                            })
                        )}
                        {loading && (
                            <Box sx={{ display: "flex", justifyContent: "center", width: "100%" }}>
                                <CircularProgress />
                            </Box>
                        )}
                        {!hasMore && !loading && newArrivalProducts.length !== 0 && (
                            <Typography sx={{ textAlign: "center", width: "100%", mt: 2 }}>
                                No more products to load
                            </Typography>
                        )}
                    </Grid>
                </Grid>
            </Grid>
        </Box>
    );
}

export default VendorCategorySearch;
