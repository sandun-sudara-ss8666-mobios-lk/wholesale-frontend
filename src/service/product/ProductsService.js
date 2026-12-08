import axios from "axios";
import { post, hasStoredAccessToken } from "@/lib/api/apiManager.js";
import store from "@/store/store.js";
import { getGuestToken } from "../../utils/guestSession.js";
import {
    getGuestCart,
    saveGuestCart,
    addToGuestCart,
    updateGuestCartQuantity,
    removeFromGuestCart,
    clearGuestCart,
} from "../../utils/guestCart.js";

// Create an Axios instance with the base URL from the .env file
const apiClient = axios.create({
    baseURL: process.env.NEXT_PUBLIC_BASE_URL, // Uses VITE_BASE_URL from the .env file
    headers: {
        "Content-Type": "application/json", // Optional: Set default headers
    },
});

// Service Class for Product Operations
class ProductsService {
    static cartSyncPromise = null;

    static getCartAuth(userId = null) {
        const isUserAuth = Boolean(userId || hasStoredAccessToken());
        if (isUserAuth) {
            return {
                isServerCart: true,
                auth: true,
                authToken: null,
            };
        }

        const guestToken = getGuestToken();
        if (guestToken) {
            return {
                isServerCart: true,
                auth: true,
                authToken: guestToken,
            };
        }

        return {
            isServerCart: false,
            auth: false,
            authToken: null,
        };
    }

    static async getProductsList({

                                     name = null,
                                     brand_id = null,
                                     shop_id = null,
                                     product_type_id = null,
                                     category_id = null,
                                     product_id = null,
                                     sub_category_id = null,
                                     sub_sub_category_id = null,
                                     sub_sub_sub_category_id = null,
                                     is_free_delivery = null,
                                     is_pickup_available = null,
                                     is_shipping_available = null,
                                     is_approved=null,
                                     startPrice = null,
                                     endPrice = null,
                                     vendor_id = null,
                                     vendorId = null,
                                     status = null,
                                     type = null,
                                     product_type = null,
                                     user_id = null,
                                     sort_by = null,
                                     page = null,
                                     limit = null,
                                     district = null
                                 }) {
        // Create the request body
        const requestBody = { storefront: true };


        if (name !== null) requestBody.name = name;
        // Ensure district is always an array when provided
        if (district !== null) {
            requestBody.district = Array.isArray(district) ? district : [district];
        }
        if (brand_id !== null) requestBody.brand_id = brand_id;
        if (user_id !== null) requestBody.user_id = user_id;
        const shopData = store.getState().shop.shopData;
        const effectiveVendorId = vendor_id ?? vendorId;
        const currentVendorId = shopData?.id ?? shopData?.vendor_id;
        const isCurrentShop = effectiveVendorId == null ||
            String(effectiveVendorId) === String(currentVendorId);
        const effectiveShopId = shop_id ?? (isCurrentShop ? shopData?.shop?.id : null);
        if (effectiveShopId != null) requestBody.shop_id = effectiveShopId;
        if (product_id !== null) requestBody.product_id = product_id;
        if (product_type_id !== null) requestBody.product_type_id = product_type_id;
        if (category_id !== null) requestBody.category_id = category_id;
        if (sub_category_id !== null) requestBody.sub_category_id = sub_category_id;
        if (sub_sub_category_id !== null) requestBody.sub_sub_category_id = sub_sub_category_id;
        if (sub_sub_sub_category_id !== null) requestBody.sub_sub_sub_category_id = sub_sub_sub_category_id;
        if (is_free_delivery !== null) requestBody.is_free_delivery = is_free_delivery;
        if (is_pickup_available !== null) requestBody.is_pickup_available = is_pickup_available;  // Ensure this is included
        if (is_shipping_available !== null) requestBody.is_shipping_available = is_shipping_available;  // Ensure this is included
        if (is_approved !== null) requestBody.is_approved = is_approved;  // Ensure this is included

        if (startPrice !== null) requestBody.startPrice = startPrice;
        if (endPrice !== null) requestBody.endPrice = endPrice;
        if (effectiveVendorId !== null) requestBody.vendor_id = effectiveVendorId;
        if (status !== null) requestBody.status = status;
        if (type !== null) requestBody.type = type;
        if (product_type !== null) requestBody.product_type= product_type;

        if (sort_by !== null) requestBody.sort_by = sort_by;
        if (page !== null) requestBody.page = page;
        if (limit !== null) requestBody.limit = limit;
        try {
            const response = await post({
                path: "products/list",
                requestBody: requestBody,
                auth: Boolean(user_id),
            });
            return response.data;
        } catch (error) {
            console.error("Error fetching product list:", {
                message: error.message,
                response: error.response?.data,
                stack: error.stack
            });
            throw new Error("Failed to fetch product list. Please try again later.");
        }
    }


