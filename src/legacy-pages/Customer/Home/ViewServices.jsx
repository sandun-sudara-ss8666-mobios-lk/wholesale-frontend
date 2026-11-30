import { useEffect, useRef, useState } from "react";
import { Box, Grid, Typography, Skeleton } from "@mui/material";
import { useParams } from "@/lib/router"; // To capture the dynamic part of the URL
import ProductsService from "../../../service/product/ProductsService.js";
import ProductCard from "../../../components/hot-card/ProductCards/ProductCard/index.jsx";
import Categories from "../../../components/categories/Categories.jsx";
import DefaultProductImage from "../../../assets/img/Product.png";
import { calculateDiscountedPrice, calculateStrikePrice } from "../../../utils/priceCalculations.js";
import { useSelector } from "react-redux";
import {useThemeConfig} from "../../../context/themeHooks.js";
import { useCurrentVendorId } from "../../../utils/shopUtils.js";

const getNumericVendorId = (vendorId) => {
  if (vendorId === null || vendorId === undefined || vendorId === "") {
    return null;
  }

  const parsedVendorId = Number(vendorId);
  return Number.isFinite(parsedVendorId) ? parsedVendorId : null;
};

function ViewServices() {
  const {themeConfig} = useThemeConfig();
  const { product_type } = useParams(); // Get the type from the URL
  const [newArrivalProducts, setNewArrivalProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const observerRef = useRef(null);

  const { user: userAllDetails } = useSelector((state) => state.user);
  const vendorId = useCurrentVendorId();
  const vendorRequestId = getNumericVendorId(vendorId);
  const limit = 20; // Number of products per page

  // Fetch products based on the type from the URL
  const fetchProducts = async (page) => {
    if (!product_type || vendorRequestId === null) {
      return;
    }

    try {
      setLoading(true);
      const response = await ProductsService.getProductsList({
        search: null,
        shopId: null,
        vendor_id: vendorRequestId,
        productId:null,
        product_type,
        page: page.toString(),
        is_approved:"APPROVED",
        status: "ACTIVE",
        user_id: userAllDetails?.id,
        limit: limit.toString(),
        sort_by: "LATEST",
        order: null,
      });

      if (!response || !response?.data?.data) {
        throw new Error("Invalid response format from API");
      }

      const products = response.data.data;

      // Append new products to the existing list
      setNewArrivalProducts((prevProducts) => [...prevProducts, ...products]);

      // Check if there are more products to load
      if (products.length < limit) {
        setHasMore(false);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts(currentPage); // Fetch products when the page or type changes
  }, [currentPage, product_type, vendorRequestId]);

  useEffect(() => {
    if (loading) return;

    const observer = new IntersectionObserver(
        (entries) => {
          if (entries[0].isIntersecting && hasMore) {
            setCurrentPage((prevPage) => prevPage + 1);
          }
        },
        { threshold: 1.0 }
    );

    if (observerRef.current) {
      observer.observe(observerRef.current);
    }

    return () => {
      if (observerRef.current) {
        observer.unobserve(observerRef.current);
      }
    };
  }, [loading, hasMore]); 

  return (
      <>
        <Box sx={{ display: "flex", justifyContent: "space-between", flex: 1 }}></Box>

        <Grid container  spacing={2}>
          <Grid item md={3} xl={3} sx={{ display: { xs: "none", md: "block" } }}>
            <Box
              sx={{
                position: "sticky",
                top: { xs: "auto", sm: "145px", md: "160px" },
                maxHeight: { sm: "calc(100vh - 170px)", md: "calc(100vh - 185px)" },
                alignSelf: "flex-start",
                zIndex: 10,
              }}
            >
              <Categories headerTitle="All Categories" vendorId={vendorId} />
            </Box>
          </Grid>

          <Grid item xs={12} md={9} xl={9}>
            {/* New Arrivals Section */}
            <section>
              <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginTop: 0,
                    marginBottom: 1,
                  }}
              >
                {/* Dynamically set the title based on URL */}
                <Typography variant="h4">SERVICES</Typography>
              </Box>

              <Grid container spacing={2}>
                {/* Show Skeletons While Loading */}
                {loading && newArrivalProducts.length === 0
                    ? Array.from({ length: limit }).map((_, index) => (
                        <Grid item xs={6} sm={4} md={4} lg={3} xl={3} key={index}>
                          <Skeleton
                              variant="rectangular"
                              sx={{
                                height: { xs: 200, sm: 240, lg: 240 },
                                borderRadius: "10px",
                                backgroundColor: themeConfig.colors.background.neutral,
                              }}
                          />
                        </Grid>
                    ))
                    : // Display Fetched Products
                    newArrivalProducts.map((product) => {
                      const combinationId =
                          product.combination && product.combination.length > 0
                              ? product.combination[0].id
                              : null;
                      const shopName = product.shop?.name || "";
                      const isWishList = product?.isWishList;
                      const showStock = product.is_show_stock;

                      return (
                          <Grid item xs={6} sm={4} md={4} lg={3} xl={3} key={product.id}>
                            <ProductCard product={product} source_pricing={product.source_pricing}
                                productImg={
                                  product.thumbnail
                                      ? `${process.env.NEXT_PUBLIC_BASE_URL}/media/${product.thumbnail}?type=brand`
                                      : DefaultProductImage
                                }
                                productTitle={product.name || "No Title"}
                                productDescription={product.short_description || ""}
                                price={calculateDiscountedPrice(
                                    product.unit_price,
                                    product.discount_type || "",
                                    product.discount
                                )}
                                strikePrice={
                                  product.discount
                                      ? calculateStrikePrice(
                                          product.unit_price,
                                          product.tax || 0,
                                          product.tax_type || "",
                                          product.tax_model || ""
                                      )
                                      : null
                                }
                                discount={product.discount}
                                discount_type={product.discount_type || ""}
                                slug={product.slug}
                                id={product.id}
                                brandName={product.brand?.name || "No Brand"}
                                soldCount={product.order_count}
                                {...(showStock && { stockCount: product.current_stock })}
                                hoverImage={
                                  product.brand?.image
                                      ? `${process.env.NEXT_PUBLIC_BASE_URL}/media/${product.brand?.image}?type=brand`
                                      : DefaultProductImage
                                }
                                combinationId={combinationId}
                                combinations={product.combination}
                                shopName={shopName}
                                isWishlist={isWishList}
                                moq={product.minimum_order_qty}
                                isQuotationEnable={product.is_quotation_enabled}
                                isNewProduct={product.is_new_product}
                                BadgeLable={product.badge_label}
                                productType={product.product_type?.name || "Physical"}
                                verified={product.shop?.vendor?.is_verified === "Y" ? true : false}
                            />
                          </Grid>
                      );
                    })}

                {/* Show Skeletons While Paginating */}
                {loading &&
                    newArrivalProducts.length > 0 &&
                    Array.from({ length: limit }).map((_, index) => (
                        <Grid item xs={6} sm={4} md={4} lg={3} xl={3} key={`loading-${index}`}>
                          <Skeleton
                              variant="rectangular"
                              sx={{
                                height: { xs: 200, sm: 240, lg: 240 },
                                borderRadius: "10px",
                                backgroundColor: themeConfig.colors.background.neutral,
                              }}
                          />
                        </Grid>
                    ))}
              </Grid>

              {/* Observer Target */}
              <div ref={observerRef} style={{ height: "1px", visibility: "hidden" }}></div>
            </section>
          </Grid>
        </Grid>
      </>
  );
}

export default ViewServices;
