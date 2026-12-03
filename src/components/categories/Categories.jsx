import {
    Box,
    Chip,
    ClickAwayListener,
    Divider,
    List,
    ListItem,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Paper,
    Popper,
    Skeleton,
    Stack,
    Typography,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import ChevronRight from "@mui/icons-material/ChevronRight";
import Devices from "@mui/icons-material/Devices";
import Checkroom from "@mui/icons-material/Checkroom";
import Kitchen from "@mui/icons-material/Kitchen";
import Spa from "@mui/icons-material/Spa";
import FitnessCenter from "@mui/icons-material/FitnessCenter";
import Toys from "@mui/icons-material/Toys";
import DirectionsCar from "@mui/icons-material/DirectionsCar";
import LocalGroceryStore from "@mui/icons-material/LocalGroceryStore";
import CategoryIcon from "@mui/icons-material/Category";
import PropTypes from "prop-types";
import { useNavigate } from "@/lib/router";
import { useEffect, useMemo, useRef, useState } from "react";
import { useSelector } from "react-redux";
import CategoryService from "../../service/category/CategoryService.js";
import {
    extractShopSlugFromSubdomain,
    getVendorIdByShopSlug,
    useCurrentShopSlug,
    useCurrentVendorId,
} from "../../utils/shopUtils.js";
import { useThemeConfig } from "../../context/themeHooks.js";
import { resolveMediaUrl } from "../../utils/mediaUtils.js";
import {
    buildCategoryPath,
    getCategoryChildren,
    getCategoryNodeId,
    getCategoryNodeName,
    getCategoryNodeSlug,
    normalizeCategoryTree,
} from "../../utils/categoryTree.js";

const getCategoryIcon = (name, index) => {
    const lower = String(name || "").toLowerCase();
    if (lower.includes("electronic") || lower.includes("device") || lower.includes("tech") || lower.includes("phone")) {
        return <Devices sx={{ fontSize: 18 }} />;
    }
    if (lower.includes("fashion") || lower.includes("cloth") || lower.includes("apparel") || lower.includes("wear")) {
        return <Checkroom sx={{ fontSize: 18 }} />;
    }
    if (lower.includes("home") || lower.includes("furniture") || lower.includes("kitchen")) {
        return <Kitchen sx={{ fontSize: 18 }} />;
    }
    if (lower.includes("beauty") || lower.includes("health") || lower.includes("care") || lower.includes("cosmetic")) {
        return <Spa sx={{ fontSize: 18 }} />;
    }
    if (lower.includes("sport") || lower.includes("fitness") || lower.includes("outdoor")) {
        return <FitnessCenter sx={{ fontSize: 18 }} />;
    }
    if (lower.includes("toy") || lower.includes("baby") || lower.includes("kid")) {
        return <Toys sx={{ fontSize: 18 }} />;
    }
    if (lower.includes("auto") || lower.includes("car") || lower.includes("tool")) {
        return <DirectionsCar sx={{ fontSize: 18 }} />;
    }
    if (lower.includes("grocer") || lower.includes("food") || lower.includes("market") || lower.includes("daily")) {
        return <LocalGroceryStore sx={{ fontSize: 18 }} />;
    }
    const defaultIcons = [
        <Checkroom sx={{ fontSize: 18 }} key="1" />,
        <Kitchen sx={{ fontSize: 18 }} key="2" />,
        <Spa sx={{ fontSize: 18 }} key="3" />,
        <FitnessCenter sx={{ fontSize: 18 }} key="4" />,
        <Toys sx={{ fontSize: 18 }} key="5" />,
        <DirectionsCar sx={{ fontSize: 18 }} key="6" />,
        <LocalGroceryStore sx={{ fontSize: 18 }} key="7" />,
    ];
    return defaultIcons[index % defaultIcons.length] || <CategoryIcon sx={{ fontSize: 18 }} />;
};

function Categories({
    headerTitle = "All Categories",
    showHeader = true,
    isRight = false,
    onCategorySelect,
    vendorId: propVendorId,
    sx = {},
}) {
    const { themeConfig } = useThemeConfig();
    const shopSlug = useCurrentShopSlug();
    const vendorIdFromRedux = useCurrentVendorId();
    const vendorDataId = useSelector(
        (state) =>
            state.vendor?.vendorData?.id ||
            state.vendor?.vendorData?.vendor_id ||
            state.shop?.shopData?.id ||
            state.shop?.shopData?.vendor_id
    );
    const resolvedVendorId = propVendorId || vendorIdFromRedux || vendorDataId;
    const navigate = useNavigate();

    const [categories, setCategories] = useState([]);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(true);
    const [hoveredCategory, setHoveredCategory] = useState(null);
    const [anchorEl, setAnchorEl] = useState(null);
    const [hoveredSubCategory, setHoveredSubCategory] = useState(null);
    const [hoveredSubSubCategory, setHoveredSubSubCategory] = useState(null);

    const closeTimeoutRef = useRef(null);

    // Color tokens from Theme Config
    const palette = themeConfig?.palette || themeConfig?.selectedPalette;
    const primaryColor = palette?.primary || themeConfig?.colors?.primary?.main || "#1E40AF";
    const fontSettings = themeConfig?.fonts;
    const header2 = fontSettings?.header2;
    const header3 = fontSettings?.header3;

    useEffect(() => {
        let isActive = true;

        const fetchCategories = async () => {
            let activeVendorId = resolvedVendorId;

            if (!activeVendorId) {
                const currentSlug =
                    shopSlug ||
                    (typeof window !== "undefined"
                        ? extractShopSlugFromSubdomain(window.location.hostname)
                        : null);

                if (currentSlug) {
                    try {
                        const response = await getVendorIdByShopSlug(currentSlug);
                        activeVendorId =
                            response?.vendor_id ||
                            response?.id ||
                            response?.data?.vendor_id ||
                            response?.data?.id;
                    } catch (err) {
                        console.error("Failed to resolve vendor by slug for Categories:", err);
                    }
                }
            }

            if (!activeVendorId) {
                const currentSlug =
                    shopSlug ||
                    (typeof window !== "undefined"
                        ? extractShopSlugFromSubdomain(window.location.hostname)
                        : null);
                if (!currentSlug && isActive) {
                    setCategories([]);
                    setLoading(false);
                }
                return;
            }

            try {
                setLoading(true);
                setError(null);

                const response = await CategoryService.getCategoryTree({
                    vendor_id: activeVendorId,
                    is_foreign: "N",
                    product_type: "PHYSICAL",
                    with_priority: "Y",
                });

                if (isActive) {
                    const normalized = normalizeCategoryTree(response);
                    setCategories(Array.isArray(normalized) && normalized.length > 0 ? normalized : []);
                }
            } catch (err) {
                console.error("Error fetching category tree:", err);
                if (isActive) {
                    setCategories([]);
                    setError("Failed to fetch categories.");
                }
            } finally {
                if (isActive) {
                    setLoading(false);
                }
            }
        };

        fetchCategories();

        return () => {
            isActive = false;
            if (closeTimeoutRef.current) {
                clearTimeout(closeTimeoutRef.current);
            }
        };
    }, [resolvedVendorId, shopSlug]);

    const visibleCategories = useMemo(() => {
        if (categories && categories.length > 0) {
            return categories;
        }
        return [];
    }, [categories]);

    const subCategories = useMemo(() => getCategoryChildren(hoveredCategory), [hoveredCategory]);
    const subSubCategories = useMemo(() => getCategoryChildren(hoveredSubCategory), [hoveredSubCategory]);
    const subSubSubCategories = useMemo(() => getCategoryChildren(hoveredSubSubCategory), [hoveredSubSubCategory]);

    const clearCloseTimeout = () => {
        if (closeTimeoutRef.current) {
            clearTimeout(closeTimeoutRef.current);
            closeTimeoutRef.current = null;
        }
    };

    const resetHoverState = () => {
        clearCloseTimeout();
        setHoveredCategory(null);
        setAnchorEl(null);
        setHoveredSubCategory(null);
        setHoveredSubSubCategory(null);
    };

    const handleCategoryHover = (category, event) => {
        clearCloseTimeout();
        setHoveredCategory(category);
        setAnchorEl(event.currentTarget);
        setHoveredSubCategory(null);
        setHoveredSubSubCategory(null);
    };

    const handleSubCategoryHover = (subCategory) => {
        clearCloseTimeout();
        setHoveredSubCategory(subCategory);
        setHoveredSubSubCategory(null);
    };

    const handleSubSubCategoryHover = (subSubCategory) => {
        clearCloseTimeout();
        setHoveredSubSubCategory(subSubCategory);
    };

    const handleMouseLeaveContainer = () => {
        clearCloseTimeout();
        closeTimeoutRef.current = setTimeout(() => {
            resetHoverState();
        }, 200);
    };

    const handlePopperMouseEnter = () => {
        clearCloseTimeout();
    };

    const handlePopperMouseLeave = () => {
        resetHoverState();
    };

    const handleCategoryPathClick = (categoryPath) => {
        if (!categoryPath || categoryPath.length === 0) return;
        const targetCat = categoryPath[categoryPath.length - 1];
        const isCustom = targetCat?.isCustom || String(getCategoryNodeId(targetCat)).startsWith("fallback-");

        if (isCustom) {
            const catName = getCategoryNodeName(targetCat);
            navigate(`/search-products/all/${encodeURIComponent(getCategoryNodeSlug(targetCat) || catName.toLowerCase().replace(/\s+/g, "-"))}`);
        } else {
            navigate(buildCategoryPath(shopSlug, categoryPath));
        }
        resetHoverState();
        onCategorySelect?.();
    };

    const isSameCategory = (left, right) =>
        left === right || (left && right && String(getCategoryNodeId(left)) === String(getCategoryNodeId(right)));

    const renderCategoryName = (category, fallback = "Unnamed category") =>
        getCategoryNodeName(category) || fallback;

    return (
        <ClickAwayListener onClickAway={resetHoverState}>
            <Box
                onMouseLeave={handleMouseLeaveContainer}
                sx={{
                    width: "100%",
                    display: "flex",
                    flexDirection: "column",
                    position: "relative",
                    ...sx,
                }}
            >
                <Paper
                    elevation={0}
                    sx={{
                        borderRadius: "16px",
                        border: "1px solid #E2E8F0",
                        bgcolor: "#FFFFFF",
                        overflow: "hidden",
                        boxShadow: "0 4px 20px -2px rgba(15, 23, 42, 0.08)",
                        display: "flex",
                        flexDirection: "column",
                        transition: "all 0.3s ease",
                    }}
                >
                    {/* Category Header */}
                    {showHeader && (
                        <Box
                            sx={{
                                bgcolor: primaryColor,
                                color: "#FFFFFF",
                                px: 2.5,
                                py: 1.8,
                                display: "flex",
                                alignItems: "center",
                                gap: 1.2,
                            }}
                        >
                            <MenuIcon sx={{ fontSize: 22, color: "#FFFFFF" }} />
                            <Typography
                                variant="subtitle1"
                                sx={{
                                    fontWeight: 800,
                                    letterSpacing: "0.01em",
                                    fontSize: "1rem",
                                    fontFamily: header2?.font || "inherit",
                                    color: "#FFFFFF",
                                    whiteSpace: "nowrap",
                                    overflow: "hidden",
                                    textOverflow: "ellipsis",
                                }}
                            >
                                {headerTitle}
                            </Typography>
                        </Box>
                    )}

                    {/* Category List */}
                    {loading ? (
                        <Stack spacing={1} sx={{ p: 2 }}>
                            {Array.from({ length: 8 }).map((_, index) => (
                                <Box key={index} sx={{ display: "flex", alignItems: "center", gap: 1.5, px: 1 }}>
                                    <Skeleton variant="circular" width={28} height={28} />
                                    <Skeleton variant="text" width="70%" height={24} />
                                </Box>
                            ))}
                        </Stack>
                    ) : error && visibleCategories.length === 0 ? (
                        <Box sx={{ p: 2.5 }}>
                            <Typography sx={{ color: "#EF4444", fontSize: "0.85rem" }}>
                                {error}
                            </Typography>
                        </Box>
                    ) : visibleCategories.length === 0 ? (
                        <Box sx={{ p: 2.5, textAlign: "center" }}>
                            <Typography sx={{ color: "#94A3B8", fontSize: "0.85rem" }}>
                                No categories available
                            </Typography>
                        </Box>
                    ) : (
                        <List
                            sx={{
                                py: 1,
                                maxHeight: { xs: 360, sm: "calc(100vh - 280px)" },
                                overflowY: "auto",
                                "&::-webkit-scrollbar": { width: 5 },
                                "&::-webkit-scrollbar-thumb": {
                                    bgcolor: "rgba(0,0,0,0.12)",
                                    borderRadius: 3,
                                },
                            }}
                        >
                            {visibleCategories.map((category, idx) => {
                                const isActive = isSameCategory(hoveredCategory, category);
                                const categoryName = renderCategoryName(category);
                                const hasChildren = getCategoryChildren(category).length > 0;
                                const badge = category.badge || (idx === 0 ? "SALE" : idx === 2 ? "NEW" : idx === 6 ? "TOP" : "");
                                const badgeColor = category.badgeColor || (idx === 0 ? "#FF7A00" : idx === 2 ? "#10B981" : idx === 6 ? "#3B82F6" : primaryColor);

                                return (
                                    <ListItem key={`${getCategoryNodeId(category)}-${idx}`} disablePadding>
                                        <ListItemButton
                                            onClick={() => handleCategoryPathClick([category])}
                                            onMouseEnter={(e) => handleCategoryHover(category, e)}
                                            sx={{
                                                py: 1.35,
                                                px: 2.2,
                                                transition: "all 0.2s ease",
                                                bgcolor: isActive ? `${primaryColor}0C` : "transparent",
                                                color: isActive ? primaryColor : "inherit",
                                                "&:hover": {
                                                    bgcolor: `${primaryColor}0C`,
                                                    color: primaryColor,
                                                    "& .MuiListItemIcon-root": { color: primaryColor },
                                                    "& .MuiSvgIcon-root": { color: primaryColor },
                                                    transform: isRight ? "translateX(-3px)" : "translateX(3px)",
                                                },
                                            }}
                                        >
                                            <ListItemIcon
                                                sx={{
                                                    minWidth: 34,
                                                    color: isActive ? primaryColor : "#64748B",
                                                    transition: "color 0.2s ease",
                                                }}
                                            >
                                                {category.icon ? (
                                                    typeof category.icon === "string" ? (
                                                        <Box
                                                            component="img"
                                                            src={resolveMediaUrl(category.icon, "category")}
                                                            alt={categoryName}
                                                            onError={(e) => {
                                                                e.currentTarget.onerror = null;
                                                                e.currentTarget.style.display = "none";
                                                            }}
                                                            sx={{ width: 20, height: 20, objectFit: "contain" }}
                                                        />
                                                    ) : (
                                                        category.icon
                                                    )
                                                ) : (
                                                    getCategoryIcon(categoryName, idx)
                                                )}
                                            </ListItemIcon>
                                            <ListItemText
                                                primary={categoryName}
                                                primaryTypographyProps={{
                                                    fontSize: "0.86rem",
                                                    fontWeight: 600,
                                                    color: "inherit",
                                                    fontFamily: header3?.font || "inherit",
                                                }}
                                            />
                                            <ChevronRight
                                                sx={{
                                                    fontSize: 18,
                                                    color: isActive ? primaryColor : hasChildren ? "#94A3B8" : "#CBD5E1",
                                                    transition: "color 0.2s ease",
                                                }}
                                            />
                                        </ListItemButton>
                                    </ListItem>
                                );
                            })}
                        </List>
                    )}
                </Paper>

                {/* Popper for Subcategories & Sub-subcategories */}
                <Popper
                    open={Boolean(anchorEl && hoveredCategory && subCategories.length > 0)}
                    anchorEl={anchorEl}
                    placement={isRight ? "left-start" : "right-start"}
                    style={{ zIndex: 1300 }}
                    modifiers={[
                        {
                            name: "offset",
                            options: {
                                offset: [8, 0],
                            },
                        },
                        {
                            name: "flip",
                            options: {
                                fallbackPlacements: isRight ? ["right-start", "bottom-start"] : ["left-start", "bottom-start"],
                            },
                        },
                        {
                            name: "preventOverflow",
                            options: {
                                boundary: "viewport",
                                padding: 16,
                            },
                        },
                    ]}
                >
                    <Paper
                        elevation={0}
                        onMouseEnter={handlePopperMouseEnter}
                        onMouseLeave={handlePopperMouseLeave}
                        sx={{
                            display: "flex",
                            alignItems: "stretch",
                            maxWidth: "calc(100vw - 32px)",
                            maxHeight: "min(560px, calc(100vh - 120px))",
                            overflow: "hidden",
                            bgcolor: "#FFFFFF",
                            border: "1px solid #E2E8F0",
                            borderRadius: "16px",
                            boxShadow: "0 10px 30px -4px rgba(15, 23, 42, 0.16)",
                        }}
                    >
                        {/* Column 1: Subcategories */}
                        <Box
                            sx={{
                                width: 280,
                                minWidth: 280,
                                display: "flex",
                                flexDirection: "column",
                            }}
                        >
                            <Box
                                sx={{
                                    px: 2,
                                    py: 1.5,
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "space-between",
                                    gap: 1,
                                    bgcolor: `${primaryColor}08`,
                                    borderBottom: "1px solid #E2E8F0",
                                }}
                            >
                                <Box sx={{ minWidth: 0 }}>
                                    <Typography
                                        title={renderCategoryName(hoveredCategory)}
                                        sx={{
                                            color: "#0F172A",
                                            fontSize: "0.88rem",
                                            fontWeight: 800,
                                            lineHeight: 1.25,
                                            overflow: "hidden",
                                            textOverflow: "ellipsis",
                                            whiteSpace: "nowrap",
                                        }}
                                    >
                                        {renderCategoryName(hoveredCategory)}
                                    </Typography>
                                    <Typography sx={{ color: "#64748B", fontSize: "0.74rem", mt: 0.25 }}>
                                        {subCategories.length ? `${subCategories.length} subcategories` : "Subcategories"}
                                    </Typography>
                                </Box>
                                <Typography
                                    component="button"
                                    onClick={() => hoveredCategory && handleCategoryPathClick([hoveredCategory])}
                                    sx={{
                                        border: 0,
                                        borderRadius: "999px",
                                        px: 1.2,
                                        py: 0.45,
                                        color: primaryColor,
                                        bgcolor: `${primaryColor}14`,
                                        fontSize: "0.74rem",
                                        fontWeight: 800,
                                        whiteSpace: "nowrap",
                                        cursor: "pointer",
                                        transition: "all 0.2s ease",
                                        "&:hover": {
                                            bgcolor: `${primaryColor}24`,
                                        },
                                    }}
                                >
                                    View
                                </Typography>
                            </Box>

                            <List
                                disablePadding
                                sx={{
                                    py: 1,
                                    overflowY: "auto",
                                    "&::-webkit-scrollbar": { width: 5 },
                                    "&::-webkit-scrollbar-thumb": {
                                        bgcolor: "rgba(0,0,0,0.12)",
                                        borderRadius: 3,
                                    },
                                }}
                            >
                                {subCategories.map((subCategory, subIdx) => {
                                    const subCategoryName = renderCategoryName(subCategory);
                                    const hasChildCategories = getCategoryChildren(subCategory).length > 0;
                                    const isActive = isSameCategory(hoveredSubCategory, subCategory);

                                    return (
                                        <ListItemButton
                                            key={`${getCategoryNodeId(subCategory)}-${subIdx}`}
                                            onMouseEnter={() => handleSubCategoryHover(subCategory)}
                                            onClick={() => handleCategoryPathClick([hoveredCategory, subCategory])}
                                            sx={{
                                                mx: 1,
                                                my: 0.25,
                                                px: 1.4,
                                                py: 0.9,
                                                minHeight: 38,
                                                borderRadius: "10px",
                                                gap: 1,
                                                transition: "all 0.18s ease",
                                                bgcolor: isActive ? `${primaryColor}12` : "transparent",
                                                color: isActive ? primaryColor : "#334155",
                                                "&:hover": {
                                                    bgcolor: `${primaryColor}12`,
                                                    color: primaryColor,
                                                },
                                            }}
                                        >
                                            <ListItemText
                                                primary={subCategoryName}
                                                sx={{
                                                    m: 0,
                                                    minWidth: 0,
                                                    "& .MuiListItemText-primary": {
                                                        color: "inherit",
                                                        fontSize: "0.83rem",
                                                        fontWeight: 600,
                                                        lineHeight: 1.3,
                                                        overflow: "hidden",
                                                        textOverflow: "ellipsis",
                                                        whiteSpace: "nowrap",
                                                    },
                                                }}
                                            />
                                            {hasChildCategories && (
                                                <ChevronRight
                                                    sx={{
                                                        color: isActive ? primaryColor : "#94A3B8",
                                                        fontSize: 18,
                                                        flexShrink: 0,
                                                    }}
                                                />
                                            )}
                                        </ListItemButton>
                                    );
                                })}
                            </List>
                        </Box>

                        {/* Column 2: Sub-subcategories */}
                        {hoveredSubCategory && subSubCategories.length > 0 && (
                            <>
                                <Divider orientation="vertical" flexItem sx={{ borderColor: "#E2E8F0" }} />
                                <Box
                                    sx={{
                                        width: 280,
                                        minWidth: 280,
                                        display: "flex",
                                        flexDirection: "column",
                                        bgcolor: "#FFFFFF",
                                    }}
                                >
                                    <Box
                                        sx={{
                                            px: 2,
                                            py: 1.5,
                                            bgcolor: `${primaryColor}05`,
                                            borderBottom: "1px solid #E2E8F0",
                                        }}
                                    >
                                        <Typography
                                            title={renderCategoryName(hoveredSubCategory)}
                                            sx={{
                                                color: "#0F172A",
                                                fontSize: "0.88rem",
                                                fontWeight: 800,
                                                lineHeight: 1.25,
                                                overflow: "hidden",
                                                textOverflow: "ellipsis",
                                                whiteSpace: "nowrap",
                                            }}
                                        >
                                            {renderCategoryName(hoveredSubCategory)}
                                        </Typography>
                                        <Typography sx={{ color: "#64748B", fontSize: "0.74rem", mt: 0.25 }}>
                                            {subSubCategories.length} sections
                                        </Typography>
                                    </Box>

                                    <List
                                        disablePadding
                                        sx={{
                                            py: 1,
                                            overflowY: "auto",
                                            "&::-webkit-scrollbar": { width: 5 },
                                            "&::-webkit-scrollbar-thumb": {
                                                bgcolor: "rgba(0,0,0,0.12)",
                                                borderRadius: 3,
                                            },
                                        }}
                                    >
                                        {subSubCategories.map((subSubCategory, subSubIdx) => {
                                            const subSubCategoryName = renderCategoryName(subSubCategory);
                                            const hasChildCategories = getCategoryChildren(subSubCategory).length > 0;
                                            const isActive = isSameCategory(hoveredSubSubCategory, subSubCategory);

                                            return (
                                                <ListItemButton
                                                    key={`${getCategoryNodeId(subSubCategory)}-${subSubIdx}`}
                                                    onMouseEnter={() => handleSubSubCategoryHover(subSubCategory)}
                                                    onClick={() => handleCategoryPathClick([hoveredCategory, hoveredSubCategory, subSubCategory])}
                                                    sx={{
                                                        mx: 1,
                                                        my: 0.25,
                                                        px: 1.4,
                                                        py: 0.9,
                                                        minHeight: 38,
                                                        borderRadius: "10px",
                                                        gap: 1,
                                                        transition: "all 0.18s ease",
                                                        bgcolor: isActive ? `${primaryColor}12` : "transparent",
                                                        color: isActive ? primaryColor : "#334155",
                                                        "&:hover": {
                                                            bgcolor: `${primaryColor}12`,
                                                            color: primaryColor,
                                                        },
                                                    }}
                                                >
                                                    <ListItemText
                                                        primary={subSubCategoryName}
                                                        sx={{
                                                            m: 0,
                                                            "& .MuiListItemText-primary": {
                                                                color: "inherit",
                                                                fontSize: "0.83rem",
                                                                fontWeight: 600,
                                                                lineHeight: 1.3,
                                                                overflow: "hidden",
                                                                textOverflow: "ellipsis",
                                                                whiteSpace: "nowrap",
                                                            },
                                                        }}
                                                    />
                                                    {hasChildCategories && (
                                                        <ChevronRight
                                                            sx={{
                                                                color: isActive ? primaryColor : "#94A3B8",
                                                                fontSize: 18,
                                                                flexShrink: 0,
                                                            }}
                                                        />
                                                    )}
                                                </ListItemButton>
                                            );
                                        })}
                                    </List>
                                </Box>
                            </>
                        )}

                        {/* Column 3: Sub-sub-subcategories */}
                        {hoveredSubSubCategory && subSubSubCategories.length > 0 && (
                            <>
                                <Divider orientation="vertical" flexItem sx={{ borderColor: "#E2E8F0" }} />
                                <Box
                                    sx={{
                                        width: 280,
                                        minWidth: 280,
                                        display: "flex",
                                        flexDirection: "column",
                                        bgcolor: "#FFFFFF",
                                    }}
                                >
                                    <Box
                                        sx={{
                                            px: 2,
                                            py: 1.5,
                                            bgcolor: `${primaryColor}03`,
                                            borderBottom: "1px solid #E2E8F0",
                                        }}
                                    >
                                        <Typography
                                            title={renderCategoryName(hoveredSubSubCategory)}
                                            sx={{
                                                color: "#0F172A",
                                                fontSize: "0.88rem",
                                                fontWeight: 800,
                                                lineHeight: 1.25,
                                                overflow: "hidden",
                                                textOverflow: "ellipsis",
                                                whiteSpace: "nowrap",
                                            }}
                                        >
                                            {renderCategoryName(hoveredSubSubCategory)}
                                        </Typography>
                                        <Typography sx={{ color: "#64748B", fontSize: "0.74rem", mt: 0.25 }}>
                                            {subSubSubCategories.length} items
                                        </Typography>
                                    </Box>

                                    <List
                                        disablePadding
                                        sx={{
                                            py: 1,
                                            overflowY: "auto",
                                            "&::-webkit-scrollbar": { width: 5 },
                                            "&::-webkit-scrollbar-thumb": {
                                                bgcolor: "rgba(0,0,0,0.12)",
                                                borderRadius: 3,
                                            },
                                        }}
                                    >
                                        {subSubSubCategories.map((subSubSubCategory, subSubSubIdx) => {
                                            const subSubSubCategoryName = renderCategoryName(subSubSubCategory);

                                            return (
                                                <ListItemButton
                                                    key={`${getCategoryNodeId(subSubSubCategory)}-${subSubSubIdx}`}
                                                    onClick={() => handleCategoryPathClick([
                                                        hoveredCategory,
                                                        hoveredSubCategory,
                                                        hoveredSubSubCategory,
                                                        subSubSubCategory,
                                                    ])}
                                                    sx={{
                                                        mx: 1,
                                                        my: 0.25,
                                                        px: 1.4,
                                                        py: 0.9,
                                                        minHeight: 38,
                                                        borderRadius: "10px",
                                                        transition: "all 0.18s ease",
                                                        "&:hover": {
                                                            bgcolor: `${primaryColor}12`,
                                                            color: primaryColor,
                                                        },
                                                    }}
                                                >
                                                    <ListItemText
                                                        primary={subSubSubCategoryName}
                                                        sx={{
                                                            m: 0,
                                                            "& .MuiListItemText-primary": {
                                                                color: "inherit",
                                                                fontSize: "0.83rem",
                                                                fontWeight: 600,
                                                                lineHeight: 1.3,
                                                                overflow: "hidden",
                                                                textOverflow: "ellipsis",
                                                                whiteSpace: "nowrap",
                                                            },
                                                        }}
                                                    />
                                                </ListItemButton>
                                            );
                                        })}
                                    </List>
                                </Box>
                            </>
                        )}
                    </Paper>
                </Popper>
            </Box>
        </ClickAwayListener>
    );
}

Categories.propTypes = {
    headerTitle: PropTypes.string,
    showHeader: PropTypes.bool,
    isRight: PropTypes.bool,
    onCategorySelect: PropTypes.func,
    vendorId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    sx: PropTypes.object,
};

export default Categories;
