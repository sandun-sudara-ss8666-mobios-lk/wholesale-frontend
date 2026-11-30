import React, { useEffect, useState, useRef } from "react";
import {
    Box,
    TextField,
    Typography,
    InputAdornment,
    CircularProgress,
    Paper,
    Grid,
    Avatar,
    Divider,
    Button,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import NorthWestIcon from "@mui/icons-material/NorthWest";
import ProductsService from "../../service/product/ProductsService.js";
import CategoryService from "../../service/category/CategoryService.js";
import { useNavigate, useParams } from "@/lib/router";
import debounce from "lodash.debounce";
import { useDispatch } from "react-redux";
import { setSearch } from "../../features/searchSlice.js";
import { Close } from "@mui/icons-material";
import { useThemeConfig } from "../../context/themeHooks.js";
import axios from "axios";
import { useCurrentShopSlug } from "../../utils/shopUtils.js";

const VendorSearchbar = React.forwardRef(
    ({ fullWidth, backgroundColor, ...props }, ref) => {
        const dispatch = useDispatch();
        const navigate = useNavigate();
        const { categorySlug, categoryId, vendorId } = useParams(); // Ensure vendorId is extracted
        const shopSlug = useCurrentShopSlug();
        const dropdownRef = useRef(null);
        const [searchQuery, setSearchQuery] = useState(
            categorySlug === "all" ? "" : categorySlug || ""
        );
        const [categories, setCategories] = useState([]);
        const pathParts = window.location.pathname.split("/").filter(Boolean);
        const currentPath = pathParts.includes("search-products") ? "search-products" : pathParts[1] || pathParts[0];
        const [selectedCategory, setSelectedCategory] = useState(
            currentPath !== "search-products"
                ? null
                : {
                    id: categoryId
                        ? categoryId === "all"
                            ? null
                            : parseInt(categoryId, 10)
                        : null,
                }
        );
        const [products, setProducts] = useState([]); // Recommended products (vendor-specific)
        const [searchResults, setSearchResults] = useState([]); // Search results (vendor-specific)
        const [loading, setLoading] = useState(false);
        const { themeConfig } = useThemeConfig();
        const [showDropdown, setShowDropdown] = useState(false);
        const [error, setError] = useState(null);

        // Update selectedCategory when categoryId or path changes
        useEffect(() => {
            setSelectedCategory(
                currentPath !== "search-products"
                    ? null
                    : {
                        id: categoryId
                            ? categoryId === "all"
                                ? null
                                : parseInt(categoryId, 10)
                            : null,
                    }
            );
        }, [currentPath, categoryId]);

        // Fetch categories (vendor-specific if vendorId exists)
        useEffect(() => {
            const fetchCategories = async () => {
                try {
                    const requestBody = vendorId
                        ? { vendor_id: vendorId } // Filter categories by vendor
                        : {};
                    const response = await axios.post(
                        `${process.env.NEXT_PUBLIC_BASE_URL}/categories/list`,
                        requestBody
                    );
                    setCategories(response.data.data || []);
                } catch (err) {
                    setError("Failed to fetch categories. Please try again later.");
                }
            };
            fetchCategories();
        }, [vendorId]);

        // Fetch recommended products (vendor-specific)
        const fetchProducts = async () => {
            try {
                setLoading(true);
                const response = await ProductsService.getProductsList({
                    type: "NEW_ARRIVALS",
                    limit: 9,
                    page: 1,
                    vendor_id: vendorId, // Ensure only vendor products are fetched
                });
                if (response && response.data && response.data.data) {
                    setProducts(response.data.data);
                    console.log("get productssss", response)
                }
            } catch (err) {
                setError("Failed to fetch products. Please try again later.");
            } finally {
                setLoading(false);
            }
        };

        useEffect(() => {
            if (vendorId) fetchProducts(); // Fetch products only if vendorId exists
        }, [vendorId]);

        // Fetch esults (vendor-specific)
        const fetchSearchResults = async (query, categoryId = null, vendorIdParam = vendorId) => {
            try {
                setLoading(true);
                const requestBody = {
                    name: query || null, // Allow empty query to fetch all vendor products
                    category_id: categoryId || null,
                    vendor_id: vendorIdParam || null, // Always include vendor_id to filter by vendor
                   
                    limit: 10,
                    page: 1,
                };
                console.log("Search request body:", requestBody);
                const response = await ProductsService.getProductsList(requestBody);
                if (response && response.data && response.data.data) {
                    setSearchResults(response.data.data);
                } else {
                    setSearchResults([]);
                }
            } catch (err) {
                setError("Failed to fetch search results. Please try again later.");
            } finally {
                setLoading(false);
            }
        };

        // Debounced search function
        const debouncedFetchSearchResults = useRef(
            debounce((query, categoryId) => {
                if (query || categoryId) {
                    fetchSearchResults(query, categoryId, vendorId); // Fetch with query or category
                } else {
                    setSearchResults([]); // Clear results if no query or category
                }
            }, 500)
        ).current;

        const handleCategorySelection = (category) => {
            if (selectedCategory?.id === category?.id) {
                setSelectedCategory({ id: "all" });
            } else {
                setSelectedCategory(category);
            }
            if (searchQuery.trim() || category?.id) {
                fetchSearchResults(searchQuery, category?.id, vendorId ); // Fetch with selected category
            }
        };

        const handleProductClick = (slug, id) => {
            setShowDropdown(false);
            if (props.onproductClick) props.onproductClick();
            if (props.onProductClick) props.onProductClick();
            navigate(`/products/${slug || "default-slug"}/${id || "default-id"}`);
        };

        const handleSearchChange = (e) => {
            const query = e.target.value;
            setSearchQuery(query);
            setShowDropdown(true);
            debouncedFetchSearchResults(query, selectedCategory?.id || null);
        };

        const handleOutsideClick = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setShowDropdown(false);
            }
        };

        useEffect(() => {
            document.addEventListener("mousedown", handleOutsideClick);
            return () => {
                document.removeEventListener("mousedown", handleOutsideClick);
            };
        }, []);

        const handleSearchAction = () => {
            if (!searchQuery && !selectedCategory?.id) {
                return; // Do nothing if both are empty
            }
            // Use "all" if no category is selected
            const categoryIdParam = selectedCategory?.id ? selectedCategory.id : "all";
            const vendorIdParam = vendorId ? vendorId : null;
            const searchSlug = searchQuery ? searchQuery.replace(/\s+/g, "-") : "all";

            // Prepare search parameters. If no category is selected and a search query exists, include vendorId.
            const searchParams = { searchSlug, categoryId: categoryIdParam };
            if (!selectedCategory?.id && vendorId) {
                searchParams.vendorId = vendorId;
            }

            dispatch(setSearch(searchParams));

            // Build the navigation URL. Append vendor_id as a query param when no category is selected.
            let navigateUrl = `/vendors/${vendorIdParam}/search-products/${categoryIdParam}/${searchSlug}?search=${encodeURIComponent(searchQuery || "")}`;
            if (!selectedCategory?.id && vendorId) {
                navigateUrl += `&vendor_id=${vendorId}`;
            }
            navigate(navigateUrl);
            setShowDropdown(false);
        };

        return (
            <Box sx={{ width: "100%", position: "relative" }}>
                <Box
                    sx={{
                        display: "flex",
                        alignItems: "center",
                        border: `1px solid ${themeConfig.colors.border}`,
                        borderRadius: "10px",
                        overflow: "hidden",
                        // maxWidth: 600,
                    }}
                >
                    <TextField
                        fullWidth
                        inputRef={ref}
                        variant="standard"
                        placeholder="I'm Shopping for . . ."
                        value={searchQuery}
                        onFocus={() => setShowDropdown(true)}
                        onChange={handleSearchChange}
                        onKeyDown={(event) => event.key === "Enter" && handleSearchAction()}
                        InputProps={{
                            disableUnderline: true,
                            startAdornment: (
                                <InputAdornment position="start"></InputAdornment>
                            ),
                            endAdornment: loading ? (
                                <CircularProgress color="inherit" size={20} sx={{ mr: 1 }} />
                            ) : (
                                <InputAdornment position="end">
                                    {searchQuery && (
                                        <Close
                                            sx={{ cursor: "pointer", mr: 1, color: themeConfig.colors.text.disabled }}
                                            onClick={() => setSearchQuery("")}
                                        />
                                    )}
                                    <Button
                                        size="small"
                                        variant="contained"
                                        sx={{ borderRadius: 1, mr: -0.5, boxShadow: "none" }}
                                        onClick={() => handleSearchAction()}
                                    >
                                        <SearchIcon
                                            fontSize="large"
                                            sx={{ borderRadius: "50%", ml: -1, mr: -1 }}
                                        />
                                    </Button>
                                </InputAdornment>
                            ),
                        }}
                        sx={{ flex: 1, width: "100%", padding: "8px" }}
                        {...props}
                    />
                </Box>
                {showDropdown && (
                    <Paper
                        ref={dropdownRef}
                        sx={{
                            position: "absolute",
                            width: "100%",
                            zIndex: 10,
                            mt: 1,
                            p: 2,
                            display: "flex",
                            gap: 5,
                            maxHeight: "400px",
                            overflowY: "hidden",
                        }}
                    >
                        <Box
                            sx={{
                                width: "20%",
                                maxHeight: "380px",
                                overflowY: "auto",
                                scrollbarWidth: "none",
                                "&::-webkit-scrollbar": { display: "none" },
                            }}
                        >
                            <Typography variant="h6" fontWeight={600} sx={{ mt: 1 }}>
                                Categories
                            </Typography>
                            <Grid container spacing={1} mt={1}>
                                {categories.map((category, index) => (
                                    <Grid item xs={12} key={index}>
                                        <Typography
                                            variant="body2"
                                            onClick={() => handleCategorySelection(category)}
                                            sx={{
                                                cursor: "pointer",
                                                fontWeight:
                                                    selectedCategory?.id === category.id ? 600 : 400,
                                                color:
                                                    selectedCategory?.id === category.id
                                                        ? "primary.main"
                                                        : "inherit",
                                            }}
                                        >
                                            {category.name}
                                        </Typography>
                                    </Grid>
                                ))}
                            </Grid>
                        </Box>
                        <Divider orientation="vertical" flexItem />
                        <Box sx={{ width: "60%" }}>
                            {searchQuery ? (
                                searchResults.length > 0 ? (
                                    searchResults.map((result) => (
                                        <Box
                                            key={result.id}
                                            sx={{
                                                display: "flex",
                                                justifyContent: "space-between",
                                                alignItems: "center",
                                            }}
                                        >
                                            <Box
                                                sx={{ display: "flex", alignItems: "center", gap: 1 }}
                                            >
                                                <SearchIcon />
                                                <Typography
                                                    sx={{ cursor: "pointer", padding: "8px 0" }}
                                                    onClick={() =>
                                                        handleProductClick(result.slug, result.id)
                                                    }
                                                >
                                                    {result.name}
                                                </Typography>
                                            </Box>
                                            <NorthWestIcon
                                                sx={{ cursor: "pointer" }}
                                                onClick={() => setSearchQuery(result.name)}
                                            />
                                        </Box>
                                    ))
                                ) : (
                                    <Typography>No Products Found</Typography>
                                )
                            ) : (
                                <Box>
                                    {/* <Typography variant="h6" sx={{ mt: 1 }}>
                                        Recommended Products
                                    </Typography>
                                    <Grid container spacing={1}>
                                        {products.map((product) => (
                                            <Grid
                                                item
                                                xs={4}
                                                key={product.id}
                                                onClick={() =>
                                                    handleProductClick(product.slug, product.id)
                                                }
                                                sx={{
                                                    display: "flex",
                                                    justifyContent: "center",
                                                    alignItems: "center",
                                                    flexDirection: "column",
                                                }}
                                            >
                                                <Avatar
                                                    src={`${process.env.NEXT_PUBLIC_BASE_URL}/media/${product.thumbnail
                                                    }?type=brand`}
                                                    sx={{
                                                        width: 70,
                                                        height: 70,
                                                        border: "1px solid #F5F5F5",
                                                        cursor: "pointer",
                                                    }}
                                                />
                                                <Typography variant="body2" sx={{ mt: 0.5 }}>
                                                    {product.name}
                                                </Typography>
                                            </Grid>
                                        ))}
                                    </Grid> */}
                                </Box>
                            )}
                        </Box>
                    </Paper>
                )}
            </Box>
        );
    }
);

VendorSearchbar.displayName = "VendorSearchbar";

export default VendorSearchbar;

