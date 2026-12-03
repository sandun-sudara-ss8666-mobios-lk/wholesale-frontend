import {useEffect, useState} from "react";
import {Box, Grid, Skeleton, Typography} from "@mui/material";
import {useNavigate} from "@/lib/router";
import PropTypes from "prop-types";

import CategoryService from "../../service/category/CategoryService.js";
import {useCurrentShopSlug, useCurrentVendorId} from "../../utils/shopUtils.js";
import {useThemeConfig} from "../../context/themeHooks.js";
import {resolveMediaUrl} from "../../utils/mediaUtils.js";

const CategorySection = ({title, limit = 12}) => {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const shopSlug = useCurrentShopSlug();
    const vendorId = useCurrentVendorId();
    const navigate = useNavigate();
    const {themeConfig} = useThemeConfig();

    useEffect(() => {
        let isActive = true;

        const fetchCategories = async () => {
            try {
                setLoading(true);
                const response = await CategoryService.getCategories(vendorId ? {vendor_id: vendorId} : {});
                const data = Array.isArray(response?.data) ? response.data : [];
                if (isActive) {
                    setCategories(data.filter((category) => category?.is_products_available === "Y").slice(0, limit));
                }
            } catch (error) {
                console.error("Failed to fetch category section:", error);
                if (isActive) setCategories([]);
            } finally {
                if (isActive) setLoading(false);
            }
        };

        fetchCategories();

        return () => {
            isActive = false;
        };
    }, [limit, vendorId]);

    if (!loading && categories.length === 0) return null;

    return (
        <section style={{marginBottom: 25}}>
            {title && (
                <Box sx={{display: "flex", justifyContent: "center", alignItems: "center", mb: 2.5}}>
                    <Typography sx={{fontSize: {xs: "16px", md: "24px"}, fontWeight: 700}}>
                        {title}
                    </Typography>
                </Box>
            )}

            <Grid container spacing={2}>
                {loading
                    ? Array.from({length: Math.min(limit, 6)}).map((_, index) => (
                        <Grid item xs={6} sm={4} md={3} lg={2} key={index}>
                            <Skeleton
                                variant="rectangular"
                                sx={{height: 118, borderRadius: "8px", backgroundColor: themeConfig.colors.background.neutral}}
                            />
                        </Grid>
                    ))
                    : categories.map((category) => (
                        <Grid item xs={6} sm={4} md={3} lg={2} key={category.id}>
                            <Box
                                onClick={() => navigate(`/categories/${category.slug || "category"}/${category.id}`)}
                                sx={{
                                    height: 118,
                                    p: 1.5,
                                    borderRadius: "8px",
                                    border: `1px solid ${themeConfig.colors.border}`,
                                    backgroundColor: themeConfig.colors.background.paper,
                                    display: "flex",
                                    flexDirection: "column",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    gap: 1,
                                    cursor: "pointer",
                                    textAlign: "center",
                                    transition: "border-color 0.2s ease, transform 0.2s ease",
                                    "&:hover": {
                                        borderColor: themeConfig.colors.primary.main,
                                        transform: "translateY(-2px)",
                                    },
                                }}
                            >
                                {category.icon && (
                                    <Box
                                        component="img"
                                        src={resolveMediaUrl(category.icon, "category")}
                                        alt={category.name}
                                        onError={(e) => {
                                            e.currentTarget.onerror = null;
                                            e.currentTarget.style.display = "none";
                                        }}
                                        sx={{width: 38, height: 38, objectFit: "contain"}}
                                    />
                                )}
                                <Typography
                                    sx={{
                                        color: themeConfig.colors.text.primary,
                                        fontSize: "13px",
                                        fontWeight: 600,
                                        lineHeight: 1.25,
                                        overflow: "hidden",
                                        display: "-webkit-box",
                                        WebkitLineClamp: 2,
                                        WebkitBoxOrient: "vertical",
                                    }}
                                >
                                    {category.name}
                                </Typography>
                            </Box>
                        </Grid>
                    ))}
            </Grid>
        </section>
    );
};

CategorySection.propTypes = {
    title: PropTypes.string,
    limit: PropTypes.number,
};

export default CategorySection;
