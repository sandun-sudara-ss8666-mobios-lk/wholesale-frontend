import {
    Box,
    Breadcrumbs,
    FormControl,
    Grid,
    IconButton,
    InputAdornment,
    InputLabel,
    MenuItem,
    Select,
    TextField,
    Typography,
    useMediaQuery,
} from "@mui/material";
import ProductCard from "../../components/hot-card/ProductCards/ProductCard/index.jsx";
import {getLabelDetails} from "../../utils/constants.js";
import {useLocation, useNavigate, useParams} from "@/lib/router";
import DetailCard from "../../components/vendordetail-card/DetailCard.jsx";
import VendorCategories from "../../components/categories/VendorCategories.jsx";
import {Clear, Search} from "@mui/icons-material";
import {useTheme} from "@emotion/react";
import {useThemeConfig} from "../../context/themeHooks.js";
import React, {useEffect, useState} from "react";
import ProductsService from "../../service/product/ProductsService.js";
import ProductImage from "../../../src/assets/products/p1-a.png";
import VendorBannerCarousel from "../../components/banner/vendorBanner.jsx";
import calculateDiscountedPrice from "../../utils/discount.js";
import DefaultProductImage from "../../assets/img/Product.png";
import VendorService from "../../service/vendor/VendorService.js";
import Profile from "../../../public/Logo.png";
import Loading from "../../components/loading-animation/Loading.jsx";
import ProductContainer from "../../components/container/ProductContainer/index.jsx";

