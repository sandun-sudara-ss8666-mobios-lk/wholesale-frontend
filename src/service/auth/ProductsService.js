import {post, get} from "@/lib/api/apiManager.js";

class ProductsService {
    static async getProductsList({
                                     search = null,
                                     shopId = null,
                                     vendorId = null,
                                     typeNEW_ARRIVALS = null,
                                     page = null,
                                     limit = null,
                                     sortBy = null,
                                     order = null
                                 }) {
        // Create initial request body
        const requestBody = {};

        // Only add fields that are not null
        if (search !== null) requestBody.search = search;
        if (shopId !== null) requestBody.shop_id = shopId;
        if (vendorId !== null) requestBody.vendor_id = vendorId;
        if (typeNEW_ARRIVALS !== null) requestBody.type = typeNEW_ARRIVALS;
        if (page !== null) requestBody.page = page;
        if (limit !== null) requestBody.limit = limit;
        if (sortBy !== null) requestBody.sortBy = sortBy;
        if (order !== null) requestBody.order = order;

        const response = await post({
            path: "products/list",
            requestBody: requestBody
        });

        // Log the full response to console
        // console.log("Products List Response:", response);

        // Optional: More specific logging
        // if (response && response.data) {
        //     console.log("Products Data:", response.data);
        // }

        return response;
    }

    static async getProduct({
                                product_id = null,
                                page = null,
                                limit = null,

                            }) {
        // Create initial request body
        const requestBody = {};

        // Only add fields that are not null
        if (product_id !== null) requestBody.product_id = product_id;
        if (page !== null) requestBody.page = page;
        if (limit !== null) requestBody.limit = limit;


        const response = await post({
            path: "products/view",
            requestBody: requestBody
        });
        return response;
    }

    static async getProductImage({imageName, type = "profile"}) {
        try {
            const response = await get({
                path: `/media/${imageName}?type=${type}`,
            });

            return response.url || response;
        } catch (error) {
            console.error("Error fetching image:", error);
            throw error;
        }
    }

}

export default ProductsService;