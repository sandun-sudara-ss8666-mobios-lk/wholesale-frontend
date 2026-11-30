import { post } from "@/lib/api/apiManager.js";
import { getCurrentVendorId } from "../../utils/shopUtils.js";

class LoginTemplateService {
    static async getLoginTemplate({
        path = "login",
        vendor_id = null,
    }) {
        // Create the request body
        const requestBody = {};

        // Use vendor_id from parameter or get current vendor ID
        const targetVendorId = vendor_id || getCurrentVendorId();

        // Only add fields that are not null
        if (path !== null) requestBody.path = path;
        if (targetVendorId !== null) requestBody.vendor_id = parseInt(targetVendorId);

        console.log("Getting login template for vendor ID:", targetVendorId);
        console.log("Request body:", requestBody);

        try {
            const response = await post({ path: "/template-page/view", requestBody: requestBody, auth: false });
            console.log("Login template response:", response);
            return response.data;
        } catch (error) {
            console.error("Error fetching login template:", error);

            // Return a structured error with fallback data
            const errorMessage = error.response?.data?.message || error.message || "Failed to fetch login template";

            // For 404 errors or vendor not found, return default structure
            if (error.response?.status === 404 || errorMessage.includes("vendor")) {
                return {
                    data: {
                        components: null, // This will trigger default template usage
                        message: "Vendor template not found, using default"
                    }
                };
            }

            throw new Error(errorMessage);
        }
    }

    static async getSignUpTemplate({
        path = "signup",
        vendor_id = null,
    }) {
        // Create the request body
        const requestBody = {};

        // Use vendor_id from parameter or get current vendor ID
        const targetVendorId = vendor_id || getCurrentVendorId();

        // Only add fields that are not null
        if (path !== null) requestBody.path = path;
        if (targetVendorId !== null) requestBody.vendor_id = parseInt(targetVendorId);

        console.log("Getting signUp template for vendor ID:", targetVendorId);
        console.log("Request body:", requestBody);

        try {
            const response = await post({ path: "/template-page/view", requestBody: requestBody, auth: false });
            console.log("SignUp template response:", response);
            return response.data;
        } catch (error) {
            console.error("Error fetching SignUp template:", error);

            // Return a structured error with fallback data
            const errorMessage = error.response?.data?.message || error.message || "Failed to fetch signup template";

            // For 404 errors or vendor not found, return default structure
            if (error.response?.status === 404 || errorMessage.includes("vendor")) {
                return {
                    data: {
                        components: null, // This will trigger default template usage
                        message: "Vendor signup template not found, using default"
                    }
                };
            }

            throw new Error(errorMessage);
        }
    }

    static async getAnnouncement({
        vendor_id = null,
    }) {
        const requestBody = {};
        const targetVendorId = vendor_id || getCurrentVendorId();

        if (targetVendorId !== null) requestBody.vendor_id = parseInt(targetVendorId);

        const response = await post({ path: "/announcement/view", requestBody, auth: false });
        return response.data;
    }

    /**
     * Get shop theme for current vendor
    //  * @param {string} vendorId - Optional vendor ID, will use current if not provided
    //  * @returns {Promise} - API response with theme data
     */

    static async getShopTheme({
        path = "main",
        vendor_id = null,
    }) {
        // Create the request body
        const requestBody = {};

        // Use vendor_id from parameter or get current vendor ID
        const targetVendorId = vendor_id || getCurrentVendorId();

        // Only add fields that are not null
        if (path !== null) requestBody.path = path;
        if (targetVendorId !== null) requestBody.vendor_id = parseInt(targetVendorId);

        console.log("Getting shop theme for vendor ID:", targetVendorId);
        console.log("Request body:", requestBody);

        try {
            const response = await post({ path: "/template-page/view", requestBody: requestBody, auth: false });
            console.log("Shop template response:", response);
            return response.data;
        } catch (error) {
            console.error("Error fetching shop theme:", error);

            // Return a structured error with fallback data
            const errorMessage = error.response?.data?.message || error.message || "Failed to fetch shop theme";

            // For 404 errors or vendor not found, return default structure
            if (error.response?.status === 404 || errorMessage.includes("vendor")) {
                return {
                    data: {
                        components: null, // This will trigger default template usage
                        message: "Vendor shop theme not found, using default"
                    }
                };
            }

            throw new Error(errorMessage);
        }
    }
    /**
     * Apply vendor-specific theme to the application
     * @param {string} vendorId - Vendor ID to apply theme for
     */
     static async getHomePage({
        path = "home",
        vendor_id = null,
    }) {
        // Create the request body
        const requestBody = {};

        // Use vendor_id from parameter or get current vendor ID
        const targetVendorId = vendor_id || getCurrentVendorId();

        // Only add fields that are not null
        if (path !== null) requestBody.path = path;
        if (targetVendorId !== null) requestBody.vendor_id = parseInt(targetVendorId);

        console.log("Getting home page for vendor ID:", targetVendorId);
        console.log("Request body:", requestBody);

        try {
            const response = await post({ path: "/template-page/view", requestBody: requestBody, auth: false });
            console.log("home page template response:", response);
            return response.data;
        } catch (error) {
            console.error("Error fetching home page:", error);

            // Return a structured error with fallback data
            const errorMessage = error.response?.data?.message || error.message || "Failed to fetch home page";

            // For 404 errors or vendor not found, return default structure
            if (error.response?.status === 404 || errorMessage.includes("vendor")) {
                return {
                    data: {
                        components: null, // This will trigger default template usage
                        message: "Vendor home page not found, using default"
                    }
                };
            }

            throw new Error(errorMessage);
        }
    }

    static async get404Page({
        path = "404",
    }) {
        // Create the request body
        const requestBody = {};

        // Use vendor_id from parameter or get current vendor ID
        const targetVendorId = vendor_id || getCurrentVendorId();

        // Only add fields that are not null
        if (path !== null) requestBody.path = path;
        if (targetVendorId !== null) requestBody.vendor_id = parseInt(targetVendorId);


        try {
            const response = await post({ path: "/template-page/view", requestBody: requestBody, auth: false });
            console.log("404 page response:", response);
            return response.data;
        } catch (error) {
            console.error("Error fetching 404 page:", error);

            // Return a structured error with fallback data
            const errorMessage = error.response?.data?.message || error.message || "Failed to fetch 404 page";

            // For 404 errors or vendor not found, return default structure
            if (error.response?.status === 404 || errorMessage.includes("vendor")) {
                return {
                    data: {
                        components: null, // This will trigger default template usage
                        message: "404 page not found, using default"
                    }
                };
            }

            throw new Error(errorMessage);
        }
    }

    /**
     * Apply default theme
     */
    static applyDefaultTheme() {
        const root = document.documentElement;
        root.style.setProperty('--vendor-primary-color', '#1976d2');
        root.style.setProperty('--vendor-secondary-color', '#dc004e');
        root.style.setProperty('--vendor-background-color', '#ffffff');
        root.style.setProperty('--vendor-text-color', '#000000');

        console.log("Default theme applied");
    }

    /**
     * Get current applied theme from session storage
     * @returns {object|null} - Current theme or null if not found
     */
    // static getCurrentTheme() {
    //     const themeString = sessionStorage.getItem('currentVendorTheme');
    //     return themeString ? JSON.parse(themeString) : null;
    // }
}

export default LoginTemplateService;
