import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Box, Grid, Typography, Skeleton } from "@mui/material";
import { useParams, useLocation } from "@/lib/router"; // To capture the dynamic part of the URL
import { useStorefrontData } from "@/context/StorefrontDataContext.jsx";
import ProductsService from "../../../service/product/ProductsService.js";
import Categories from "../../../components/categories/Categories.jsx";
import DefaultProductImage from "../../../assets/img/Product.png";
import { calculateDiscountedPrice, calculateStrikePrice } from "../../../utils/priceCalculations.js";
import { useSelector } from "react-redux";
import { useThemeConfig } from "../../../context/themeHooks.js";
import { useCurrentVendorId } from "../../../utils/shopUtils.js";
import ProductCard from "@/components/hot-card/ProductCards/ProductCard/index.jsx";
import { isVideoSection } from "./homeSectionUtils.js";
import ViewAllVideos from "./ViewAllVideos.jsx";

const getNumericVendorId = (vendorId) => {
  if (vendorId === null || vendorId === undefined || vendorId === "") {
    return null;
  }

  const parsedVendorId = Number(vendorId);
  return Number.isFinite(parsedVendorId) ? parsedVendorId : null;
};

const mergeUniqueProducts = (currentProducts, incomingProducts) => {
  const seenProductIds = new Set(
    currentProducts
      .map((product) => product?.id)
      .filter((id) => id !== undefined && id !== null)
  );

  const uniqueIncomingProducts = incomingProducts.filter((product) => {
    const productId = product?.id;

    if (productId === undefined || productId === null) {
      return true;
    }

    if (seenProductIds.has(productId)) {
      return false;
    }

    seenProductIds.add(productId);
    return true;
  });

  return [...currentProducts, ...uniqueIncomingProducts];
};

