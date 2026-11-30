import {useTheme} from "@emotion/react";
import {Clear, Search} from "@mui/icons-material";
import {
    Autocomplete,
    Box,
    Button,
    Grid,
    IconButton,
    InputAdornment,
    TextField,
    Typography,
    useMediaQuery,
} from "@mui/material";
import {useEffect, useState} from "react";
import Profile from "../../../../public/Logo.png";
import SellBanner from "../../../assets/Banner.png";
import {Link} from "@/lib/router";
import SellerCardAllVendors from "../../../components/seller-card/SellerCard-allVendors";
import VendorService from "../../../service/vendor/VendorService";
import {useForm} from "react-hook-form";
import {useCurrentShopSlug} from "../../../utils/shopUtils.js";

function AllVendors() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const [allvendors, setAllVendors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedLetter, setSelectedLetter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [districts, setDistricts] = useState([]);
  const [districtLoading, setDistrictLoading] = useState(false);
  const [filters, setFilters] = useState({
    district: null,
  });
  const [anchorEl, setAnchorEl] = useState(null);
  const {
    control,
    formState: { errors },
  } = useForm();

    const shopSlug = useCurrentShopSlug();

    const alphabet = ["All", ..."ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("")];
  const ratings = ["All", 5, 4, 3, 2, 1];

  const fetchDistricts = async () => {
    try {
      setDistrictLoading(true);
      const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/district/list`);
      const data = await response.json();
      console.log("Districts Data:", data);

      if (data.status === 201 && data.data) {
        // Don't add "All" option - use the districts directly from API
        setDistricts(data.data);
      } else {
        throw new Error("Failed to fetch districts");
      }
    } catch (error) {
      console.error("Error fetching districts:", error);
      setError("Failed to load districts");
    } finally {
      setDistrictLoading(false);
    }
  };

  // Add useEffect to fetch districts on component mount
  useEffect(() => {
    fetchDistricts();
  }, []);

  const fetchAllVendors = async (isFilterApplied = false) => {
    try {
      setLoading(true);
      const response = await VendorService.getVendors({
        status: "ACTIVE",
        shop_name: searchQuery,
        first_letter: selectedLetter === "All" ? "" : selectedLetter,
        rating: filters.rating === "All" ? null : filters.rating,
        district:
          filters.district && filters.district.id
            ? filters.district.name === "Island Wide"
              ? [] // Pass empty array for Island Wide
              : [parseInt(filters.district.id)] // Pass district ID as integer for other districts
            : [],
        // city:
        //   filters.city && filters.city.name_en === "All"
        //     ? ""
        //     : filters.city.name_en, // Ensure city is passed as string
        page: isFilterApplied ? 1 : page,
        limit: 10, // Load only 10 vendors per request
      });

      if (!response || !response?.data?.data) {
        throw new Error("Invalid response format from API");
      }

      const newVendors = response.data.data;
      // console.log("Vendor Data:", newVendors.map(v => ({
      //     name: v.shop.name,
      //     rating: v.shop.average_rating,
      //     raw: v.shop,
      //     district: v.shop.district
      // })));

      // Append new vendors to the list
      // If it's a filter apply, replace the vendors list, otherwise append
      setAllVendors((prev) =>
        isFilterApplied ? newVendors : [...prev, ...newVendors]
      );
      console.log(filters.district?.name);
      setPage((prev) => (isFilterApplied ? 2 : prev + 1)); // Reset page if filters applied
      setHasMore(newVendors.length === 10);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    // Window.fetchAllVendors = () => {
    //   setFilters({ district: "" });
    //   setSearchQuery("");
    //   setSelectedLetter("All");
    //   setPage(1);
    //   setAllVendors([]);
    //   fetchAllVendors(true);
    // }; // Store function globally
    setAllVendors([]);
    setPage(1);
    fetchAllVendors(true);
  }, [searchQuery, selectedLetter, filters.district]);

  // const isValidImage = (imageUrl) => {
  //     // Check if the URL contains a valid image extension
  //     return imageUrl && /\.(jpg|jpeg|png|gif|jfif)$/i.test(imageUrl);
  // };
  useEffect(() => {
    const handleScroll = () => {
      if (
        window.innerHeight + window.scrollY >=
        document.body.offsetHeight - 100 &&
        hasMore &&
        !loading
      ) {
        fetchAllVendors();
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [hasMore, loading]);

  const handleFilterChange = (type, value) => {
    setFilters((prev) => ({
      ...prev,
      [type]: value,
      city: type === "district" ? { name_en: "All" } : prev.city,
    }));
  };

  const handleFilterButtonClick = (event) => {
    setAnchorEl(anchorEl ? null : event.currentTarget);
  };

  const isPopoverOpen = Boolean(anchorEl);
  const popoverId = isPopoverOpen ? "filter-popover" : undefined;

  const applyFilters = () => {
    const finalFilters = {
      ...filters,
      district:
        filters.district && filters.district.name
          ? filters.district
          : { name: "All" },
      city:
        filters.city && filters.city.name_en
          ? filters.city
          : { name_en: "All" },
    };

    setFilters(finalFilters); // set the normalized filters
    setAnchorEl(null);
    setAllVendors([]);
    setPage(1);
    fetchAllVendors(true);
  };

  // const filteredVendors = allvendors
  //     // .filter((vendor) =>
  //     //     vendor.shop.name.toLowerCase().includes(searchQuery.toLowerCase())
  //     // )
  //     .filter(vendor => vendor.shop.name.toLowerCase().includes(searchQuery.toLowerCase()))
  //     .filter(vendor => selectedLetter && selectedLetter !== "All" ? vendor.shop.name.toUpperCase().startsWith(selectedLetter) : true);

  // // Calculate the total number of pages
  // const totalPages = Math.ceil(allvendors.length / ITEMS_PER_PAGE);

  // Get the vendors for the current page
  // const currentVendors = allvendors.slice(
  //     (currentPage - 1) * ITEMS_PER_PAGE,
  //     currentPage * ITEMS_PER_PAGE
  // );

  // const handleChange = (event, value) => {
  //     setCurrentPage(value);
  // };

  // console.log("filtered vendors", filteredVendors)

  return (
    <>
      <Grid
        container
        display="flex"
        alignItems="center"
        justifyContent="space-between"
        gap={isMobile ? 1 : ""}
      >
        <Grid item xs={12} md={7}>
          <Box>
            <Typography variant="h4" sx={{ fontWeight: "bold" }}>
              ALL STORES
              {filters.district &&
                filters.district.name !== "All" &&
                ` / ${filters.district.name}`}
              {/* {filters.city &&
                filters.city.name_en !== "All" &&
                ` / ${filters.city.name_en}`} */}
            </Typography>
            <Typography
              sx={{
                color: theme.palette.text.secondary,
                fontSize: isMobile ? "12px" : null,
              }}
            >
              Find your desired stores and shop your favourite products
            </Typography>
          </Box>
        </Grid>
        <Grid item xs={12} md={5}>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "flex-end",
              gap: 2,
            }}
          >
            <TextField
              variant="outlined"
              placeholder="Search by shop name..."
              size="small"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)} // Update search query state
              sx={{ width: "100%", maxWidth: { md: 300 } }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search />
                  </InputAdornment>
                ),
                endAdornment: searchQuery && (
                  <InputAdornment position="end">
                    <IconButton onClick={() => setSearchQuery("")} edge="end">
                      <Clear />
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            {/* <IconButton
              sx={{
                backgroundColor: theme.palette.primary.main,
                color: theme.palette.common.white,
                "&:hover": {
                  backgroundColor: theme.palette.primary.dark,
                },
                borderRadius: "5px",
                width: "8%",
                height: "9%",
              }}
              variant="contained"
              onClick={handleFilterButtonClick}
              aria-describedby={popoverId}
            >
              <FilterList />
            </IconButton> */}

            {/* Popover for Filter Options */}
            {/* <Popover
              id={popoverId}
              open={isPopoverOpen}
              anchorEl={anchorEl}
              onClose={() => setAnchorEl(null)}
              anchorOrigin={{
                vertical: "bottom",
                horizontal: "right",
              }}
              transformOrigin={{
                vertical: "top",
                horizontal: "right",
              }}
              sx={{ mt: 1 }}
            >
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "row", // Changed to column for better alignment
                  padding: "16px", // Increased padding for a cleaner look
                  gap: 5, // Added gap for spacing between elements
                  maxWidth: "100%", // Ensures minimum width for consistent layout
                }}
              > */}
            {/* Ratings Section */}
            {/* <Box sx={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                                        <Typography variant="h6" fontWeight={600}>Ratings</Typography>
                                        <FormGroup>
                                            {ratings.map((rating) => (
                                                <FormControlLabel
                                                    key={rating}
                                                    control={
                                                        <Radio
                                                            checked={filters.rating === String(rating)}
                                                            onChange={() => handleFilterChange("rating", String(rating))}
                                                        />
                                                    }
                                                    label={rating === "All" ? "All" : `${rating} Star${rating > 1 ? "s" : ""}`}
                                                />
                                            ))}
                                        </FormGroup>
                                    </Box> */}

            {/* <Box> */}
            {/* Districts Section */}
            {/* <Box
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "8px",
                      width: 200,
                    }}
                  >
                    <Typography variant="h6" fontWeight={600}>
                      Districts
                    </Typography>

                    <Autocomplete
                      options={SRI_LANKA_DISTRICTS}
                      getOptionLabel={(option) => option.name}
                      value={filters.district || null}
                      onChange={(event, newValue) =>
                        handleFilterChange("district", newValue || null)
                      }
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          variant="outlined"
                          fullWidth
                          size="small"
                          placeholder="Search city..."
                        />
                      )}
                    />
                  </Box> */}

            {/* City Section */}
            {/* <Box
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "8px",
                      width: 200,
                      mt: 2,
                    }}
                  >
                    <Typography variant="h6" fontWeight={600}>
                      City
                    </Typography>

                    <MAutocompleteTextField
                      name="city"
                      control={control}
                      placeholder="Enter city name"
                      // options={cities}
                      options={[
                        { name_en: "All", district_id: "0" }, // Ensure "All" is the first option
                        ...CITY.filter((city) => city.name_en !== "All") // Remove duplicate "All"
                          .filter(
                            (city) =>
                              city?.district_id === filters.district?.id ||
                              city.district_id === "0"
                          )
                          .sort((a, b) => a.name_en.localeCompare(b.name_en)),
                      ]} // Filter cities by selected district
                      getOptionLabel={(option) => option.name_en}
                      onChange={(newValue) =>
                        setFilters((prev) => ({
                          ...prev,
                          city: newValue || null,
                        }))
                      }
                      value={filters.city || null}
                      disabled={!filters.district}
                    />
                  </Box> */}
            {/* </Box> */}
            {/* Apply Filters Button */}
            {/* <Box sx={{ display: "flex", justifyContent: "center", mb: 2 }}>
                <Button
                  variant="contained"
                  onClick={applyFilters}
                  sx={{
                    width: "30%", // Ensures a consistent width
                    marginTop: "5px", // Adds some spacing from the content
                  }}
                >
                  Apply
                </Button>
              </Box> */}
            {/* </Popover> */}
            {/* Inline District Filter */}
            <Autocomplete
              options={districts}
              getOptionLabel={(opt) => opt.name}
              value={filters.district}
              onChange={(_, val) =>
                setFilters({ district: val })
              }
              loading={districtLoading}
              sx={{ width: 200 }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  size="small"
                  placeholder="Select District"
                />
              )}
            />
          </Box>
        </Grid>
        {/* <Grid item xs={2} md={2} display="flex" alignItems="center" >
                        <Box
                            sx={{
                                display: 'flex',
                                flexDirection: isSmallScreen ? 'column' : 'row', // Column on small screens, row otherwise
                                justifyContent: 'space-between',
                                alignItems: isSmallScreen ? 'flex-start' : 'center', // Align flex-start for column
                                flex: 1,
                                gap: isSmallScreen ? 2 : 0, // Add spacing between items in column layout
                            }}>
                            <FormControl
                                sx={{
                                    width: "170px"
                                }}
                                size="small"
                            >
                                <InputLabel>Expected Delivery</InputLabel>
                                <Select
                                    // value={sortBy}
                                    label="Filter By"
                                    // onChange={(e) => setSortBy(e.target.value)} // Update filterBy state
                                    sx={{
                                        borderRadius: "20px", // Add border-radius
                                    }}
                                >
                                    <MenuItem value="latest">Sample</MenuItem>
                                </Select>
                            </FormControl>
                        </Box>
                    </Grid> */}
      </Grid>

      {/* A-Z Filter Row */}
      <Box
        sx={{
          display: "flex",
          justifyContent: isMobile ? "justify" : "flex-end",
          flexWrap: "wrap",
          mt: 1,
          gap: isMobile ? 0.5 : 0.5,
          width: "fit-content",
          marginLeft: isMobile ? "0" : "auto",
          overflowX: isMobile ? "auto" : "visible",
          padding: isMobile ? "0 1px" : "0",
        }}
      >
        {alphabet.map((letter) => (
          <Button
            key={letter}
            variant={selectedLetter === letter ? "contained" : "outlined"}
            onClick={() => {
              setSelectedLetter(letter);
            }}
            sx={{
              minWidth: isMobile ? 21.7 : 20,
              fontSize: isMobile ? "0.76rem" : "0.70rem",
              padding: "1px 3px",
              flex: isMobile ? "0 0 auto" : "none",
            }}
          >
            {letter}
          </Button>
        ))}
      </Box>

      {/* <VendorContainer
                gridProps={{ xs: 12, sm: 6, md: 4, lg: 4 }}
                // range={[21, 27]}
            /> */}

      {/* <Box> */}
      <Grid container sx={{ mt: 0 }} spacing={4}>
        {/* {loading && (
                        <Box sx={{ display: "flex", justifyContent: "center", width: "100%" }}>
                            <Typography>Loading...</Typography>
                        </Box>
                    )}
                    {error && (
                        <Box sx={{ display: "flex", justifyContent: "center", width: "100%" }}>
                            <Typography color="error">{error}</Typography>
                        </Box>
                    )} */}
        {/* {!loading && !error && filteredVendors.length > 0 ? ( */}
        {allvendors.map((seller, index) => {
          const isEnabled = seller.subscriptionPlan.is_store_enabled;

          const card = (
            <SellerCardAllVendors
              shopCoverImg={
                seller.shop.cover_image
                  ? `${process.env.NEXT_PUBLIC_BASE_URL}/media/${seller.shop.cover_image}?type=banner`
                  : SellBanner
              }
              sellerProfImg={
                seller.shop.image
                  ? `${process.env.NEXT_PUBLIC_BASE_URL}/media/${seller.shop.image}?type=profile`
                  : Profile
              }
              shopName={seller?.shop?.name}
              shortDescripiton={seller?.shop?.description}
              rating={seller?.average_rating}
              reviewsCount={seller?.review_count}
              productsCount={seller?.product_count}
              soldCount={seller?.soldCount}
              verified={seller?.is_verified === "Y" ? true : false}
              styles={{
                cursor: isEnabled ? "pointer" : "default", // prevents hand cursor
                pointerEvents: isEnabled ? "auto" : "none",
              }}
            />
          );

          return (
            <Grid item xs={12} md={6} key={index}>
              {isEnabled ? (
                <Link
                    to={`/vendors/${seller.id}`}
                  style={{ textDecoration: "none" }}
                >
                  {card}
                </Link>
              ) : (
                card
              )}
            </Grid>
          );
        })}

        {/* // ) : (
                    //     !loading && (
                    //         <Box sx={{ display: "flex", justifyContent: "center", mt: 5, width: '100%' }}>
                    //             <Typography variant="subtitle1" fontWeight={500} color="Red">
                    //                 No stores found.
                    //             </Typography>
                    //         </Box>
                    //     )
                    // )} */}
        {/* // (!hasMore && !loading && (
                    //     <Box sx={{ display: "flex", justifyContent: "center", mt: 5, width: '100%' }}>
                    //         <Typography variant="subtitle1" fontWeight={500} color="Red">No More Vendors</Typography>
                    //     </Box>
                    // ))} */}

        {/* ) : (
                        <Box sx={{ display: "flex", justifyContent: "center", mt: 5, width: '100%' }}>
                            <Typography variant="subtitle1" fontWeight={500} color="Red">No Top Sellers Found</Typography>
                        </Box>
                    )} */}
        {/* {currentVendors.map((seller, index) => (
                        <Grid item xs={12} md={6} key={index}>
                            <Link to={`/tech-mart/vendors/${seller.id}`} style={{ textDecoration: "none" }}>
                                <SellerCardAllVendors
                                    shopBannerImg={seller.shop.image ? `${process.env.NEXT_PUBLIC_BASE_URL}/media/${seller.shop.image}?type=profile` : SellBanner}
                                    sellerProfImg={seller.image ? `${process.env.NEXT_PUBLIC_BASE_URL}/media/${seller.image}?type=profile` : undefined}
                                    shopName={seller.shopName}
                                    shortDescripiton={seller.shortDescrition}
                                    rating={seller.rating}
                                    reviewsCount={seller.reviewsCount}
                                    productsCount={seller.productsCount}
                                    soldCount={seller.soldCount}
                                />
                            </Link>
                        </Grid>
                    ))} */}
      </Grid>
      {!loading && allvendors.length === 0 && (
        <Box sx={{ textAlign: "center", mt: 4, width: "100%" }}>
          <Typography variant="subtitle1" color="text.secondary">
            No vendors available.
          </Typography>
        </Box>
      )}
      {/*/!* Pagination *!/*/}
      {/* <Box sx={{ display: "flex", justifyContent: "center", mt: 3 }}>
                    <Pagination
                        count={totalPages}
                        page={currentPage}
                        onChange={handleChange}
                        color="primary"
                        siblingCount={1} // Adjust to show fewer/more pages around the current
                        boundaryCount={1} // Adjust to show fewer/more pages at start/end
                    />
                </Box> */}
      {/* </Box> */}
    </>
  );
}

export default AllVendors;
