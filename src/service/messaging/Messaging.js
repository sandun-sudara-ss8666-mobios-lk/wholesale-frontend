import axios from "axios";
import store from "@/store/store.js";
import { post } from "@/lib/api/apiManager.js";

// Create an Axios instance with a dynamic token
const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Add a request interceptor to dynamically set the Authorization header
apiClient.interceptors.request.use((config) => {
  const state = store.getState();
  const token = state?.user?.user?.access_token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Service Class for Messages
class MessageService {
  static async submitContactMessage(requestBody) {
    const response = await post({ path: '/chats/contact', requestBody, auth: false });
    return response.data;
  }

  static async userRooms({ userId, page, limit, chatType }) {
    const requestBody = {
      ...(userId && { userId }),
      ...(page && { page }),
      ...(limit && { limit }),
      ...(chatType && { chatType }),
    };

    try {
      const response = await post({
        path: "/chats/user-rooms",
        requestBody: requestBody,
      });
      // console.log("Chat Room List Response:", response.data);
      return response.data;
    } catch (error) {
      console.error(
        "Error fetching Chat Room List:",
        error.response || error.message
      );
      throw error;
    }
  }

  static async getMessages({
    userId,
    vendorId,
    chatType,
    page,
    limit,
    productId,
    attributeId,
    orderProductId,
    senderType = "VENDOR",
    wishListProductId
  }) {
    const requestBody = {
      ...(userId && { userId }),
      ...(vendorId && { vendorId }),
      ...(chatType && { chatType }),
      ...(orderProductId && { orderProductId }),
      ...(productId && { productId }),
      ...(attributeId && { attributeId }),
      ...(page && { page }),
      ...(limit && { limit }),
      ...(senderType && { senderType }),
      ...(wishListProductId && { wishListProductId }),
    };
    try {
      const response = await post({ path: "/chats/messages", requestBody });
      // console.log("Chat Messages Response:", response.data);
      return response.data;
    } catch (error) {
      console.error(
        "Error fetching Chat Messages:",
        error.response || error.message
      );
      throw error;
    }
  }

  static async getUnreadCount({ userId, chatType, senderType }) {
    const requestBody = {
      ...(userId && { userId }),
      ...(chatType && { chatType }),
      ...(senderType && { senderType }),
    };

    try {
      const response = await post({
        path: "/chats/unread/count",
        requestBody: requestBody,
      });
      console.log("Unread Count Response:", response.data);
      return response.data;
    } catch (error) {
      console.error(
        "Error fetching unread count:",
        error.response || error.message
      );
      throw error;
    }
  }

  static async sendMessages({
    userId,
    vendorId,
    chatType,
    senderType,
    message,
    document,
    orderProductId,
    attributeId,
    wishListProductId
  }) {
    const requestBody = {
      ...(userId && { userId }),
      ...(vendorId && { vendorId }),
      ...(chatType && { chatType }),
      ...(senderType && { senderType }),
      ...(message && { message }),
      ...(document && { document }),
      ...(orderProductId && { orderProductId }),
      ...(attributeId && { attributeId }),
      ...(wishListProductId && { wishListProductId }),
    };

    try {
      const response = await post({
        path: "/chats/send",
        requestBody: requestBody,
      });
      console.log("Send Message  Response:", response.data);
      return response.data;
    } catch (error) {
      console.error(
        "Error fetching Send Message:",
        error.response || error.message
      );
      throw error;
    }
  }

  static async uploadImage(formData, userId) {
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

}

export default MessageService;