function ViewAllProducts() {
  const { themeConfig } = useThemeConfig();
  const { type } = useParams(); // Get the type from the URL
  const location = useLocation();
  const { sectionsProps } = useStorefrontData();

  const isVideoType = useMemo(() => {
    const normType = String(type || "").trim().toUpperCase();
    if (normType === "VIDEOS" || normType === "VIDEO") return true;
    if (location.state?.type === "VIDEO") return true;

    if (sectionsProps?.sections && Array.isArray(sectionsProps.sections)) {
      return sectionsProps.sections.some(
        (s) =>
          isVideoSection(s) &&
          (s.type?.toUpperCase() === normType ||
            s.title?.toUpperCase().replace(/\s+/g, "_") === normType ||
            s.title?.trim().toLowerCase() === String(type || "").trim().toLowerCase().replace(/_/g, " "))
      );
    }
    return false;
  }, [location.state?.type, sectionsProps?.sections, type]);

  const [newArrivalProducts, setNewArrivalProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const observerRef = useRef(null);
  const activeQueryKeyRef = useRef(null);
  const fetchedPagesRef = useRef(new Set());
  const loadingRef = useRef(false);
  const hasMoreRef = useRef(true);
  const isMountedRef = useRef(false);
  const resetPendingRef = useRef(false);

  const { user: userAllDetails } = useSelector((state) => state.user);
  const userId = userAllDetails?.id ?? null;
  const vendorId = useCurrentVendorId();
  const vendorRequestId = getNumericVendorId(vendorId);
  const limit = 20; // Number of products per page
  const queryKey = `${type || ""}:${vendorRequestId || "no-vendor"}:${userId || "guest"}`;

  // Fetch products based on the type from the URL
  const fetchProducts = useCallback(async (page) => {
    if (isVideoType || !type || vendorRequestId === null || loadingRef.current || (!hasMoreRef.current && page !== 1)) {
      return;
    }

    const requestKey = `${queryKey}:${page}`;

    if (fetchedPagesRef.current.has(requestKey)) {
      return;
    }

    fetchedPagesRef.current.add(requestKey);
    loadingRef.current = true;

    try {
      setLoading(true);
      setError(null);

      const response = await ProductsService.getProductsList({
        search: null,
        shopId: null,
        vendor_id: vendorRequestId,
        productId: null,
        type: type, // Use `type` from the URL to filter products
        page: page.toString(),
        is_approved: "APPROVED",
        status: "ACTIVE",
        user_id: userId,
        limit: limit.toString(),
        sort_by: "LATEST",
        order: null,
      });

      if (!response || !response?.data?.data) {
        throw new Error("Invalid response format from API");
      }

      const products = response.data.data;

      if (!isMountedRef.current || activeQueryKeyRef.current !== queryKey) {
        return;
      }

      setNewArrivalProducts((prevProducts) =>
        mergeUniqueProducts(page === 1 ? [] : prevProducts, products)
      );

      // Check if there are more products to load
      const shouldLoadMore = products.length >= limit;
      hasMoreRef.current = shouldLoadMore;
      setHasMore(shouldLoadMore);
    } catch (err) {
      fetchedPagesRef.current.delete(requestKey);

      if (isMountedRef.current && activeQueryKeyRef.current === queryKey) {
        setError(err.message);
      }
    } finally {
      if (isMountedRef.current && activeQueryKeyRef.current === queryKey) {
        loadingRef.current = false;
        setLoading(false);
      }
    }
  }, [queryKey, type, userId, vendorRequestId]);

  useEffect(() => {
    isMountedRef.current = true;

    return () => {
      isMountedRef.current = false;
      observerRef.current?.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!type || vendorRequestId === null) {
      activeQueryKeyRef.current = null;
      fetchedPagesRef.current.clear();
      loadingRef.current = false;
      hasMoreRef.current = true;
      resetPendingRef.current = false;
      observerRef.current?.disconnect();

      setNewArrivalProducts([]);
      setCurrentPage(1);
      setHasMore(true);
      setError(null);
      return;
    }

    if (activeQueryKeyRef.current === queryKey) {
      return;
    }

    activeQueryKeyRef.current = queryKey;
    fetchedPagesRef.current.clear();
    loadingRef.current = false;
    hasMoreRef.current = true;
    resetPendingRef.current = true;
    observerRef.current?.disconnect();

    setNewArrivalProducts([]);
    setCurrentPage(1);
    setHasMore(true);
    setError(null);
  }, [queryKey, type, vendorRequestId]);

  useEffect(() => {
    if (!type || vendorRequestId === null || activeQueryKeyRef.current !== queryKey) {
      return;
    }

    if (resetPendingRef.current) {
      if (currentPage !== 1) {
        return;
      }

      resetPendingRef.current = false;
    }

    fetchProducts(currentPage); // Fetch products when the page or type changes
  }, [currentPage, fetchProducts, queryKey, type, vendorRequestId]);

  const lastProductRef = useCallback((node) => {
    if (!node || loadingRef.current || !hasMoreRef.current) {
      return;
    }

    observerRef.current?.disconnect();
    observerRef.current = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || loadingRef.current || !hasMoreRef.current) {
          return;
        }

        setCurrentPage((prevPage) => {
          const nextPage = prevPage + 1;
          const nextRequestKey = `${activeQueryKeyRef.current}:${nextPage}`;

          return fetchedPagesRef.current.has(nextRequestKey) ? prevPage : nextPage;
        });
      },
      { threshold: 0.25 }
    );

    observerRef.current.observe(node);
  }, []);

  if (isVideoType) {
    return <ViewAllVideos titleOverride={type?.replace(/_/g, " ")} />;
  }

  return (
    <>
      <Grid container maxWidth="xl" sx={{ my: { xs: 2, md: 3 }, px: { xs: 1.5, sm: 2.5, md: 3 } }} spacing={2}>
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
                marginBottom: 2,
              }}
            >
              {/* Dynamically set the title based on URL */}
              <Typography variant="h4">{type?.replace(/_/g, " ")}</Typography>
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
                newArrivalProducts.map((product, index) => {
                  const combinationId =
                    product.combination && product.combination.length > 0
                      ? product.combination[0].id
                      : null;
                  const shopName = product.shop?.name || "";
                  const isWishList = product?.isWishList;
                  const showStock = product.is_show_stock;
                  const isLastProduct = newArrivalProducts.length === index + 1;

                  return (
                    <Grid
                      item
                      xs={6}
                      sm={4}
                      md={4}
                      lg={3}
                      xl={3}
                      key={product.id}
                      ref={isLastProduct ? lastProductRef : null}
                    >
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

              {error && (
                <Typography color="error" sx={{ width: "100%", mt: 2, textAlign: "center" }}>
                  {error}
                </Typography>
              )}

              {!hasMore && !loading && newArrivalProducts.length > 0 && (
                <Typography sx={{ width: "100%", mt: 2, textAlign: "center" }}>
                  No more products to load
                </Typography>
              )}
            </Grid>

          </section>
        </Grid>
      </Grid>
    </>
  );
}

export default ViewAllProducts;
