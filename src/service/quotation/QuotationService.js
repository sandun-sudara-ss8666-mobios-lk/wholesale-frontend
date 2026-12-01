import axios from "axios";
import { post } from "@/lib/api/apiManager.js";

// Create an Axios instance with the base URL from the .env file
const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_BASE_URL, // Uses VITE_BASE_URL from the .env file
  headers: {
    "Content-Type": "application/json", // Optional: Set default headers
  },
});

// Service Class for Product Operations
class QuotationService {
  static async getProductsList({
    name = null,
    brand_id = null,
    shop_id = null,
    product_type_id = null,
    category_id = null,
    vendor_id = null,
    type = null,
    page = null,
    limit = null,
  }) {
    const requestBody = {};

    if (name !== null) requestBody.name = name;
    if (brand_id !== null) requestBody.brand_id = brand_id;
    if (shop_id !== null) requestBody.shop_id = shop_id;
    if (product_type_id !== null) requestBody.product_type_id = product_type_id;
    if (category_id !== null) requestBody.category_id = category_id;
    if (vendor_id !== null) requestBody.vendor_id = vendor_id;
    if (type !== null) requestBody.type = type;
    if (page !== null) requestBody.page = page;
    if (limit !== null) requestBody.limit = limit;
    try {
      const response = await post({
        post: "products/list",
        requestBody: requestBody,
      });
      return response.data;
    } catch (error) {
      console.error(
        "Error fetching product list:",
        error.response || error.message || error
      );
      throw error;
    }
  }

  static async addProductToCart({
    user_id = null,
    product_id = null,
    variation_id = null,
    qty = null,
  }) {
    // Create the request body
    const requestBody = {};

    // Only add fields that are not null
    if (product_id !== null) requestBody.product_id = product_id;
    if (user_id !== null) requestBody.user_id = user_id;
    if (variation_id !== null) requestBody.variation_id = variation_id;
    if (qty !== null) requestBody.qty = qty;

    try {
      const response = await post({
        path: "/quotation/add",
        requestBody: requestBody,
      });
      // console.log("Add to cart response:", response.data);
      return response.data;
    } catch (error) {
      console.error(
        "Error fetching Add to cart response:",
        error.response || error.message || error
      );
      throw error;
    }
  }

  static async getCartList({
    user_id = null,
    // guest_id = null
  }) {
    // Create the request body
    const requestBody = {};

    // Only add fields that are not null
    if (user_id !== null) requestBody.user_id = user_id;
    // if (guest_id !== null) requestBody.guest_id = guest_id;

    try {
      const response = await post({
        path: "/quotation/list",
        requestBody: requestBody,
      });
      // console.log("Cart List Response:", response.data);
      return response.data;
    } catch (error) {
      console.error(
        "Error fetching cart list:",
        error.response || error.message || error
      );
      throw error;
    }
  }

  static async getProductImage({ imageName, type = "profile" }) {
    try {
      // Construct the full image URL by appending the baseURL and type parameter
      const fullImageUrl = `/media/${imageName}?type=${type}`; // Ensure the correct path format

      const response = await apiClient.get(fullImageUrl);
      // console.log("Image API Response:", response.data);

      return response.data.url || response.data;
    } catch (error) {
      console.error(
        "Error fetching image:",
        error.response || error.message || error
      );
      throw error;
    }
  }

  static async updateCart({
    user_id = null,
    product_id = null,
    variation_id = null,
    qty = null,
  }) {
    // Create the request body
    const requestBody = {};

    // Only add fields that are not null
    if (user_id !== null) requestBody.user_id = user_id;
    if (product_id !== null) requestBody.product_id = product_id;
    if (variation_id !== null) requestBody.variation_id = variation_id;
    if (qty !== null) requestBody.qty = qty;

    try {
      const response = await post({
        path: "/quotation/update",
        requestBody: requestBody,
      });
      // console.log("Remove from cart response:", response.data);
      return response.data;
    } catch (error) {
      console.error(
        "Error removing product from cart:",
        error.response || error.message || error
      );
      throw error;
    }
  }

  static async removeProductFromCart({ user_id = null, product_id = null }) {
    // Create the request body
    const requestBody = {};

    // Only add fields that are not null
    if (user_id !== null) requestBody.user_id = user_id;
    if (product_id !== null) requestBody.product_id = product_id;

    try {
      const response = await post({
        path: "/quotation/remove",
        requestBody: requestBody,
      });
      // console.log("Remove from cart response:", response.data);
      return response.data;
    } catch (error) {
      console.error(
        "Error removing product from cart:",
        error.response || error.message || error
      );
      throw error;
    }
  }