function Landing() {
    const theme = useTheme();
    const {themeConfig} = useThemeConfig();
    const [vendorProducts, setVendorProducts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [vendorDetails, setVendorDetails] = useState({});
    const {vendorId, shopId, categoryId} = useParams(); // Assumes the route is defined like `/vendors/:vendorId`
    const location = useLocation();
    const [selectedCategory, setSelectedCategory] = useState({id: null, name: ''});
    const [selectedSubCategory, setSelectedSubCategory] = useState({id: null, name: ''});
    const [dataFetched, setDataFetched] = useState(false);
    const LABEL_DETAILS = getLabelDetails(location.pathname, vendorDetails, vendorId);
    const [filter, setFilter] = useState();
    // const LABEL_DETAILS = getLabelDetails(location.pathname, vendorDetails, vendorId);
    const navigate = useNavigate();
    const [searchQuery, setSearchQuery] = useState("");
    const [isValidToken, setIsValidToken] = useState(null);
    const [vendorToken, setVendorToken] = useState(null);

    const isSmall = useMediaQuery("(max-width: 375px)");
    const isMedium = useMediaQuery("(min-width: 376px) and (max-width: 1199px)");
    const isLarge = useMediaQuery("(min-width: 1200px) and (max-width: 1999px)");
    const isExtraLarge = useMediaQuery("(min-width: 2000px)");

    const getPageLimit = () => {
        if (isSmall) return 4; // 320px to 375px
        if (isMedium) return 4; // 376px to 1199px
        if (isLarge) return 5; // 1200px to 1499px
        if (isExtraLarge) return 6; // 1500px and forward
        return 1; // Default limit
    };
    // Log vendorId to verify
    console.log("Vendor ID from URL:", vendorId);

    const fetchProducts = async (type, setProducts, sortBy) => {
        try {
            setLoading(true);
            setDataFetched(false);
            const response = await ProductsService.getProductsList({

                name: searchQuery == "" ? null : searchQuery,
                brand_id: null,
                shop_id: shopId,
                product_type_id: null,
                category_id: selectedCategory.id,
                sub_category_id: selectedSubCategory.id,
                vendor_id: vendorId,
                status: "ACTIVE",
                sort_by: sortBy,
                type: type,
                page: 1,
                limit: 100,
                is_approved: "APPROVED",

            });

            if (!response || !response?.data?.data) {
                throw new Error("Invalid response format from API");
            }

            const products = response.data.data;
            setVendorProducts(products);
            setProducts(products);
            console.log("categoryId: ", categoryId)
            setDataFetched(true);
        } catch (err) {
            setError(err.message);
            setDataFetched(true);
        } finally {
            setLoading(false);
        }
    };

    const fetchVendorDetails = async () => {
        try {
            setLoading(true);
            const response = await VendorService.getVendorById(vendorId);
            if (!response?.data) {
                throw new Error("Failed to fetch vendor details");
            }

            const mappedDetails = {
                id: response?.data?.id || 0,
                sellerProfile: response?.data?.shop?.image || Profile,
                shopName: response?.data?.shop?.name || "Unknown Shop",
                banners: response?.data?.shop?.banners || [],
                productsCount: response?.data?.product_count || 0,
                rating: response.data.average_rating || 0,
                reviewsCount: response.data.reviewCount || 0,
                description: response.data.shop.description || "",
                orderCount: response?.data?.order_count || 0,
                aboutus: response?.data?.shop?.about_us || "aboutUs is not available",
                contactus: response?.data?.shop?.contact_us || "contactUs is not available",
                shopNumber: response?.data?.shop?.contact,
                shopNumber2: response?.data?.shop?.contact2,
                whatsAppNumber: response?.data?.shop?.whatsapp_number,
                shopAddress1: response.data.shop.address_line1 || "",
                shopAddress2: response.data.shop.address_line2 || "",
                city: response.data.shop.city || "",
                district: response.data.shop.district || "",
                zip_code: response.data.shop.zip_code || "",
                branchNetwork: response?.data?.shop?.branch_network || "contactUs is not available",
                status: response.data.status || "Unknown",
                verified: response?.data?.is_verified === "Y" ? true : false,
            };
            navigate(location.pathname, {state: {vendorDetails: mappedDetails}});
            sessionStorage.setItem("vendorDetails", JSON.stringify(mappedDetails));

            setVendorDetails(mappedDetails);
            console.log("vendorDetails", mappedDetails)
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    //    useEffect(() => {
    //     const validateToken = async () => {
    //         try {
    //             setLoading(true);
    //             const response = await VendorService.createVendorPreviewToken(vendorId);

    //             if (response.status === 200) {
    //                 setIsValidToken(true);
    //                 setVendorToken(response.data.preview_token);
    //                 console.log('vendorToken:', response.data.preview_token);
    //             } else {
    //                 setIsValidToken(false);
    //             }
    //         } catch (error) {
    //             console.error('Token validation failed:', error);
    //             setIsValidToken(false);
    //             setError('Invalid or expired preview token');
    //         } finally {
    //             setLoading(false);
    //         }
    //     };

    //     if (vendorId) {
    //         validateToken();
    //     }
    // }, [vendorId]);

    useEffect(() => {
        fetchProducts("NEW_ARRIVALS", setVendorProducts, filter)
            .then((r) => console.log("Fetched VENDORPRODUCTS:", r))
            .catch((err) => console.error("Error fetching VENDORPRODUCTS:", err));
    }, [filter]);

    // useEffect(() => {
    //     fetchProducts("NEW_ARRIVALS/RECOMMENDED_PRODUCT", setVendorProducts)
    //         .then((r) => console.log("Fetched VENDORPRODUCTS:", r))
    //         .catch((err) => console.error("Error fetching VENDORPRODUCTS:", err));
    // }, []);
    useEffect(() => {
        console.log("Category changed:", selectedCategory); // Debugging
        fetchProducts("NEW_ARRIVALS", selectedCategory.id, selectedSubCategory.id);
    }, [selectedCategory.id, selectedSubCategory.id, vendorId, searchQuery]);


    useEffect(() => {
        if (vendorId) {
            fetchVendorDetails();
        }
    }, [vendorId]);

    const isValidImage = (imageUrl) => {
        // Check if the URL contains a valid image extension
        return imageUrl && /\.(jpg|jpeg|png|gif|jfif)$/i.test(imageUrl);
    };

    // after your fetch/useEffects…

    // redirect & clear if vendor missing or inactive
    useEffect(() => {
        if (!loading && (!vendorDetails || vendorDetails.status === "INACTIVE")) {
            // 1) clear sessionStorage & state
            sessionStorage.removeItem("vendorDetails");
            setVendorDetails(null);

            // 2) clear window.name tabData
            if (window.name) {
                try {
                    const tabData = JSON.parse(window.name);
                    delete tabData.vendorDetails;
                    window.name = JSON.stringify(tabData);
                } catch (e) {
                    console.error("Could not clear window.name", e);
                }
            }

            // 3) redirect home
            navigate("/", {replace: true});
        }
    }, [loading, vendorDetails, navigate]);

    // because the redirect happens in the effect, just guard your render:
    if (!loading && !vendorDetails) {
        return null;
    }


    return (
        <>
            {/*<Box sx={{px: {xs: 0, sm: 4, md: 6, lg: 10, xl: 10}}} >*/}
            {/* Section ---- Slider 1 */}
            <section>
                <Grid
                    container
                    spacing={2}
                    mt={{ xs: 1, md: 2 }}
                    direction={{xs: "column", sm: "row"}} // Column on mobile, row on larger screens
                    alignItems="stretch" // Ensures both items stretch to the same height
                >
                    {/* BannerCarousel */}
                    <Grid item xs={12} sm={9} sx={{display: "flex"}}>
                        {/*<Box sx={{ flexGrow: 1 }}>*/}
                        {vendorDetails.banners && vendorDetails.banners.length > 0 ? (
                            <VendorBannerCarousel banners={vendorDetails.banners}/>
                        ) : (
                            <Box
                                sx={{
                                    flexGrow: 1,
                                    display: "flex",
                                    justifyContent: "center",
                                    alignItems: "center",
                                    minHeight: "200px" // Adjust height as needed
                                }}
                            >
                                <Box sx={{transform: "scale(0.5)"}}>
                                    <Loading/>
                                </Box>
                            </Box>
                        )} {/*</Box>*/}
                    </Grid>

                    {/* DetailCard */}
                    <Grid item xs={12} sm={3} sx={{display: "flex"}}>
                        <Box sx={{flexGrow: 1}}>
                            {vendorDetails.sellerProfile ?
                                <DetailCard
                                    sellerProfile={
                                        isValidImage(vendorDetails.sellerProfile)
                                            ? `${process.env.NEXT_PUBLIC_BASE_URL}/media/${vendorDetails.sellerProfile}?type=profile`
                                            : Profile
                                    }
                                    shopName={vendorDetails.shopName}
                                    shopNumber={vendorDetails.shopNumber}
                                    shopNumber2={vendorDetails.shopNumber2}
                                    whatsAppNumber={vendorDetails.whatsAppNumber}
                                    productsCount={vendorDetails.productsCount}
                                    rating={vendorDetails.rating}
                                    reviewsCount={vendorDetails.reviews_count}
                                    orderCount={vendorDetails.orderCount}
                                    description={vendorDetails.description}
                                    shopAddress1={vendorDetails.shopAddress1}
                                    shopAddress2={vendorDetails.shopAddress2}
                                    city={vendorDetails.city}
                                    district={vendorDetails.district}
                                    zip_code={vendorDetails.zip_code}
                                    verified={vendorDetails.verified}
                                /> : <Loading/>}
                        </Box>
                    </Grid>
                </Grid>
            </section>


            {/*Section -----2*/}

            {/* <section>
                    <Box sx={{
                        background: themeConfig.colors.background.neutral,
                        p: 4,
                        borderRadius: "20px",
                        display: 'flex',
                        justifyContent: 'space-between',
                        mt: 5
                    }}>
                        <Box sx={{ width: '60%' }}>
                            <Typography variant="h4">
                                SEE OUR BEST TRENDING PRODUCT NOW
                            </Typography>
                            <Typography variant="subtitle1" mt={1} color={themeConfig.colors.text.secondary}>
                                Lorem ipsum dolor sit amet consectetur. Erat egestas enim at bibendum id aliquet
                                maecenas nunc. Metus vitae viverra a quis. Sagittis ut vitae tellus cras aliquam eu
                                aliquet in diam. </Typography>
                        </Box>

                        <Box display="flex" justifyContent="center" alignItems="center">
                            <Button variant="outlined">Shop Now</Button>
                        </Box>
                    </Box>
                </section> */}

            {/*=======================Hot Deals Section============================*/}
            <section>
                <Box
                    sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        flex: 1,
                        mt: 3,
                    }}
                >
                    {/* <Box
                                sx={{
                                    display: { xs: "none", md: "flex" },
                                    flexDirection: 'row'
                                }}
                            >
                                <Typography variant="h4">CATEGORIES </Typography>
                                <Typography variant="subtitle2" sx={{mt:1.2}}>{selectedCategory.name ? ` / ${selectedCategory.name}`: null} {selectedSubCategory.name ? ` / ${selectedSubCategory.name}`: null}</Typography>
                            </Box> */}
                    <Box sx={{display: {xs: "none", md: "block"}}}>
                        <Breadcrumbs
                            separator={"/"}
                            aria-label="breadcrumb"
                            sx={{
                                alignItems: "center", "& .MuiBreadcrumbs-separator, & .MuiTypography-root": {
                                    color: themeConfig.colors.text.primary
                                }
                            }}
                        >
                            <Typography variant="h4">CATEGORIES </Typography>


                            {/* Category crumb (clickable back to just categories) */}
                            {selectedCategory.name && (
                                <Typography
                                    variant="h7"
                                >
                                    {selectedCategory.name}
                                </Typography>
                            )}

                            {/* Sub-category (current page) */}
                            {selectedSubCategory.name && (
                                <Typography variant="h7">
                                    {selectedSubCategory.name}
                                </Typography>
                            )}
                        </Breadcrumbs>
                    </Box>

                    <Box
                        sx={{
                            display: "flex",
                            justifyContent: "flex-end",
                            gap: 2,
                        }}
                    >
                        <Grid item xs={3}>
                            <FormControl
                                fullWidth
                                sx={{
                                    width: "150px",
                                    borderRadius: "10px",
                                    backgroundColor: theme.palette.grey[300],
                                }}
                                size="small"
                            >
                                <InputLabel>Sort By</InputLabel>
                                <Select
                                    value={filter}
                                    label="Filter By"
                                    onChange={(e) => setFilter(e.target.value)} // Update filterBy state
                                >
                                    <MenuItem value="">None</MenuItem>
                                    <MenuItem value="LATEST">Latest</MenuItem>
                                    <MenuItem value="OLDEST">Oldest</MenuItem>
                                    <MenuItem value="HIGH_RATED">Most Popular</MenuItem>
                                    <MenuItem value="POPULAR">Highest Rated</MenuItem>
                                </Select>
                            </FormControl>
                        </Grid>
                        <Grid
                            item
                            xs={5}
                            sx={{display: "flex", alignItems: "center"}}
                        >
                            <TextField
                                placeholder="Search"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                sx={{
                                    width: "100%",
                                    borderRadius: "10px",
                                    backgroundColor: theme.palette.grey[300],
                                }}
                                size="small"
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <Search/>
                                        </InputAdornment>
                                    ),
                                    endAdornment: searchQuery && (
                                        <InputAdornment position="end">
                                            <IconButton onClick={() => setSearchQuery("")} edge="end">
                                                <Clear/>
                                            </IconButton>
                                        </InputAdornment>
                                    ),
                                }}
                            />
                        </Grid>
                    </Box>
                </Box>

                <Grid container sx={{mt: 1}} spacing={2}>

                    <Grid item md={3} sx={{
                        display: {xs: 'none', md: 'block'},
                        position: {md: 'sticky'},
                        top: {md: '100px'},
                        alignSelf: 'flex-start',
                        maxHeight: {md: 'calc(100vh - 120px)'},
                        overflowY: {md: 'auto'},
                    }}>
                        <VendorCategories
                            onSelectCategory={(id, name) => setSelectedCategory({id, name})}
                            onSelectSubCategory={(id, name) => setSelectedSubCategory({id, name})}
                        />
                    </Grid>

                    <Grid item xs={12} md={9}>
                        <Grid container spacing={2}>
                            {loading ? (
                                // Display Loader while fetching data
                                <Box
                                    sx={{
                                        display: "flex",
                                        justifyContent: "center",
                                        alignItems: "center",
                                        height: "50vh", // Center the loader vertically
                                        width: "100%",
                                    }}
                                >
                                    <Loading/>
                                </Box>
                            ) : vendorProducts.length > 0 ? (
                                // Display products if available
                                vendorProducts.map((product) => (
                                    <Grid item xs={6} sm={4} md={4} lg={3} xl={3} key={product.id}>
                                        <ProductCard product={product} source_pricing={product.source_pricing}
                                            productImg={
                                                product.thumbnail
                                                    ? `${process.env.NEXT_PUBLIC_BASE_URL}/media/${product.thumbnail}?type=brand`
                                                    : ProductImage // Use default placeholder image if thumbnail is missing
                                            }
                                            productDescription={product.short_description || ""}
                                            productTitle={product.name || "No Title"} // Use "No Title" if product name is unavailable
                                            // productType={product?.product_type?.name}
                                            price={calculateDiscountedPrice(
                                                product.unit_price,
                                                product.discount_type,
                                                product.discount
                                            )}
                                            strikePrice={product.discount ? product.unit_price : 0} // Show strike price only if discount exists
                                            discount={product.discount || 0} // Discount percentage
                                            discount_type={product.discount_type}
                                            slug={product.slug} // Product slug for navigation
                                            id={product.id} // Product ID for identification
                                            soldCount={product.order_count}
                                            stockCount={product.current_stock}
                                            brandName={product.brand?.name || "No Brand"}
                                            hoverImage={
                                                product.brand?.image
                                                    ? `${process.env.NEXT_PUBLIC_BASE_URL}/media/${product.brand?.image}?type=brand`
                                                    : DefaultProductImage
                                            }
                                            moq={product.minimum_order_qty}
                                            isQuotationEnable={product.is_quotation_enabled}
                                            isNewProduct={product.is_new_product}
                                            BadgeLable={product.badge_label}
                                            verified={product.shop?.vendor?.is_verified === "Y" ? true : false}
                                            productType={product.product_type?.name || "Physical"}
                                            vendorId={vendorId}
                                        />
                                    </Grid>
                                ))
                            ) : !loading && dataFetched && vendorProducts.length === 0 ? (
                                // Show "No products found" when data is fetched but empty
                                <Box
                                    sx={{
                                        display: "flex",
                                        justifyContent: "center",
                                        mt: 5,
                                        width: "100%",
                                    }}
                                >
                                    <Typography variant="subtitle1" fontWeight={500} color="Red">
                                        {searchQuery ?
                                            `No products found for "${searchQuery}"` :
                                            selectedCategory.name || selectedSubCategory.name ?
                                                "No products found in this category" :
                                                "Products Not Available"
                                        }
                                    </Typography>
                                </Box>
                            ) : null}
                        </Grid>
                    </Grid>

                </Grid>
            </section>

            <Box sx={{mt: 5}}>
                <ProductContainer
                    title="JUST FOR YOU"
                    limit={getPageLimit()}
                    smallMedium={6}
                    medium={3}
                    large={2.4}
                    extraLarge={2}
                    type="NEW_ARRIVALS"
                    requestParams={{
                        category_id: selectedCategory.id,
                        sub_category_id: selectedSubCategory.id,
                        vendor_id: parseInt(vendorId, 10),
                        shop_id: shopId,
                        sort_by: "LATEST"
                    }}

                    // categoryId={categoryId}
                    // viewAllLink={`/categories/${slug || "default-slug"}/${categoryId || "default-id"}`}
                />
            </Box>


            {/*</Box>*/}
            {/*=======================New Arrivals Section============================*/}
            {/* <section>
                <Grid
                    container
                    spacing={2}
                    sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        mt: 7, mb: 7,
                        flexDirection: { xs: 'column', sm: 'row', md: 'row' }, // Keep flexDirection as row even for small screens
                    }}
                >
                    {LABEL_DETAILS.map((label) => (
                        <Grid key={label.id} item xs={12} sm={4} md={4}  >
                            <BottomLabel
                                labelIcon={label.labelIcon}
                                labelTitle={label.labelTitle}
                                labelContent={label.labelContent}
                            />
                        </Grid>
                    ))}
                </Grid>
            </section> */}

            {/*
                <Grid container sx={{ mt: 2 }} spacing={2}>

                    {NEW_ARRIVAL_PRODUCTS.map((product) => (
                        <Grid item xs={12} md={3} key={product.id}>
                            <ProductCard
                                productImg={product.productImg}
                                productTitle={product.productTitle}
                                price={product.price}
                                strikePrice={product.strikePrice}
                                discount={product.discount}
                            />
                        </Grid>
                    ))}
                </Grid>

            </section> */}

            {/*=======================Painting Tips Section============================*/}

            {/* <section>
                <Box sx={{
                    background: themeConfig.colors.background.neutral,
                    // p: 4,
                    borderRadius: "20px",
                    display: 'flex',
                    // justifyContent: 'space-between',
                    mt: 5
                }}>
                    <img src={PaintingImg} style={{ width: '350px' }} alt="hot-deals" />

                    <Box display="flex" justifyContent="center" alignItems="center" width="100%" flexDirection="column">
                        <Typography variant="h4" color={themeConfig.colors.text.secondary}>Lorem ipsum dolor sit amet consectetur</Typography>
                        <Typography variant="p" color={themeConfig.colors.text.secondary} textAlign="center">Lorem ipsum dolor sit amet consectetur. Lacus pellentesque felis laoreet massa diam. Euismod porta in imperdiet posuere habitasse est tortor aliquam adipiscing</Typography>

                        <Button variant="contained" sx={{
                            mt: 1,
                            backgroundColor: themeConfig.colors.background.paper,
                            color: themeConfig.colors.text.primary,
                            '&:hover': {
                                backgroundColor: themeConfig.colors.background.paper,
                                boxShadow: 'none'
                            }
                        }}>
                            Shop Now
                        </Button>                        </Box>
                </Box>
            </section> */}

            {/*=======================Popular Categories Section============================*/}
            {/* <section>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', flex: 1, mt: 5 }}>
                    <Typography variant="h4">
                        Popular Categories</Typography>


                </Box>


                <Grid container sx={{ mt: 2 }} spacing={2}>

                    {CATEGORIES.map((category) => (
                        <Grid item xs={12} md={2}
                            key={category.id}
                        >
                            <category categoryTitle={category.categoryTitle} />
                        </Grid>
                    ))}
                </Grid>

            </section> */}

            {/*=======================ELECTRICAL & LIGHTING Section============================*/}
            {/* <section>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', flex: 1, mt: 5 }}>
                    <Typography variant="h4">
                        ELECTRICAL & LIGHTING
                    </Typography>

                    <Box sx={{ display: 'flex', gap: 2 }}>

                        <Typography variant="subtitle1">
                            View All </Typography>
                    </Box>
                </Box>


                <Grid container sx={{ mt: 2 }} spacing={2}>
                    <Grid item xs={12} md={4}>
                        <img src={Electrical} style={{ height: '100%' }} alt="hot-deals" />
                    </Grid>
                    <Grid item xs={12} md={8} >
                        <Grid container spacing={2}>
                            {ELECTRICAL.map((product) => (
                                <Grid item xs={12} md={4} key={product.id}>
                                    <ProductCard
                                        productImg={product.productImg}
                                        productTitle={product.productTitle}
                                        price={product.price}
                                        strikePrice={product.strikePrice}
                                        discount={product.discount}
                                    />
                                </Grid>
                            ))}
                        </Grid>
                    </Grid>
                </Grid>

            </section> */}

            {/* <Box
                sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'stretch',
                    flexDirection: { xs: 'column', md: 'row' }, // Row for medium and large, column for small
                    gap: 2, // Adds spacing between items
                    mb: 5,
                    mt: { md: 5 },
                    p: { md: 5 }
                }}
            >
                {LABEL_DETAILS.map((label) => (
                    <Box
                        key={label.id}
                        sx={{
                            flexGrow: 1,
                            flexBasis: { xs: '100%', md: '0' },
                            maxWidth: { xs: '100%', md: 'calc(33.33% - 16px)' },
                        }}
                    >
                        <Link to={label.route} state={label.state} style={{ textDecoration: "none", color: theme.palette.primary.main }}>                            <BottomLabel
                            labelIcon={label.labelIcon}
                            labelTitle={label.labelTitle}
                            labelContent={label.labelContent}
                        />
                        </Link>
                    </Box>
                ))}
            </Box> */}
        </>
    )
}

export default Landing;
