import axios from "axios";
import {post} from "@/lib/api/apiManager.js";

// Create an Axios instance with the base URL from the .env file
const apiClient = axios.create({
    baseURL: process.env.NEXT_PUBLIC_BASE_URL, // Uses VITE_BASE_URL from the .env file
    headers: {
        "Content-Type": "application/json", // Optional: Set default headers
    },
});

class VendorService {
    static async getVendors({ status = "ACTIVE", shop_name= "", first_letter= "" , rating = null , district="",city="", page= 1, limit = 50 } = {}) {
        // eslint-disable-next-line no-useless-catch
        try {
            const requestBody = {
                status: status, // Default status is ACTIVE
                shop_name: shop_name,
                first_letter: first_letter,
                page: page,
                rating: rating,
                district: district,
                city:city,
                limit: limit
            };

            // Make the API request
            const response = await post({path:"/vendor/list", requestBody:requestBody, auth: false});


            return response.data; // Return the actual response data
        } catch (error) {
            throw error;
        }
    }

    static async getVendorBanner({ vendor_id = null, page = 1, limit = 10, is_active = true } = {}) {
        const requestBody = {
            is_active,
            page,
            limit,
        };

        if (vendor_id !== null && vendor_id !== undefined && vendor_id !== "") {
            const parsedId = parseInt(vendor_id, 10);
            if (!Number.isNaN(parsedId)) {
                requestBody.vendor_id = parsedId;
            }
        }
        
        try {
            const response = await post({ path: "/shop-banner/list", requestBody, auth: false });
            return response.data;
        } catch (error) {
            throw error;
        }
    }  

    static async getVendorAnnouncement({vendor_id =null}) {
        const requestBody = {};

        if (vendor_id !== null) requestBody.vendor_id = vendor_id;
        
        try {
            const response = await post({path:"/announcement/view", requestBody:requestBody, auth: false});
            return response.data;
        } catch (error) {
            throw error;
        }
    }
    
    static async getVendorById(id) {
        try {
            const requestBody = { id }; // Pass the ID in the request body
            const response = await post({path:"/vendor/view", requestBody:requestBody, auth: false});
            return response.data;
        } catch (error) {
            throw error;
        }
    }

    static async createVendorPreviewToken({vendor_id = null}) {
        const requestBody = {};

        if (vendor_id !== null) requestBody.vendor_id = vendor_id;
        
        try {
            const response = await post({path:"vendor/preview-token/generate", requestBody:requestBody});
            return response.data;
        } catch (error) {
            throw error;
        }
    } 
    
    static async getVendorPreviewToken({vendor_id = null}) {
        const requestBody = {};

        if (vendor_id !== null) requestBody.vendor_id = vendor_id;
        
        try {
            const response = await post({path:"vendor/preview-token/view", requestBody:requestBody});
            return response.data;
        } catch (error) {
            throw error;
        }
    }

    static async getVendorPreviewToken() {

        try {
            const response = await post({path:"vendor/preview"});
            return response.data;
        } catch (error) {
            throw error;
        }
    }
}

export default VendorService;
