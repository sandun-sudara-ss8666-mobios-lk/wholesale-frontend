import React, { useState, useEffect } from 'react';
import {useThemeConfig} from "../../context/themeHooks.js";
import { 
  Box, 
  Container, 
  Grid, 
  Typography, 
  TextField, 
  Paper, 
  Table, 
  TableBody, 
  TableCell, 
  TableContainer, 
  TableHead, 
  TableRow,
  Button,
  Divider,
  Link,
  Card,
  CardMedia,
  CardContent,
  IconButton,
  CircularProgress,
  Tabs,
  Tab
} from '@mui/material';
import Phone1 from "../../assets/test/testPhone1.jpg";
import Phone2 from "../../assets/test/TestPhone2.webp";
import ProductsService from "../../service/product/ProductsService.js";
import { useSelector } from "react-redux";
import useFormatPrice from "@/hooks/useShopCurrency.js";
import { ShoppingCart, Trash, Heart } from "lucide-react";
import { useNavigate } from "@/lib/router";
import { useCart } from "../../utils/CartProvider.jsx";
import parse from 'html-react-parser';
import { calculateDiscountedPrice } from '../../utils/priceCalculations.js';
import ProductCard from '../../components/hot-card/ProductCards/ProductCard/index.jsx';
import DefaultProductImage from "../../assets/img/Product.png";
import { useCurrentShopSlug } from "../../utils/shopUtils.js";


