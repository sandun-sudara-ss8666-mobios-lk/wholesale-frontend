const CATEGORY_COLLECTION_KEYS = [
    "data",
    "categories",
    "category_tree",
    "categoryTree",
    "tree",
    "items",
    "results",
];

const CATEGORY_CHILD_KEYS = [
    "children",
    "sub_categories",
    "subCategories",
    "subcategories",
    "sub_category",
    "subCategory",
    "sub_category_list",
    "subSubCategories",
    "subSubcategories",
    "sub_sub_categories",
    "sub_sub_category",
    "sub_sub_category_list",
    "subSubSubCategories",
    "subSubSubcategories",
    "sub_sub_sub_categories",
    "sub_sub_sub_category",
    "sub_sub_sub_category_list",
];

const slugify = (value) =>
    String(value || "")
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");

export const getCategoryTreeItems = (response) => {
    const queue = [response];
    const visited = new Set();

    while (queue.length > 0) {
        const current = queue.shift();

        if (Array.isArray(current)) {
            return current;
        }

        if (!current || typeof current !== "object" || visited.has(current)) {
            continue;
        }

        visited.add(current);

        CATEGORY_COLLECTION_KEYS.forEach((key) => {
            if (current[key] !== undefined) {
                queue.push(current[key]);
            }
        });
    }

    return [];
};

export const getCategoryChildren = (category) => {
    if (!category || typeof category !== "object") {
        return [];
    }

    let fallbackChildren = null;

    for (const key of CATEGORY_CHILD_KEYS) {
        const value = category[key];

        if (Array.isArray(value)) {
            if (value.length > 0) {
                return value;
            }

            fallbackChildren = fallbackChildren || value;
            continue;
        }

        if (value && typeof value === "object" && Array.isArray(value.data)) {
            if (value.data.length > 0) {
                return value.data;
            }

            fallbackChildren = fallbackChildren || value.data;
        }
    }

    return fallbackChildren || [];
};

export const isCategoryNodeAvailable = (category) => {
    const availability =
        category?.is_products_available ??
        category?.isProductsAvailable ??
        category?.products_available ??
        category?.productsAvailable;

    if (availability === undefined || availability === null || availability === "") {
        return true;
    }

    if (typeof availability === "string") {
        return !["n", "no", "false", "0"].includes(availability.trim().toLowerCase());
    }

    return Boolean(availability);
};

export const normalizeCategoryTree = (response) =>
    getCategoryTreeItems(response)
        .map((category) => {
            if (!category || typeof category !== "object") {
                return null;
            }

            return {
                ...category,
                children: normalizeCategoryTree(getCategoryChildren(category)),
            };
        })
        .filter(Boolean)
        .filter(isCategoryNodeAvailable);

export const getCategoryNodeName = (category) =>
    category?.name || category?.title || category?.categoryTitle || category?.label || "";

export const getCategoryNodeSlug = (category) =>
    category?.slug ||
    category?.categorySlug ||
    category?.url_slug ||
    category?.urlSlug ||
    slugify(getCategoryNodeName(category)) ||
    "default-slug";

export const getCategoryNodeId = (category) =>
    category?.id ??
    category?.category_id ??
    category?.categoryId ??
    category?.sub_category_id ??
    category?.subCategoryId ??
    category?.sub_sub_category_id ??
    category?.subSubCategoryId ??
    category?.sub_sub_sub_category_id ??
    category?.subSubSubCategoryId ??
    "default-id";

/**
 * Builds a category URL path.
 * NOTE: shopSlug is accepted for backward-compatibility but is ignored —
 * the shop context is now provided by the subdomain, not the URL path.
 *
 * @param {string} shopSlug - Kept for API compatibility; unused.
 * @param {Array}  categoryPath - Array of category node objects.
 * @returns {string} - URL path such as /categories/electronics/42
 */
export const buildCategoryPath = (shopSlug, categoryPath = []) => {
    const pathParts = ["categories"];

    categoryPath.filter(Boolean).slice(0, 4).forEach((category) => {
        pathParts.push(getCategoryNodeSlug(category), String(getCategoryNodeId(category)));
    });

    return `/${pathParts.join("/")}`;
};