    static async getProduct({
        product_id = null,
        user_id = null,
        page = null,
        limit = null,
    }) {
        // Create the request body
        const requestBody = { storefront: true };

        // Only add fields that are not null
        if (product_id !== null) requestBody.product_id = product_id;
        if (user_id !== null) requestBody.user_id = user_id;
        if (page !== null) requestBody.page = page;
        if (limit !== null) requestBody.limit = limit;

        try {
            const response = await post({ path: "products/view", requestBody: requestBody });
            console.log("Product Response:", response.data);
            return response.data;
        } catch (error) {
            console.error("Error fetching product details:", error.response || error.message || error);
            throw error;
        }
    }

    static async getProductCategory({
        product_id = null,
        page = null,
        limit = null,
    }) {
        // Create the request body
        const requestBody = {};

        // Only add fields that are not null
        if (product_id !== null) requestBody.product_id = product_id;
        if (page !== null) requestBody.page = page;
        if (limit !== null) requestBody.limit = limit;

        try {
            // const response = await post({ path: "/products/category/suggestions", requestBody: requestBody });
            const response = await post({ path: "products/category/suggestions", requestBody: requestBody });
            console.log("Product category Response:", response.data);
            return response.data;
        } catch (error) {
            console.error("Error fetching product category details:", error.response || error.message || error);
            throw error;
        }
    }

    static async addProductToCart({
        user_id = null,
        product_id = null,
        variation_id = null,
        qty = null,
        product = null,
        productAttributeCombination = null,
    } = {}) {
        const cartAuth = ProductsService.getCartAuth(user_id);
        if (!cartAuth.isServerCart) {
            let productDetails = product;
            let combinationDetails = productAttributeCombination;

            const hasStock =
                productDetails &&
                (productDetails.current_stock !== undefined ||
                    productDetails.stockCount !== undefined ||
                    productDetails.stock !== undefined);

            const hasDeliveryInfo =
                productDetails &&
                (productDetails.is_shipping_available !== undefined ||
                    productDetails.is_pickup_available !== undefined ||
                    productDetails.isShippingAvailable !== undefined ||
                    productDetails.isPickupAvailable !== undefined);

            if (!productDetails || !hasStock || !hasDeliveryInfo || (!productDetails.unit_price && !productDetails.price)) {
                try {
                    const fetched = await ProductsService.getProduct({ product_id });
                    if (fetched?.data) {
                        productDetails = {
                            ...fetched.data,
                            ...(productDetails || {}),
                            is_shipping_available: fetched.data.is_shipping_available ?? productDetails?.is_shipping_available,
                            is_pickup_available: fetched.data.is_pickup_available ?? productDetails?.is_pickup_available,
                            free_shipping: fetched.data.free_shipping ?? productDetails?.free_shipping,
                            is_free_delivery: fetched.data.is_free_delivery ?? productDetails?.is_free_delivery,
                            is_contact_delivery_available: fetched.data.is_contact_delivery_available ?? productDetails?.is_contact_delivery_available,
                        };
                    }
                } catch {
                    // Ignore and use fallback product data
                }
            }

            if (variation_id && !combinationDetails && productDetails) {
                const comboList = productDetails.combinations || productDetails.combination;
                if (Array.isArray(comboList)) {
                    combinationDetails = comboList.find((c) => String(c.id) === String(variation_id)) || null;
                }
            }

            return addToGuestCart({
                product_id,
                variation_id,
                qty: qty || 1,
                product: productDetails,
                productAttributeCombination: combinationDetails,
            });
        }

        // Create the request body
        const requestBody = {};

        // Only add fields that are not null
        if (product_id !== null) requestBody.product_id = product_id;
        if (user_id !== null) requestBody.user_id = user_id;
        if (variation_id !== null) requestBody.variation_id = variation_id;
        if (qty !== null) requestBody.qty = qty;

        try {
            const response = await post({
                path: "/cart/add",
                requestBody,
                auth: cartAuth.auth,
                authToken: cartAuth.authToken,
            });
            // console.log("Add to cart response:", response.data);
            return response.data;
        } catch (error) {
            console.error("Error fetching Add to cart response:", error.response || error.message || error);
            throw error;
        }
    }