  static async requestQuotation({
                                  user_id = null,
                                  vendorList = null,
                                  end_date=null
                                }) {
    // Create the request body
    const requestBody = {};

    // Only add fields that are not null
    if (user_id !== null) requestBody.user_id = user_id;
    if (vendorList !== null) requestBody.vendorList = vendorList;
    if (end_date !== null) requestBody.end_date = end_date;


    try {
      const response = await post({
        path: "quotation-requests/create",
        requestBody: requestBody,
      });
      // console.log("Remove from cart response:", response.data);
      return response.data;
    } catch (error) {
      console.error(
        "Error removing product from cart:",
        error.response || error.message || error
      );
      throw error;
    }
  }

  static async uploadDocument(formData, userId) {
    try {
      const response = await apiClient.post("/media/upload", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      const document = response?.data?.data || response?.data?.path;

      return document;
    } catch (error) {
      console.error(
        "Error while uploading document:",
        error.response || error.message || error
      );
      throw error;
    }
  }

  static async getMyQuotationList({
    limit = 20,
    page = 1,
    status = "PENDING",
    user_id = 1,
  }) {
    // Create the request body
    const requestBody = {
      limit,
      page,
      status,
      user_id,
    };

    // Only add fields that are not null
    if (user_id !== null) requestBody.user_id = user_id;
    // if (guest_id !== null) requestBody.guest_id = guest_id;

    try {
      const response = await post({
        path: "/quotation-requests/list",
        requestBody: requestBody,
      });
      // console.log("Cart List Response:", response.data);
      return response.data;
    } catch (error) {
      console.error(
        "Error fetching cart list:",
        error.response || error.message || error
      );
      throw error;
    }
  }

  static async viewQuotationRequest({ quotation_request_id = null }) {
    const requestBody = {
      quotation_request_id: quotation_request_id,
    };

    try {
      const response = await post({
        path: "/quotation-requests/view",
        requestBody: requestBody,
      });
      // console.log("Cart List Response:", response.data);
      return response.data;
    } catch (error) {
      console.error(
        "Error fetching cart list:",
        error.response || error.message || error
      );
      throw error;
    }
  }

  static async quotationMessageSend({
    quotation_request_id = null,
    quotationProductId = null,
    vendorId = null,
    userId = null,
    message = "",
    document = "",
    chatType = "QUOTATION",
    senderType = "USER",
  }) {
    const requestBody = {
      quotation_request_id,
      quotationProductId,
      vendorId,
      userId,
      message,
      document,
      chatType,
      senderType
    };
    try {
      const response = await post({
        path: "/chats/send",
        requestBody: requestBody,
      });
      return response.data;
    } catch (error) {
      console.error(
        "Error fetching cart list:",
        error.response || error.message || error
      );
      throw error;
    }
  }

  static async quotationApprove({
    quotation_request_product_id = null,
    user_id = null,

  }) {
    const requestBody = {
      quotation_request_product_id,
      user_id,
    };
    try {
      const response = await post({
        path: "/quotation-requests/approve",
        requestBody: requestBody,
      });
      return response.data;
    } catch (error) {
      console.error(
        "Error fetching approved response",
        error.response || error.message || error
      );
      throw error;
    }
  }

  static async quotationReject({
    quotation_request_product_id = null,
    user_id = null,
    

  }) {
    const requestBody = {
      quotation_request_product_id,
      user_id,
    };
    try {
      const response = await post({
        path: "/quotation-requests/reject",
        requestBody: requestBody,
      });
      return response.data;
    } catch (error) {
      console.error(
        "Error fetching approved response",
        error.response || error.message || error
      );
      throw error;
    }
  }

  static async quotationMessageGet({
    quotation_request_id = null,
    vendorId = null,
    quotationProductId = null,
    userId = null,
    page = null,
    limit = null,
    chatType = "QUOTATION",
    senderType = "VENDOR",
  }) {
    const requestBody = {
      quotation_request_id,
      quotationProductId,
      vendorId,
      userId,
      page,
      limit,
      chatType,
      senderType
    };

    try {
      const response = await post({
        path: "/chats/messages",
        requestBody: requestBody,
      });
      return response.data;
    } catch (error) {
      console.error(
        "Error fetching cart list:",
        error.response || error.message || error
      );
      throw error;
    }
  }
}

export default QuotationService;
