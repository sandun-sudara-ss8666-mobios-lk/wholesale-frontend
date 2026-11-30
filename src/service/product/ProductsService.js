import { listProducts, readProduct } from "../product/storefrontCatalog.js";
import axios from "axios";
import { post } from "@/lib/api/apiManager.js";
import {
    getGuestCart,
    addToGuestCart,
    updateGuestCartQuantity,
    removeFromGuestCart,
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
    static getProductsList = listProducts;
    static getProduct = readProduct;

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

    static async addProductToCart({ product_id, variation_id, qty }) {
        const { data: product } = await readProduct({ product_id });
        const variant = product.combination.find(v => String(v.id) === String(variation_id));
        if (product.combination.length && !variant) throw new Error("Choose an available variant.");
        return addToGuestCart({ product_id, variation_id, qty, product, productAttributeCombination: variant });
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


    static async getCartList() {
        const rows = await Promise.all(getGuestCart().map(async row => {
            try {
                const { data: product } = await readProduct({ product_id: row.product_id });
                const variant = product.combination.find(v => String(v.id) === String(row.variation_id));
                if (row.variation_id && !variant) return null;
                return { ...row, product, productAttributeCombination: variant || null };
            } catch (error) {
                if (error.status === 404) return null;
                throw error;
            }
        }));
        return { data: [{ cart_product: rows.filter(Boolean) }] };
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

        return updateGuestCartQuantity(product_id, variation_id, qty);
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

        return removeFromGuestCart(product_id, variation_id);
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