    static async addProductToWishlist({
        user_id = null,
        product_id = null,
        variation_id = null,
        qty = null
    }) {
        // Create the request body
        const requestBody = {};

        // Only add fields that are not null
        if (product_id !== null) requestBody.product_id = product_id;
        if (user_id !== null) requestBody.user_id = user_id;
        if (variation_id !== null) requestBody.variation_id = variation_id;
        if (qty !== null) requestBody.qty = qty;

        try {
            const response = await post({ path: "/wish-list/add", requestBody: requestBody });
            console.log("Add to cart response:", response.data);
            return response.data;
        } catch (error) {
            console.error("Error fetching Add to cart response:", error.response || error.message || error);
            throw error;
        }
    }


    static async getCartList({
        user_id = null,
    } = {}) {
        const cartAuth = ProductsService.getCartAuth(user_id);
        if (!cartAuth.isServerCart) {
            return {
                data: [{
                    cart_product: getGuestCart(),
                }],
            };
        }

        // If transitioning from local guest cart to server cart, sync local items to server
        const localItems = getGuestCart();
        if (localItems && localItems.length > 0) {
            if (ProductsService.cartSyncPromise) {
                await ProductsService.cartSyncPromise;
            } else {
                ProductsService.cartSyncPromise = (async () => {
                    const currentLocalItems = getGuestCart();
                    if (!currentLocalItems || currentLocalItems.length === 0) return;

                    const remaining = [...currentLocalItems];
                    for (const item of currentLocalItems) {
                        const pid = item.product_id || item.product?.id;
                        const varId = item.variation_id || item.productAttributeCombination?.id || null;
                        const quantity = item.quantity || 1;
                        if (pid) {
                            try {
                                await post({
                                    path: "/cart/add",
                                    requestBody: {
                                        ...(user_id ? { user_id } : {}),
                                        product_id: pid,
                                        ...(varId ? { variation_id: varId } : {}),
                                        qty: quantity,
                                    },
                                    auth: cartAuth.auth,
                                    authToken: cartAuth.authToken,
                                });
                                const idx = remaining.findIndex((r) => {
                                    const rPid = r.product_id || r.product?.id;
                                    const rVarId = r.variation_id || r.productAttributeCombination?.id || null;
                                    return String(rPid) === String(pid) && String(rVarId) === String(varId);
                                });
                                if (idx > -1) remaining.splice(idx, 1);
                            } catch (syncItemErr) {
                                console.warn("Failed to sync local cart item to server:", syncItemErr);
                            }
                        }
                    }

                    if (remaining.length === 0) {
                        clearGuestCart();
                    } else {
                        saveGuestCart(remaining);
                    }
                })().finally(() => {
                    ProductsService.cartSyncPromise = null;
                });

                await ProductsService.cartSyncPromise;
            }
        }

        // Create the request body
        const requestBody = {};

        // Only add fields that are not null
        if (user_id !== null) requestBody.user_id = user_id;

        try {
            const response = await post({
                path: "/cart/list",
                requestBody,
                auth: cartAuth.auth,
                authToken: cartAuth.authToken,
            });
            // console.log("Cart List Response:", response.data);
            return response.data;
        } catch (error) {
            console.error("Error fetching cart list:", error.response || error.message || error);
            throw error;
        }
    }

    static async getWishList({
        user_id = null,
        // guest_id = null
    }) {
        // Create the request body
        const requestBody = {};

        // Only add fields that are not null
        if (user_id !== null) requestBody.user_id = user_id;

        try {
            const response = await post({ path: "/wish-list/list", requestBody: requestBody });
            // console.log("Wish List Response:", response.data);
            return response.data;
        } catch (error) {
            console.error("Error fetching Wish list:", error.response || error.message || error);
            throw error;
        }
    }

    static async removeProductFromWishList({
        user_id = null,
        product_id = null
    }) {
        // Create the request body
        const requestBody = {};

        // Only add fields that are not null
        if (user_id !== null) requestBody.user_id = user_id;
        if (product_id !== null) requestBody.product_id = product_id;

        try {
            const response = await post({ path: "/wish-list/remove", requestBody: requestBody });
            // console.log("Remove from Wish List response:", response.data);
            return response.data;
        } catch (error) {
            console.error("Error removing product from wishlist:", error.response || error.message || error);
            throw error;
        }
    }

    static async getProductImage({ imageName, type = "profile" }) {
        try {
            // Construct the full image URL by appending the baseURL and type parameter
            const fullImageUrl = `/media/${imageName}?type=${type}`; // Ensure the correct path format

            const response = await apiClient.get(fullImageUrl);
            console.log("Image API Response:", response.data);

            return response.data.url || response.data;
        } catch (error) {
            console.error("Error fetching image:", error.response || error.message || error);
            throw error;
        }
    }

