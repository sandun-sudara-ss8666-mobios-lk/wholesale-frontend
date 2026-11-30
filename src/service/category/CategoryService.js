import {post} from "@/lib/api/apiManager.js";


// Service Class for Product Operations
class CategoryService {
    static async getSubCategories({
                                      category_id = null,
                                      vendor_id = null

                                  }) {
        // Create the request body
        const requestBody = {};

        // Only add fields that are not null
        if (category_id !== null ) requestBody.category_id = category_id;
        if (vendor_id !== null ) requestBody.vendor_id = vendor_id;
        // eslint-disable-next-line no-useless-catch
        try {
            const response = await post({path: "/sub-category/list", requestBody: requestBody, auth: false});
            return response.data;
        } catch (error) {
            throw error;
        }
    }


    static async getCategories({vendor_id = null, name = null}) { // Added name parameter
        const requestBody = {}; 
        if (vendor_id !== null) requestBody.vendor_id = vendor_id;
        if (name !== null && name.trim() !== "") requestBody.name = name.trim(); // Add name to requestBody if provided
        try {
            // Make the API request
            const response = await post({path: "/categories/list", requestBody: requestBody, auth: false});
            return response.data; // Return the actual response data
        } catch (error) {
            console.error("Error fetching Categories:", error.response || error.message || error);
            throw error;
        }
    }

    static async getCategoryBanners({
                                id = null,
                                type = null,
                                is_active = null,
                                page=null,
                                limit=null
                            }) {
        // Create the request body
        const requestBody = {};

        // Only add fields that are not null
        if (id !== null) requestBody.id = id;
        if (type !== null) requestBody.type = type;
        if (is_active !== null) requestBody.is_active = is_active;

        if (page !== null) requestBody.page = page;
        if (limit !== null) requestBody.limit = limit;

        try {
            const response = await post({path: "/category-banner/list", requestBody: requestBody, auth: false});
            console.log("Category banner response Response:", response.data);
            return response.data;
        } catch (error) {
            console.error("Error fetching category:", error.response || error.message || error);
            throw error;
        }
    }

    static async getSubSubCategories({sub_category_id = null, vendor_id = null}) {
        const response = await post({
            path: "/sub-sub-category/list", requestBody: {
                sub_category_id: sub_category_id,
                vendor_id: vendor_id
            },
            auth: false
        });
            return response.data;

    }

    static async getSubSubSubCategories({sub_sub_category_id = null, vendor_id = null}) {
        const response = await post({
            path: "/sub-sub-sub-category/list", requestBody: {
                sub_sub_category_id: sub_sub_category_id,
                vendor_id: vendor_id
            },
            auth: false
        });
        return response.data;
    }

    static async getCategoryTree({is_foreign=null, vendor_id = null, product_type=null, with_priority = null}) { // Added name parameter
        const requestBody = {}; 
        if (vendor_id !== null) requestBody.vendor_id = vendor_id;
        if (product_type !== null) requestBody.product_type = product_type;
        if (with_priority !== null) requestBody.with_priority = with_priority;
        if (is_foreign !== null) requestBody.is_foreign = is_foreign;
        try {
            // Make the API request
            const response = await post({path: "/categories/tree-list", requestBody: requestBody, auth: false});
            return response.data; // Return the actual response data
        } catch (error) {
            console.error("Error fetching Categories:", error.response || error.message || error);
            throw error;
        }
    }
}

export default CategoryService;
