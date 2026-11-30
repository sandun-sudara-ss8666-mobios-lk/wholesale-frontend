import { Box, MenuItem, Typography, Skeleton, Collapse } from '@mui/material';
import { useTheme } from '@emotion/react';
import { useThemeConfig } from "../../context/themeHooks.js";
import { VENDOR_HOME } from "../../utils/constants.js";
import { useNavigate, useParams } from "@/lib/router";
import axios from 'axios';
import { useEffect, useState } from 'react';
import ProductsService from '../../service/auth/ProductsService.js';
import ProductImage from "../../assets/img/productImg/product1.jpeg";
import CategoryService from '../../service/category/CategoryService.js';

// eslint-disable-next-line react/prop-types
function VendorCategories({ onSelectCategory, onSelectSubCategory }) {
    const theme = useTheme();
    const { themeConfig } = useThemeConfig();
    const navigate = useNavigate();
    const { vendorId } = useParams();
    const [categories, setCategories] = useState([]);
    const [subCategories, setSubCategories] = useState([]);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(true); // Track loading state

    const [selectedCategoryId, setSelectedCategoryId] = useState(null);
    const [selectedSubCategoryId, setSelectedSubCategoryId] = useState(null);


    // const handleNavigate = (path) => {
    //     navigate(`/qutation${path}`);
    // };

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const requestBody = vendorId
                    ? { vendor_id: vendorId } // Pass vendor_id if available
                    : {}; // Empty object if vendor_id is not provided

                const response = await axios.post(
                    `${process.env.NEXT_PUBLIC_BASE_URL}/categories/list`,
                    requestBody
                );

                setCategories(response.data.data || []);
                console.log("category list", response.data.data)
            } catch (err) {
                setError("Failed to fetch categories. Please try again later.");
            } finally {
                setLoading(false); // Set loading to false once the data is fetched
            }
        };

        fetchCategories();
    }, [vendorId]);


    useEffect(() => {
        if (!selectedCategoryId) {
            setSubCategories([]);
            return;
        }

        setSubCategories([]);

        CategoryService.getSubCategories({ category_id: selectedCategoryId, vendor_id: vendorId })
            .then(res => {
                if (!res.data) throw new Error('Bad response');
                setSubCategories(res.data);
            })
            .catch(err => setError(err.message));
    }, [selectedCategoryId, vendorId]);

    // const handleProductClick = (slug, id) => {
    //     navigate(`/categories/${slug || "default-slug"}/${id || "default-id"}`);
    // };
    const handleCategoryClick = (categoryId, categoryName) => {
        console.log(`Category clicked: ${categoryId}`); // Debugging
        setSelectedSubCategoryId(null);
        onSelectSubCategory(null);
        setSubCategories([]);
        setSelectedCategoryId(prev => (prev === categoryId ? null : categoryId));
        onSelectCategory(categoryId, categoryName);
    };

    const handleSubCategoryClick = (subId, subName) => {
        setSelectedSubCategoryId(subId);
        onSelectSubCategory(subId, subName);
    };

    return (
        <Box
            sx={{
                display: { xs: "none", md: "flex" },
                p: 1,
                backgroundColor: theme.palette.grey[200],
                borderRadius: 1,
                flexDirection: "column",
                height: '100%',
                minHeight: '300px',  // Min height
                // maxHeight: '600px',  // Max height
                overflowY: 'auto', // Ensure content scrolls if it exceeds max height
            }}
        >
            {/* <Typography variant="h5" ml={1}>{heading}</Typography> */}

            {loading ? (
                // Skeleton loading state
                <Box>
                    <Skeleton variant="rectangular" width="100%" height={40} sx={{ mb: 1 }} />
                    <Skeleton variant="text" width="100%" height={20} sx={{ mb: 1 }} />
                    <Skeleton variant="rectangular" width="100%" height={40} sx={{ mb: 1 }} />
                    <Skeleton variant="text" width="100%" height={20} sx={{ mb: 1 }} />
                </Box>
            ) : (
                categories.map((category) => {
                    console.log("category Icon:", category.icon); // Debug log for category.icon
                    if (category?.is_products_available === "Y") {
                        return (
                            <div key={category.id}>
                                <MenuItem
                                    sx={{ display: "flex", flexDirection: "row", gap: 1, py: 1, mt: 0.5, overflow: 'hidden' }}
                                    onClick={() => handleCategoryClick(category.id, category.name)}
                                >
                                    {category.icon ? (
                                        <img
                                            src={`${process.env.NEXT_PUBLIC_BASE_URL}/media/${category.icon}?type=category`}
                                            style={{ marginRight: 8, width: 20, height: 20 }}
                                        />
                                    ) : (
                                        <Skeleton variant="circle" width={20} height={20} sx={{ marginRight: 1 }} />
                                    )}

                                    <Typography
                                        sx={{
                                            textOverflow: "ellipsis",
                                            overflow: "hidden",
                                            whiteSpace: "nowrap",
                                            fontWeight: 600,
                                            flex: 1, // Ensure text takes up available space
                                        }}
                                        title={category.name} // Show full name on hover
                                    >
                                        {category.name || <Skeleton variant="text" width="80%" />}
                                    </Typography>
                                </MenuItem>

                                <Collapse in={selectedCategoryId === category.id} timeout="auto" unmountOnExit>
                                    <Box
                                        sx={{
                                            pl: 4,
                                            py: 1,
                                            borderLeft: `3px solid ${theme.palette.primary.main}`,
                                        }}
                                    >
                                        {subCategories.map(sub => (
                                            <MenuItem
                                                key={sub.id}
                                                selected={sub.id === selectedSubCategoryId}
                                                onClick={() => handleSubCategoryClick(sub.id, sub.name)}
                                                sx={{ '&.Mui-selected, &.Mui-selected:hover': { backgroundColor: themeConfig.colors.primary.lighter } }}
                                            >
                                                <Typography variant="body2">
                                                    {sub.name}
                                                </Typography>
                                            </MenuItem>
                                        ))}

                                    </Box>
                                </Collapse>
                            </div>
                        )
                    }
                }

                )
            )
            }

        </Box>
    );
}

export default VendorCategories;