    static async updateCart(optionsOrUserId = null, productIdArg = null, variationIdArg = null, qtyArg = null) {
        let user_id = null;
        let product_id = productIdArg;
        let variation_id = variationIdArg;
        let qty = qtyArg;

        if (optionsOrUserId && typeof optionsOrUserId === "object") {
            user_id = optionsOrUserId.user_id ?? null;
            product_id = optionsOrUserId.product_id ?? optionsOrUserId.productId ?? optionsOrUserId.id ?? null;
            variation_id = optionsOrUserId.variation_id ?? optionsOrUserId.variationId ?? null;
            qty = optionsOrUserId.qty ?? optionsOrUserId.quantity ?? null;
        } else {
            user_id = optionsOrUserId;
        }

        const cartAuth = ProductsService.getCartAuth(user_id);
        if (!cartAuth.isServerCart) {
            return updateGuestCartQuantity(product_id, variation_id, qty);
        }

        // Create the request body
        const requestBody = {};

        // Only add fields that are not null
        if (user_id !== null) requestBody.user_id = user_id;
        if (product_id !== null) requestBody.product_id = product_id;
        if (variation_id !== null) requestBody.variation_id = variation_id;
        if (qty !== null) requestBody.qty = qty;

        try {
            const response = await post({
                path: "/cart/update",
                requestBody,
                auth: cartAuth.auth,
                authToken: cartAuth.authToken,
            });
            // console.log("Remove from cart response:", response.data);
            return response.data;
        } catch (error) {
            console.error("Error updating cart quantity:", error.response || error.message || error);
            throw error;
        }
    }


    static async removeProductFromCart(optionsOrProductId = null, variationIdArg = null) {
        let user_id = null;
        let product_id = optionsOrProductId;
        let variation_id = variationIdArg;

        if (optionsOrProductId && typeof optionsOrProductId === "object") {
            user_id = optionsOrProductId.user_id ?? null;
            product_id = optionsOrProductId.product_id ?? optionsOrProductId.productId ?? optionsOrProductId.id ?? null;
            variation_id = optionsOrProductId.variation_id ?? optionsOrProductId.variationId ?? null;
        }

        const cartAuth = ProductsService.getCartAuth(user_id);
        if (!cartAuth.isServerCart) {
            return removeFromGuestCart(product_id, variation_id);
        }

        // Create the request body
        const requestBody = {};

        // Only add fields that are not null
        if (user_id !== null) requestBody.user_id = user_id;
        if (product_id !== null) requestBody.product_id = product_id;
        if (variation_id !== null) requestBody.variation_id = variation_id;

        try {
            const response = await post({
                path: "/cart/remove",
                requestBody,
                auth: cartAuth.auth,
                authToken: cartAuth.authToken,
            });
            console.log("Remove from cart response:", response.data);
            return response.data;
        } catch (error) {
            console.error("Error removing product from cart:", error.response || error.message || error);
            throw error;
        }
    }

    static async getReviews({
        product_id = null,

    }) {
        // Create the request body
        const requestBody = {};

        // Only add fields that are not null
        if (product_id !== null) requestBody.product_id = product_id;

        try {
            const response = await post({ path: "/review/get", requestBody: requestBody });
            console.log("Reviews Response:", response.data);
            return response.data;
        } catch (error) {
            console.error("Error fetching product details:", error.response || error.message || error);
            throw error;
        }
    }


    static async addReviews({
        user_id = null,
        product_id = null,
        rating = null,
        review_description = null,
        images = [],
    }) {
        // Create the request body
        const requestBody = {};

        // Only add fields that are not null
        if (product_id !== null) requestBody.product_id = product_id;
        if (user_id !== null) requestBody.user_id = user_id;
        if (rating !== null) requestBody.rating = rating;
        if (review_description !== null) requestBody.review_description = review_description;

        try {

            const response = await post({ path: "/review/add", requestBody: requestBody });
            // console.log("Add to cart response:", response.data);
            return response.data;
        } catch (error) {
            console.error("Error adding reviews:", error.response || error.message || error);
            throw error;
        }
    }
    static async addRefunds({
        order_product_id = null,
        comment = null,
    }) {
        // Create the request body
        const requestBody = {};

        // Only add fields that are not null
        if (order_product_id !== null) requestBody.order_product_id = order_product_id;
        if (comment !== null) requestBody.comment = comment;

        try {
            const response = await post({ path: "refund-request/create", requestBody: requestBody });
            // console.log("Add to cart response:", response.data);
            return response.data;
        } catch (error) {
            console.error("Error creating refund:", error.response || error.message || error);
            throw error;
        }
    }

    static async getDistricts() {
        try {
            const response = await apiClient.get("/district/list");
            return response.data;
        } catch (error) {
            console.error("Error fetching districts:", error.response || error.message || error);
            throw error;
        }
    }
}

export default ProductsService;