function Compair() {
  const formatPrice = useFormatPrice();
  const {themeConfig} = useThemeConfig();
  const [products, setProducts] = useState([null, null, null]);
  const [searchQuery, setSearchQuery] = useState(['', '', '']);
  const [searchResults, setSearchResults] = useState([[], [], []]);
  const [loading, setLoading] = useState(false);
  const [searchLoading, setSearchLoading] = useState([false, false, false]);
  const { user: userAllDetails } = useSelector((state) => state.user);
  const navigate = useNavigate();
  const shopSlug = useCurrentShopSlug();
  const { fetchCartDetails } = useCart();
  const [storedVendorDetails, setStoredVendorDetails] = useState(null);

  // Load vendor details from session storage
  useEffect(() => {
    const vendorDetailsStr = sessionStorage.getItem('vendorDetails');
    if (vendorDetailsStr) {
      try {
        const vendorDetails = JSON.parse(vendorDetailsStr);
        setStoredVendorDetails(vendorDetails);
      } catch (error) {
        console.error("Error parsing vendor details from session storage:", error);
      }
    }
  }, []);

  // Load product from localStorage on component mount
  useEffect(() => {
    const loadCompareProduct = async () => {
      const compareProductId = localStorage.getItem('compareProduct');
      if (compareProductId) {
        try {
          setLoading(true);
          // Fetch product details from API
          const response = await ProductsService.getProduct({
            product_id: compareProductId,
            user_id: userAllDetails?.id,
          });

          if (response?.data) {
            // Map API response to our product structure
            const apiProduct = response.data;
            
            // Create product object
            const productObj = {
              id: apiProduct.id,
              name: apiProduct.name,
              image: apiProduct.thumbnail 
                ? `${process.env.NEXT_PUBLIC_BASE_URL}/media/${apiProduct.thumbnail}?type=brand` 
                : Phone1,
              price: apiProduct.unit_price,
              description: apiProduct.description || "No description available",
              short_description: apiProduct.short_description || "No short description available",
              productType: apiProduct.product_type?.name || "Physical",
              specifications: apiProduct.specifications || [],
              category_id: apiProduct.category_id,
              reviews: apiProduct.reviews || [],
              discount: apiProduct.discount,
              discount_type: apiProduct.discount_type,
              tax: apiProduct.tax,
              tax_type: apiProduct.tax_type,
              tax_model: apiProduct.tax_model,
              isWishList: apiProduct.isWishList,
              slug: apiProduct.slug,
              brand: apiProduct.brand,
              order_count: apiProduct.order_count,
              current_stock: apiProduct.current_stock,
              combination: apiProduct.combination,
              shop: apiProduct.shop,
              minimum_order_qty: apiProduct.minimum_order_qty,
              is_quotation_enabled: apiProduct.is_quotation_enabled,
              is_new_product: apiProduct.is_new_product,
              badge_label: apiProduct.badge_label
            };

            // Update products state with the fetched product in the first column
            const newProducts = [...products];
            newProducts[0] = productObj;
            setProducts(newProducts);
            
            // Clear localStorage after loading
            localStorage.removeItem('compareProduct');
          }
        } catch (error) {
          console.error("Error loading product for comparison:", error);
        } finally {
          setLoading(false);
        }
      }
    };

    loadCompareProduct();
  }, [userAllDetails?.id]); // Dependency on user ID

  // Handle search input change
  const handleSearchChange = async (index, value) => {
    const newSearchQuery = [...searchQuery];
    newSearchQuery[index] = value;
    setSearchQuery(newSearchQuery);

    // Update search loading state
    const newSearchLoading = [...searchLoading];
    newSearchLoading[index] = true;
    setSearchLoading(newSearchLoading);

    // Filter products based on search query
    if (value.trim() === '') {
      const newSearchResults = [...searchResults];
      newSearchResults[index] = [];
      setSearchResults(newSearchResults);
      newSearchLoading[index] = false;
      setSearchLoading(newSearchLoading);
    } else {
      try {
        // Get category from first product if it exists
        const categoryId = products[0]?.category_id || null;
        
        // Prepare request parameters
        const requestParams = {
          name: value,
          status: "ACTIVE",
          is_approved: "APPROVED",
          category_id: categoryId,
          page: "1",
          limit: "5"
        };
        
        // Add vendor_id if vendorDetails exists in session storage
        if (storedVendorDetails && storedVendorDetails.id) {
          requestParams.vendor_id = storedVendorDetails.id;
        }
        
        // Make API call to search for products
        const response = await ProductsService.getProductsList(requestParams);

        if (response?.data?.data) {
          const apiProducts = response.data.data;
          
          // Get array of currently selected product IDs
          const selectedProductIds = products.map(p => p?.id).filter(Boolean);
          
          // Filter out already selected products
          const availableProducts = apiProducts.filter(product => 
            !selectedProductIds.includes(product.id)
          );
          
          // Map API products to our format
          const mappedProducts = availableProducts.map(product => ({
            id: product.id,
            name: product.name,
            image: product.thumbnail 
              ? `${process.env.NEXT_PUBLIC_BASE_URL}/media/${product.thumbnail}?type=brand` 
              : Phone1,
            price: product.unit_price,
            category_id: product.category_id,
            short_description: product.short_description || "No short description available",
            productType: product.product_type?.name || "Physical"
          }));

          const newSearchResults = [...searchResults];
          newSearchResults[index] = mappedProducts;
          setSearchResults(newSearchResults);
        }
      } catch (error) {
        console.error("Error searching products:", error);
        const newSearchResults = [...searchResults];
        newSearchResults[index] = [];
        setSearchResults(newSearchResults);
      } finally {
        // Update search loading state
        const newSearchLoading = [...searchLoading];
        newSearchLoading[index] = false;
        setSearchLoading(newSearchLoading);
      }
    }
  };

  // Select a product for comparison
  const selectProduct = async (index, product) => {
    // Remove this condition to allow first column updates
    // if (index === 0 && products[0] !== null) {
    //   return;
    // }
    
    try {
      setLoading(true);
      
      // If we already have basic product info but need to fetch full details
      if (product.id) {
        // Prepare request parameters
        const requestParams = {
          product_id: product.id,
          user_id: userAllDetails?.id,
        };
        
        // Add vendor_id if vendorDetails exists in session storage
        if (storedVendorDetails && storedVendorDetails.id) {
          requestParams.vendor_id = storedVendorDetails.id;
        }
        
        // Fetch complete product details
        const response = await ProductsService.getProduct(requestParams);

        if (response?.data) {
          const apiProduct = response.data;
          
          // Update product with full details
          product = {
            ...product,
            description: apiProduct.description || "No description available",
            short_description: apiProduct.short_description || "No short description available",
            productType: apiProduct.product_type?.name || "Physical",
            specifications: apiProduct.specifications || [],
            category_id: apiProduct.category_id,
            reviews: apiProduct.reviews || [],
            discount: apiProduct.discount,
            discount_type: apiProduct.discount_type,
            tax: apiProduct.tax,
            tax_type: apiProduct.tax_type,
            tax_model: apiProduct.tax_model,
            isWishList: apiProduct.isWishList,
            slug: apiProduct.slug,
            brand: apiProduct.brand,
            order_count: apiProduct.order_count,
            current_stock: apiProduct.current_stock,
            combination: apiProduct.combination,
            shop: apiProduct.shop,
            minimum_order_qty: apiProduct.minimum_order_qty,
            is_quotation_enabled: apiProduct.is_quotation_enabled,
            is_new_product: apiProduct.is_new_product,
            badge_label: apiProduct.badge_label
          };
        }
      }

      // Update products state
      const newProducts = [...products];
      newProducts[index] = product;
      setProducts(newProducts);

      // Clear search results
      const newSearchResults = [...searchResults];
      newSearchResults[index] = [];
      setSearchResults(newSearchResults);

      // Clear search query
      const newSearchQuery = [...searchQuery];
      newSearchQuery[index] = '';
      setSearchQuery(newSearchQuery);
    } catch (error) {
      console.error("Error fetching product details:", error);
    } finally {
      setLoading(false);
    }
  };

  // Add product to cart
  const addToCart = async (productId) => {
    if (!userAllDetails?.id) {
      navigate(`/login`);
      return;
    }

    try {
      setLoading(true);
      await ProductsService.addToCart({
        user_id: userAllDetails.id,
        product_id: productId,
        quantity: 1
      });
      
      // Refresh cart
      fetchCartDetails();
      
      // Show success message
      alert('Product added to cart successfully!');
    } catch (error) {
      console.error("Error adding product to cart:", error);
      alert('Failed to add product to cart. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Add product to wishlist
  const addToWishlist = async (productId) => {
    if (!userAllDetails?.id) {
      navigate(`/login`);
      return;
    }

    try {
      setLoading(true);
      await ProductsService.addToWishList({
        user_id: userAllDetails.id,
        product_id: productId
      });
      
      // Show success message
      alert('Product added to wishlist successfully!');
    } catch (error) {
      console.error("Error adding product to wishlist:", error);
      alert('Failed to add product to wishlist. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // View product details
  const viewProductDetails = (productId) => {
    if (productId) {
      const product = products.find((item) => item?.id === productId);
      navigate(`/products/${product?.slug || "default-slug"}/${productId}`);
    }
  };

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" gutterBottom>
        Compare Products
      </Typography>
      
      {/* Product Table */}
      <TableContainer component={Paper} sx={{ mb: 4 }}>
        <Table sx={{ border: `1px solid ${themeConfig.colors.border}` }}>
          {/* <TableHead> */}
            <TableRow>
              <TableCell sx={{ 
                color: themeConfig.colors.text.primary, 
                // backgroundColor: themeConfig.colors.background.neutral, 
                width: '20%', 
                fontWeight: 'bold', 
                border: `1px solid ${themeConfig.colors.border}`, 
                verticalAlign: 'top' 
              }}>
              </TableCell>
              {[0, 1, 2].map((index) => (
                <TableCell 
                  key={index} 
                  sx={{ 
                    width: '26.66%', 
                    border: `1px solid ${themeConfig.colors.border}`,
                    p: 2
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <TextField
                      fullWidth
                      placeholder="Search for products to compare"
                      value={products[index]?.name || searchQuery[index]}
                      onChange={(e) => handleSearchChange(index, e.target.value)}
                      disabled={loading}
                      size="small"
                      sx={{ 
                        '& .MuiOutlinedInput-root': {
                          backgroundColor: themeConfig.colors.background.paper
                        }
                      }}
                    />
                    {products[index] && (
                      <IconButton 
                        onClick={() => {
                          const newProducts = [...products];
                          newProducts[index] = null;
                          setProducts(newProducts);
                          setSearchQuery(prev => {
                            const newQuery = [...prev];
                            newQuery[index] = '';
                            return newQuery;
                          });
                        }}
                        size="small"
                        sx={{ 
                          ml: 1,
                          '&:hover': {
                            color: 'error.main'
                          }
                        }}
                      >
                        <Trash size={20} />
                      </IconButton>
                    )}
                  </Box>
                  
                  {/* Search Results Dropdown */}
                  {searchLoading[index] ? (
                    <Box sx={{ 
                      position: 'absolute',
                      width: '26.66%',
                      zIndex: 1000,
                      backgroundColor: themeConfig.colors.background.paper,
                      boxShadow: 3,
                      display: 'flex',
                      justifyContent: 'center',
                      p: 2 
                    }}>
                      <CircularProgress size={24} />
                    </Box>
                  ) : (
                    searchQuery[index].trim() !== '' && (
                      <Paper sx={{ 
                        position: 'absolute',
                        width: '26.66%',
                        zIndex: 1000,
                        maxHeight: '300px',
                        overflowY: 'auto',
                        mt: 0.5
                      }}>
                        {searchResults[index].length > 0 ? (
                          searchResults[index].map(product => (
                            <Box 
                              key={product.id} 
                              sx={{ 
                                p: 2, 
                                display: 'flex',
                                alignItems: 'center',
                                '&:hover': { backgroundColor: themeConfig.colors.background.neutral },
                                cursor: 'pointer',
                                borderBottom: `1px solid ${themeConfig.colors.border}`
                              }}
                              onClick={() => selectProduct(index, product)}
                            >
                              <img 
                                src={product.image} 
                                alt={product.name}
                                style={{ width: 40, height: 40, marginRight: 10, objectFit: 'contain' }}
                              />
                              <Box>
                                <Typography variant="body1">{product.name}</Typography>
                                <Typography variant="body2" color="primary">
                                  {formatPrice(product.price)}
                                </Typography>
                              </Box>
                            </Box>
                          ))
                        ) : (
                          <Box sx={{ p: 2, textAlign: 'center' }}>
                            <Typography variant="body1" color="text.secondary">
                              No products found
                            </Typography>
                          </Box>
                        )}
                      </Paper>
                    )
                  )}
                </TableCell>
              ))}
            </TableRow>
            <TableRow>
            <TableCell
  sx={{
    fontWeight: 'bold',
    backgroundColor: themeConfig.colors.background.neutral,
    border: `1px solid ${themeConfig.colors.border}`,
    verticalAlign: 'top' // Aligns content to the top
  }}
>
  Product Details
</TableCell>
              {[0, 1, 2].map((index) => (
                <TableCell key={index} sx={{ border: `1px solid ${themeConfig.colors.border}`, p: 2 }}>
                  {products[index] && (
                    <ProductCard product={products[index]} source_pricing={products[index].source_pricing}
                      productImg={products[index].image}
                      productTitle={products[index].name || "No Title"}
                      price={calculateDiscountedPrice(
                        products[index].price,
                        products[index].discount_type || "",
                        products[index].discount,
                        products[index].tax || 0,
                        products[index].tax_type || "",
                        products[index].tax_model || ""
                      )}
                      strikePrice={
                        products[index].discount
                          ? products[index].price
                          : null
                      }
                      discount={products[index].discount || ""}
                      discount_type={products[index].discount_type || ""}
                      isWishList={products[index].isWishList || ""}
                      slug={products[index].slug}
                      id={products[index].id}
                      brandName={products[index].brand?.name || "No Brand"}
                      soldCount={products[index].order_count}
                      stockCount={products[index].current_stock}
                      combinationId={products[index].combination?.[0]?.id || null}
                      shopName={products[index].shop?.name || ""}
                      isWishlist={products[index].isWishList}
                      moq={products[index].minimum_order_qty}
                      isQuotationEnable={products[index].is_quotation_enabled}
                      isNewProduct={products[index].is_new_product}
                      BadgeLable={products[index].badge_label}
                      verified={products[index].shop?.vendor?.is_verified === "Y" ? true : false}
                      productType={products[index].productType || "Physical"}
                      productDescription={products[index].short_description || " "}

                    />
                  )}
                </TableCell>
              ))}
            </TableRow>
          {/* </TableHead> */}
          <TableBody>
            {/* Product Type */}
            {/* <TableRow>
              <TableCell sx={{ fontWeight: 'bold', backgroundColor: themeConfig.colors.background.neutral }}>
                Product Type
              </TableCell>
              {[0, 1, 2].map((index) => (
                <TableCell key={index}>
                  {products[index] ? products[index].productType : 'N/A'}
                </TableCell>
              ))}
            </TableRow> */}
            
            {/* Short Description */}
            <TableRow sx={{ border: `1px solid ${themeConfig.colors.border}` }}>
            <TableCell
  sx={{
    fontWeight: 'bold',
    backgroundColor: themeConfig.colors.background.neutral,
    border: `1px solid ${themeConfig.colors.border}`,
    verticalAlign: 'top' // Aligns content to the top
  }}
>
  Short Description
</TableCell>

              {[0, 1, 2].map((index) => (
                <TableCell key={index} sx={{ border: `1px solid ${themeConfig.colors.border}`,verticalAlign: 'top' }}>
                  {products[index] ? products[index].short_description : 'N/A'}
                </TableCell>
              ))}
            </TableRow>
            
            {/* Description */}
            <TableRow>
              <TableCell  sx={{
    fontWeight: 'bold',
    backgroundColor: themeConfig.colors.background.neutral,
    border: `1px solid ${themeConfig.colors.border}`,
    verticalAlign: 'top' // Aligns content to the top
  }}>
                Description
              </TableCell>
             
              {[0, 1, 2].map((index) => (
                <TableCell key={index}  sx={{
                  border: `1px solid ${themeConfig.colors.border}`,
                  verticalAlign: 'top',
                }}>
                  {products[index] && products[index].description ? (
                    <Box
                     sx={{ px: '4px'}}
                     >

                      {typeof products[index].description === 'string' ? 
                        parse(products[index].description) : 
                        products[index].description}
                    </Box>
                  ) : 'N/A'}
                </TableCell>
              ))}
            </TableRow>
            
            {/* Specifications Title */}
            <TableRow>
              <TableCell colSpan={4} sx={{ backgroundColor: themeConfig.colors.border, py: 1.5 }}>
                <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                  Specifications
                </Typography>
              </TableCell>
            </TableRow>
            
            {/* Specifications - Modified to prevent duplicate rows */}
            {(() => {
              // Collect all specification names from all products
              const specNames = new Set();
              products.forEach(product => {
                if (product && product.specifications) {
                  product.specifications.forEach(spec => {
                    // Use a normalized version of the name to prevent duplicates
                    const normalizedName = spec.name.trim().toLowerCase();
                    specNames.add(normalizedName);
                  });
                }
              });
              
              // Create a map to store the display name for each normalized name
              const displayNames = {};
              products.forEach(product => {
                if (product && product.specifications) {
                  product.specifications.forEach(spec => {
                    const normalizedName = spec.name.trim().toLowerCase();
                    displayNames[normalizedName] = spec.name; // Use the original casing
                  });
                }
              });
              
              const specRows = Array.from(specNames).map(normalizedName => (
                <TableRow key={normalizedName}>
                  <TableCell sx={{ fontWeight: 'bold', backgroundColor: themeConfig.colors.background.neutral, border: `1px solid ${themeConfig.colors.border}` }}>
                    {displayNames[normalizedName]}
                  </TableCell>
                  
                  {products.map((product, index) => (
                    <TableCell key={index} sx={{ border: `1px solid ${themeConfig.colors.border}` }}>
                      {product && product.specifications ? 
                        (product.specifications.find(spec => 
                          spec.name.trim().toLowerCase() === normalizedName
                        )?.value || 'N/A') : 
                        'N/A'}
                    </TableCell>
                  ))}
                </TableRow>
              ));
              
              // If no specifications are available, display a message
              if (specRows.length === 0) {
                return (
                  <TableRow>
                    <TableCell colSpan={4} sx={{ textAlign: 'center', py: 2, border: `1px solid ${themeConfig.colors.border}` }}>
                      <Typography variant="body1" color="text.secondary">
                        No specifications available 
                      </Typography>
                    </TableCell>
                  </TableRow>
                );
              }
              
              return specRows;
            })()}
            
            {/* Customer Reviews Title */}
            <TableRow>
              <TableCell colSpan={4} sx={{ backgroundColor: themeConfig.colors.border, py: 1.5, border: `1px solid ${themeConfig.colors.border}` }}>
                <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                  Customer Reviews
                </Typography>
              </TableCell>
            </TableRow>
            
            {/* Customer Reviews */}
            {(() => {
              // Check if any product has reviews
              const hasReviews = products.some(product => 
                product && product.reviews && product.reviews.length > 0
              );
              
              if (!hasReviews) {
                return (
                  <TableRow>
                    <TableCell colSpan={4} sx={{ textAlign: 'center', py: 2, border: `1px solid ${themeConfig.colors.border}` }}>
                      <Typography variant="body1" color="text.secondary">
                        No customer reviews available 
                      </Typography>
                    </TableCell>
                  </TableRow>
                );
              }
              
              return (
                <TableRow>
                  <TableCell sx={{ fontWeight: 'bold', backgroundColor: themeConfig.colors.background.neutral, border: `1px solid ${themeConfig.colors.border}`, verticalAlign: 'top' }}>
                    Rating & Reviews
                  </TableCell>
                  
                  {products.map((product, index) => (
                    <TableCell key={index} sx={{ border: `1px solid ${themeConfig.colors.border}`, verticalAlign: 'top' }}>
                      {product && product.reviews && product.reviews.length > 0 ? (
                        <Box>
                          <Typography variant="body1" sx={{ fontWeight: 'bold', mb: 1 }}>
                            Average Rating: {(product.reviews.reduce((acc, review) => acc + review.rating, 0) / product.reviews.length).toFixed(1)}/5
                          </Typography>
                          
                          {/* Display most recent review */}
                          {product.reviews.slice(0, 1).map((review, idx) => (
                            <Box key={idx} sx={{ mb: 1, p: 1, bgcolor: themeConfig.colors.background.neutral, borderRadius: 1 }}>
                              <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                                {review.user_name || 'Anonymous'} - {new Date(review.created_at).toLocaleDateString()}
                              </Typography>
                              <Typography variant="body2">
                                Rating: {review.rating}/5
                              </Typography>
                              <Typography variant="body2">
                                {review.comment || 'No comment provided'}
                              </Typography>
                            </Box>
                          ))}
                          
                          {product.reviews.length > 1 && (
                            <Button 
                              size="small" 
                              onClick={() => viewProductDetails(product.id)}
                              sx={{ mt: 1 }}
                            >
                              View all {product.reviews.length} reviews
                            </Button>
                          )}
                        </Box>
                      ) : (
                        'No reviews available'
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              );
            })()}
          </TableBody>
        </Table>
      </TableContainer>

      {/* No Products Selected Message */}
      {!products.some(p => p !== null) && (
        <Box sx={{ textAlign: 'center', mt: 4, p: 4, backgroundColor: themeConfig.colors.background.neutral, borderRadius: 2 }}>
          <Typography variant="h6">No products selected for comparison</Typography>
          <Typography variant="body1" sx={{ mt: 2 }}>
            Search for products above to start comparing
          </Typography>
        </Box>
      )}
    </Container>
  );
}

export default Compair;
