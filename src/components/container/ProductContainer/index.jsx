import React, { lazy, useCallback, useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import getTemplateName from "../../../utils/getTemplateName.js";
import { ProductContainerTemplateProps } from "./ProductContainer.type.js";
import { useSelector } from "react-redux";
import { useCurrentShopSlug, useCurrentShopThemeId, useCurrentVendorId } from "../../../utils/shopUtils.js";
import ProductsService from "../../../service/product/ProductsService.js";

const components = {
    default: lazy(() => import("./template/ProductContainer.default.jsx")),
    black: lazy(() => import("./template/ProductContainer.black.jsx")),
    classic: lazy(() => import("./template/ProductContainer.classic.jsx")),
    minimalist: lazy(() => import("./template/ProductContainer.minimalist.jsx")),
    modern: lazy(() => import("./template/ProductContainer.modern.jsx")),
};

const normalizeCollectionName = (type) =>
    String(type || "")
        .trim()
        .replace(/\s+/g, "_")
        .toUpperCase();

const stringifyRequestParams = (params) => {
    try {
        return JSON.stringify(params || {});
    } catch {
        return "{}";
    }
};

const parseRequestParams = (paramsKey) => {
    try {
        return JSON.parse(paramsKey);
    } catch {
        return {};
    }
};

const resolveViewAllLink = ({ viewAllLink, type, shopSlug }) => {
    const fallbackType = normalizeCollectionName(type);
    const fallbackLink = fallbackType ? `/view-all/${fallbackType}` : null;
    const link = viewAllLink || fallbackLink;

    if (!link || /^[a-z][a-z0-9+.-]*:/i.test(link) || String(link).startsWith("//")) {
        return link;
    }

    const normalizedLink = String(link).startsWith("/") ? String(link) : `/${link}`;
    // Shop context is now in the subdomain, so no slug prefix needed in the path.
    return normalizedLink;
};


const ProductContainer = ({ type, requestParams, limit, title, viewAllLink, smallMedium, medium, large, extraLarge }) => {
    const templateId = useCurrentShopThemeId()
    const SelectedComponent = components[getTemplateName(templateId)] || components.default;
    const { user: userAllDetails } = useSelector((state) => state.user);
    const shopSlug = useCurrentShopSlug();
    const vendorIdFromRedux = useCurrentVendorId();
    const requestParamsKey = useMemo(() => stringifyRequestParams(requestParams), [requestParams]);
    const memoizedRequestParams = useMemo(() => parseRequestParams(requestParamsKey), [requestParamsKey]);
    const resolvedViewAllLink = useMemo(
        () => resolveViewAllLink({ viewAllLink, type, shopSlug }),
        [shopSlug, type, viewAllLink]
    );
    const [loading, setLoading] = useState(false);
    const [products, setProducts] = useState([]);

    const fetchProducts = useCallback(async () => {
        try {
            setLoading(true);
            const targetVendorId =
                memoizedRequestParams?.vendor_id ??
                vendorIdFromRedux ??
                null;

            const response = await ProductsService.getProductsList({
                status: "ACTIVE",
                user_id: userAllDetails?.id,
                vendor_id: targetVendorId,
                is_approved: "APPROVED",
                sort_by: "LATEST",
                type: type,
                page: 1,
                limit: limit || 20,
                ...memoizedRequestParams, // Merge additional request parameters
                ...(targetVendorId !== null && targetVendorId !== undefined ? { vendor_id: targetVendorId } : {}),
            });

            if (!response || !response?.data?.data) {
                throw new Error("Invalid response format from API");
            }

            setProducts(response.data.data);
        } catch (err) {
            console.log(err.message, "error");
        } finally {
            setLoading(false);
        }
    }, [limit, memoizedRequestParams, type, userAllDetails?.id, vendorIdFromRedux]);

    useEffect(() => {
        fetchProducts()
    }, [fetchProducts]);

    return SelectedComponent ?
        <SelectedComponent
            title={title}
            fetchProducts={fetchProducts}
            loading={loading}
            products={products}
            requestParams={memoizedRequestParams}
            limit={limit}
            type={type}
            viewAllLink={resolvedViewAllLink}
            smallMedium={smallMedium}
            medium={medium}
            large={large}
            extraLarge={extraLarge} />
        : null;
};

ProductContainer.propTypes = {
    ...ProductContainerTemplateProps,
    templateId: PropTypes.number,
};

export default ProductContainer;
