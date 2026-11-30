import React, { useEffect, useState, useRef, useMemo } from "react";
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
  useMediaQuery,
  Select,
  MenuItem,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import NorthWestIcon from "@mui/icons-material/NorthWest";
import ProductsService from "../../service/product/ProductsService.js";
import CategoryService from "../../service/category/CategoryService.js";
import VendorService from "../../service/vendor/VendorService.js";
import { useNavigate, useParams } from "@/lib/router";
import debounce from "lodash.debounce";
import { useDispatch } from "react-redux";
import { setSearch } from "../../features/searchSlice.js";
import { Close } from "@mui/icons-material";
import { useTheme } from "@emotion/react";
import { useThemeConfig } from "../../context/themeHooks.js";
import Popover from '@mui/material/Popover';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import { useCurrentShopSlug, useCurrentVendorId } from "../../utils/shopUtils.js";

const Searchbar = React.forwardRef(
  ({ fullWidth, backgroundColor, onProductClick, onproductClick, ...props }, ref) => {
    const pathParts = window.location.pathname.split("/").filter(Boolean);
    const currentPath = pathParts.includes("search-products") ? "search-products" : pathParts[1] || pathParts[0];
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { categorySlug, categoryId } = useParams();
    const vendorId = useCurrentVendorId();
    const shopSlug = useCurrentShopSlug();
    const categoryVendorId = useCurrentVendorId();
    const handleSearchClose =
      typeof onProductClick === "function"
        ? onProductClick
        : typeof onproductClick === "function"
          ? onproductClick
          : () => { };
    const dropdownRef = useRef(null);
    const theme = useTheme();
    const { themeConfig } = useThemeConfig();
    const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
    const [searchQuery, setSearchQuery] = useState(
      currentPath === "search-products"
        ? categorySlug === "all"
          ? ""
          : categorySlug || ""
        : ""
    );
    const [categories, setCategories] = useState([]);
    const [districts, setDistricts] = useState([]);
    const [selectedDistrict, setSelectedDistrict] = useState({ id: "1", name: 'All' });
    const visibleCategories = useMemo(
      () => (Array.isArray(categories) ? categories.filter((category) => category?.is_products_available === "Y") : []),
      [categories]
    );

    // useEffect(() => {
    //   const fetchVendors = async () => {
    //     try {
    //       // Create request body with default parameters
    //       const requestBody = {
    //         status: "ACTIVE",
    //         sort_by: "LATEST_SELLER",
    //         page: "1",
    //         limit: "20"
    //       };

    //       // const districtId = selectedDistrict?.id;
    //       // if (districtId && districtId !== "1") {
    //       //   requestBody.district = [parseInt(districtId)];
    //       // }

    //       const response = await VendorService.getVendors(requestBody);
    //       // Ensure vendors is always an array
    //       if (response.data && Array.isArray(response.data)) {
    //         setVendors(response.data);
    //       } else if (response.data && Array.isArray(response.data.data)) {
    //         // In case the API returns { data: [...] }
    //         setVendors(response.data.data);
    //       } else {
    //         // Fallback to empty array if data structure is unexpected
    //         setVendors([]);
    //         console.error("Unexpected vendors data structure:", response);
    //       }
    //     } catch (err) {
    //       setError("Failed to fetch vendors. Please try again later.");
    //       setVendors([]);
    //       console.error("Error fetching vendors:", err);
    //     }
    //   };

    //   // Initial fetch when component mounts or vendorId changes
    //   fetchVendors();
    // }, [vendorId]);

    useEffect(() => {
      let isActive = true;

      const fetchCategories = async () => {
        try {
          const requestBody = categoryVendorId ? { vendor_id: categoryVendorId } : {};
          const trimmedQuery = searchQuery.trim();
          if (trimmedQuery) {
            requestBody.name = trimmedQuery;
          }

          const response = await CategoryService.getCategories(requestBody);
          if (isActive) {
            setCategories(response.data || []);
          }
        } catch (err) {
          if (isActive) {
            setError("Failed to fetch categories. Please try again later.");
          }
        }
      };

      const timer = setTimeout(fetchCategories, searchQuery.trim() ? 300 : 0);

      return () => {
        isActive = false;
        clearTimeout(timer);
      };
    }, [categoryVendorId, searchQuery]);

    // Add a new useEffect to handle search query changes
    // ...existing code...

    // Add a new useEffect to handle search query changes for vendors
    // useEffect(() => {
    //   const fetchVendors = async () => {
    //     if (!searchQuery.trim()) {
    //       return;
    //     }

    //     try {
    //       const vendorRequestBody = {
    //         status: "ACTIVE",
    //         sort_by: "LATEST_SELLER",
    //         page: "1",
    //         limit: "20",
    //         shop_name: searchQuery.trim()
    //       };

    //       const vendorResponse = await VendorService.getVendors(vendorRequestBody);
    //       if (vendorResponse.data && Array.isArray(vendorResponse.data)) {
    //         setVendors(vendorResponse.data);
    //       } else if (vendorResponse.data && Array.isArray(vendorResponse.data.data)) {
    //         setVendors(vendorResponse.data.data);
    //       } else {
    //         setVendors([]);
    //       }
    //     } catch (err) {
    //       setError("Failed to fetch filtered vendors. Please try again later.");
    //       console.error("Error fetching filtered vendors:", err);
    //     }
    //   };

    //   const timer = setTimeout(() => {
    //     fetchVendors();
    //   }, 300);

    //   return () => clearTimeout(timer);
    // }, [searchQuery]);

    // Remove or comment out the existing useEffect that only fetches on mount
    // useEffect(() => {
    //   const fetchCategories = async () => {
    //     // ... existing fetchCategories code
    //   };

    //   const fetchVendors = async () => {
    //     // ... existing fetchVendors code
    //   };

    //   fetchCategories();
    //   fetchVendors();
    // }, [vendorId]);

    // ...existing code...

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
    const [products, setProducts] = useState([]);
    const [searchResults, setSearchResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const [showDropdown, setShowDropdown] = useState(false);
    const [error, setError] = useState(null);

    // Add this useEffect to fetch districts
    useEffect(() => {
      const fetchDistricts = async () => {
        try {
          const response = await ProductsService.getDistricts();
          if (response?.data) {
            setDistricts(response.data);
          }
        } catch (error) {
          console.error('Error fetching districts:', error);
        }
      };

      fetchDistricts();
    }, []);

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

      setSearchQuery(
        currentPath === "search-products"
          ? searchQuery
          : ""
      );
    }, [currentPath, categoryId]);

    const fetchProducts = async () => {
      try {
        setLoading(true);
        const requestBody = {
          vendor_id: vendorId,
          type: "NEW_ARRIVALS",
          limit: 6,
          page: 1,
        };

        // Add district filtering to product fetch
        const districtId = selectedDistrict?.id;
        if (districtId && districtId !== "1") {
          requestBody.district = [parseInt(districtId)];
        }

        const response = await ProductsService.getProductsList(requestBody);
        if (response && response.data && response.data.data) {
          setProducts(response.data.data);
        }
      } catch (err) {
        setError("Failed to fetch products. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    // Update the useEffect for fetchProducts to include selectedDistrict dependency
    useEffect(() => {
      fetchProducts();
    }, [selectedDistrict]);

    // Modify the existing fetchSearchResults function
    const fetchSearchResults = async (query, categoryId = null, districtId = null) => {
      try {
        setLoading(true);


        const requestBody = {
          vendor_id: vendorId,
          name: query,
          page: 1,
          limit: 10,
        };


        if (districtId && districtId !== "1") {
          requestBody.district = [parseInt(districtId)];
        }

        if (categoryId) {
          requestBody.category_id = categoryId;
        }



        console.log('Sending product search with:', selectedDistrict); // Debug log
        const response = await ProductsService.getProductsList(requestBody);
        if (response?.data?.data) {
          setSearchResults(response.data.data);
        }
      } catch (err) {
        setError("Failed to fetch search results. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    const debouncedFetchSearchResults = useRef(
      debounce((query, categoryId, districtId) => {
        if (query) {
          fetchSearchResults(query, categoryId, districtId);
        } else {
          setSearchResults([]);
        }
      }, 500)
    ).current;

    const handleCategorySelection = (category) => {
      if (selectedCategory?.id === category?.id) {
        setSelectedCategory({ id: "all" });
      } else {
        setSelectedCategory(category);
      }
      if (searchQuery.trim()) {
        fetchSearchResults(searchQuery, category?.id);
      }
    };

    const handleProductClick = (slug, id) => {
      setShowDropdown(false);
      navigate(`/products/${slug || "default-slug"}/${id || "default-id"}`);

      handleSearchClose(); // Close search dialog
    };

    const handleSearchChange = (e) => {
      const query = e.target.value;
      setSearchQuery(query);
      setShowDropdown(true);
      debouncedFetchSearchResults(query, selectedCategory?.id || null, selectedDistrict?.id);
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
      if (searchQuery === "" && selectedCategory?.id === null) {
        return;
      } else if (searchQuery !== "") {
        const categoryId = selectedCategory?.id || "all";
        const searchSlug = searchQuery.replace(/\s+/g, "-");
        const districtId = selectedDistrict?.id || null; // Get district ID

        // Include district ID in the search state
        dispatch(setSearch({
          searchSlug: searchSlug,
          categoryId: categoryId,
          districtId: districtId // Add district ID to redux state
        }));

        // Include district ID in the URL as a query parameter
        navigate(
          `/search-products/${categoryId}/${searchQuery}?search=${encodeURIComponent(
            searchQuery
          )}&district=${districtId || ''}`
        );
        handleSearchClose();
        setShowDropdown(false);
      } else if (selectedCategory && searchQuery === "") {
        const searchSlug = "all";
        const categoryId = selectedCategory?.id;
        const districtId = selectedDistrict?.id || null;

        dispatch(setSearch({
          searchSlug: searchSlug,
          categoryId: categoryId,
          districtId: districtId
        }));

        navigate(
          `/search-products/${categoryId}/${searchSlug}?district=${districtId || ''}`
        );
      }
    };

    // Add this useEffect to handle district from URL on component mount
    useEffect(() => {
      const params = new URLSearchParams(window.location.search);
      const districtId = params.get('district');
      if (districtId) {
        const district = districts.find(d => d.id === parseInt(districtId));
        if (district) {
          setSelectedDistrict(district);
        }
      }
    }, []);

    // Update district selection handler
    const handleDistrictSelect = (event) => {
      const selectedValue = event.target.value;
      const district = districts.find(d => d.id === selectedValue);
      if (district) {
        const districtId = String(selectedValue); // Ensure it's a string

        // Immediately trigger search and fetch using the selected district ID directly
        if (searchQuery.trim()) {
          fetchSearchResults(searchQuery, selectedCategory?.id || null, districtId);
        }

        // Update state AFTER fetch
        setSelectedDistrict({
          ...district,
          id: districtId,
        });

        // Fetch products and vendors with new district
        setTimeout(() => {
          fetchProducts();
        }, 100);
      }
    };

    return (
      <Box
        sx={{
          width: "100%",
          position: "relative",
        }}
      >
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
                  <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                    {/* <Select
                      value={selectedDistrict?.id}
                      onChange={handleDistrictSelect}
                      sx={{
                        '.MuiSelect-select': {
                          py: 0.5,
                          pl: 1,
                          pr: 2,
                          color: selectedDistrict?.id !== 0 ? theme.palette.primary.main : '#919eab',
                        },
                        '.MuiOutlinedInput-notchedOutline': { border: 'none' },
                        '&:hover .MuiOutlinedInput-notchedOutline': { border: 'none' },
                        '&.Mui-focused .MuiOutlinedInput-notchedOutline': { border: 'none' },
                        minWidth: 120,
                      }}
                    >
                      {districts.map((district) => (
                        <MenuItem key={district.id} value={district.id}>
                          {district.name}
                        </MenuItem>
                      ))}
                    </Select> */}
                    <Button
                      size="small"
                      sx={{ borderRadius: 1, mr: -0.5, boxShadow: "none" }}
                      onClick={() => handleSearchAction()}
                    >
                      <SearchIcon
                        fontSize="large"
                        sx={{ borderRadius: "50%", ml: -1, mr: -1 }}
                        color="grey.500"
                      />
                    </Button></Box>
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
              p: 1,
              display: "flex",
              gap: 1.5,
              maxHeight: "400px",
              overflowY: "hidden",

              border: `1px solid ${themeConfig.colors.border}`,
              borderRadius: "8px",
              boxShadow: themeConfig.custom.shadow.z1,
              backgroundColor: themeConfig.colors.background.paper,
            }}
          >
            <Box sx={{ width: '30%', height: '100vh' }} >


              {/* Categories Section */}
              <Box sx={{ width: '100%', height: 'auto' }}>
                <Typography variant="h6" fontWeight={600}>
                  Categories
                </Typography>
                {!isMobile && (
                  <Box
                    sx={{
                      width: "100%",
                      maxHeight: "350px",
                      overflowY: "auto",
                      scrollbarWidth: "thin",
                    }}
                  >
                    {visibleCategories.length > 0 ? (
                      <Grid
                        container
                        spacing={1}
                        mt={"1px"}
                        sx={{
                          height: "100%",
                          overflowY: "auto",
                          scrollbarWidth: "thin",
                          "&::-webkit-scrollbar": {
                            width: "8px",
                          },
                          "&::-webkit-scrollbar-thumb": {
                            backgroundColor: themeConfig.colors.border,
                            borderRadius: "10px",
                          },
                        }}
                      >
                        {visibleCategories.map((category) => (
                          <Grid item xs={12} key={category.id}>
                            <Typography
                              variant="body2"
                              onClick={() => {
                                navigate(`/categories/${category.slug}/${category.id}`);
                                setShowDropdown(false);
                              }}
                              // onClick={() => handleCategorySelection(category)}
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
                    ) : (
                      <Typography variant="body2" sx={{ mt: "1px" }}>
                        No categories found
                      </Typography>
                    )}
                  </Box>
                )}
              </Box>
            </Box>





            <Divider orientation="vertical" flexItem />
            <Box sx={{ width: isMobile ? "100%" : "60%" }}>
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
                !isMobile && (
                  <Box>
                    {/* <Typography variant="h6" sx={{ mt: 1 }}>
                      Recommended Products
                    </Typography>
                    <Grid container spacing={1}>
                      {products.map((product) => (
                        <Grid
                          item
                          xs={isMobile ? 6 : 4}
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
                            src={`${process.env.NEXT_PUBLIC_BASE_URL}/media/${
                              product.thumbnail
                            }?type=brand`}
                            sx={{
                              width: 90,
                              height: 90,
                              borderRadius: "8px",
                              objectFit: "contain",
                              backgroundColor: themeConfig.colors.background.neutral,
                            }}
                          />
                          <Typography
                            variant="body2"
                            sx={{
                              mt: 1,
                              fontSize: "14px",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              width: "100%",
                              textAlign: "center",
                              wordBreak: "break-word",
                              display: "-webkit-box",
                              WebkitBoxOrient: "vertical",
                              WebkitLineClamp: 2, // Ensures at most 2 lines of text
                              height: "38px", // Fixed height for uniformity
                            }}
                          >
                            {product.name}
                          </Typography>
                        </Grid>
                      ))}
                    </Grid> */}
                  </Box>
                )
              )}
            </Box>
          </Paper>
        )}
      </Box>
    );
  }
);

Searchbar.displayName = "Searchbar";

export default Searchbar;

// import React, { useEffect, useState, useCallback } from "react";
// import {
//     Box,
//     MenuItem,
//     TextField,
//     Typography,
//     InputAdornment,
//     Autocomplete,
//     CircularProgress, Button,
// } from "@mui/material";
// import SearchIcon from "@mui/icons-material/Search";
// import axios from "axios";
// import ProductsService from "../../service/product/ProductsService.js";
// import debounce from "lodash.debounce";
// import { useNavigate } from "@/lib/router";
//
// const Searchbar = React.forwardRef(
//     ({ fullWidth, message, onChange, value, backgroundColor, ...props }, ref) => {
//         const navigate = useNavigate();
//         const [searchQuery, setSearchQuery] = useState("");
//         const [autocompleteOptions, setAutocompleteOptions] = useState([]);
//         const [categories, setCategories] = useState([]);
//         const [loading, setLoading] = useState(false);
//         const [error, setError] = useState(null);
//         const [selectedCategory, setSelectedCategory] = useState(null);
//
//         const fetchProducts = async (query) => {
//             try {
//                 setLoading(true);
//                 const categoryId = selectedCategory?.id || null;
//                 const response = await ProductsService.getProductsList({
//                     name: query,
//                     brand_id: null,
//                     shop_id: null,
//                     product_type_id: null,
//                     category_id: categoryId,
//                     vendor_id: null,
//                     type: "SEARCH",
//                     page: 1,
//                     limit: 10,
//                 });
//
//                 if (!response || !response?.data?.data) {
//                     throw new Error("Invalid response format from API");
//                 }
//
//                 const products = response.data.data;
//                 const sortedProducts = products.sort((a, b) => {
//                     const startsWithQuery = (name) =>
//                         name.toLowerCase().startsWith(query.toLowerCase());
//
//                     if (startsWithQuery(a.name) && !startsWithQuery(b.name)) {
//                         return -1; // a comes first
//                     } else if (!startsWithQuery(a.name) && startsWithQuery(b.name)) {
//                         return 1; // b comes first
//                     } else {
//                         return a.name.localeCompare(b.name); // Alphabetical order
//                     }
//                 });
//                 setAutocompleteOptions(
//                     sortedProducts.map((product) => ({
//                         name: product.name,
//                         thumbnail: product.thumbnail,
//                         slug: product.slug,
//                         id: product.id,
//                         description: product.short_description,
//                     }))
//                 );
//             } catch (err) {
//                 setError(err.message);
//             } finally {
//                 setLoading(false);
//             }
//         };
