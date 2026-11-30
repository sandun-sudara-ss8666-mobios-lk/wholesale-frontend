import axios from "axios";
import store from "@/store/store.js";
import {post} from "@/lib/api/apiManager.js";

let token = store.getState()?.user?.user?.access_token;


// Create an Axios instance with the base URL from the .env file
const apiClient = axios.create({
    baseURL: process.env.NEXT_PUBLIC_BASE_URL, // Uses VITE_BASE_URL from the .env file
    headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json", // Optional: Set default headers
    },
});

// Service Class for Product Operations
class UserService {
    static async updateUserDetails({
                                       id = null,
                                       email = null,
                                       phone = null,
                                       f_name = null,
                                       l_name = null,
                                       image = null,
                                   }) {
        // Create the request body
        const requestBody = {};

        // Only add fields that are not null
        if (id !== null) requestBody.id = id;
        if (email !== null) requestBody.email = email;
        if (phone !== null) requestBody.phone = phone;
        if (f_name !== null) requestBody.f_name = f_name;
        if (l_name !== null) requestBody.l_name = l_name;
        if (image !== null) requestBody.image = image;

        try {
            const response = await post({path: "/user/update", requestBody: requestBody});
            // console.log("Update User Response:", response.data);
            return response.data;
        } catch (error) {
            console.error(
                "Error While Updating the user",
                error.response || error.message || error
            );
            throw error;
        }
    }

    static async changeUserPassword({
                                        id = null,
                                        currentPassword = null,
                                        newPassword = null,

                                    }) {
        // Create the request body
        const requestBody = {};

        // Only add fields that are not null
        if (id !== null) requestBody.id = id;
        if (currentPassword !== null) requestBody.currentPassword = currentPassword;
        if (newPassword !== null) requestBody.newPassword = newPassword;


        try {
            const response = await post({path: "/user/change-password", requestBody: requestBody});
            console.log("Update User Response:", response.data);
            return response.data;
        } catch (error) {
            console.error(
                "Error While Updating the user",
                error.response || error.message || error
            );
            throw error;
        }
    }

    static async uploadImage(formData, userId) {
        try {
            // Make the API request to the /media/upload endpoint
            const response = await apiClient.post("/media/upload", formData, {
                headers: {
                    "Content-Type": "multipart/form-data", // Set correct content type for file uploads
                },
            });

            console.log("Image Upload Response:", response.data);

            // Assuming the response contains the image URL or path
            const image = response.data.data || response.data.path;

            // Now, send the userId and the image URL to /user/update
            const updateResponse = await apiClient.post("/user/update", {
                id: userId,
                image: image, // Pass the image URL/path received from the /media/upload response
            });

            console.log("User Update Response:", updateResponse.data);

            return updateResponse.data; // Return the response from the /user/update endpoint

        } catch (error) {
            console.error("Error while uploading image:", error.response || error.message || error);
            throw error; // Rethrow the error to be handled by the caller
        }
    }

}

export default UserService;
