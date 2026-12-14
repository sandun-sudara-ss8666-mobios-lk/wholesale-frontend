import axios from "axios";
import store from "@/store/store.js";
import { clearUser } from "@/features/userSlice";

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL?.trim();

const api = axios.create({
  baseURL: baseUrl,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(config => {
  const currency = store.getState().shop?.shopData?.shop?.display_currency;
  if (currency) config.headers['X-Storefront-Currency'] = currency;
  return config;
});

let isRefreshing = false;
let refreshSubscribers = [];

const isBrowser = () => typeof window !== "undefined";

const getStoredUserData = () => {
  if (!isBrowser()) {
    return {};
  }

  try {
    return JSON.parse(localStorage.getItem("userData")) || {};
  } catch {
    localStorage.removeItem("userData");
    return {};
  }
};

const getAccessToken = (userData = {}) =>
    userData?.access_token || userData?.accessToken || userData?.token;

const getRefreshToken = (userData = {}) =>
    userData?.refresh_token || userData?.refreshToken;

export const hasStoredAccessToken = () => Boolean(getAccessToken(getStoredUserData()));

const clearStoredAuth = () => {
  if (isBrowser()) {
    localStorage.removeItem("userData");
  }
  store.dispatch(clearUser());
};

const getLoginPath = () => {
  // With subdomain routing the shop context is in the hostname, not the path.
  // Redirect to /login; the user is already on the correct subdomain.
  return "/login";
};


const addRefreshSubscriber = (callback) => {
  refreshSubscribers.push(callback);
};

const notifyRefreshSubscribers = (token) => {
  refreshSubscribers.forEach((callback) => callback(token));
  refreshSubscribers = [];
};

const refreshToken = async () => {
  const userData = getStoredUserData();
  const storedRefreshToken = getRefreshToken(userData);
  if (!storedRefreshToken) {
    console.error("No refresh token available.");
    clearStoredAuth();
    return null;
  }

  if (isRefreshing) {
    return new Promise((resolve) => {
      addRefreshSubscriber(resolve);
    });
  }

  isRefreshing = true;

  try {
    const response = await api.post("/auth/refresh-token", {
      refresh_token: storedRefreshToken,
    }, {_skipAuthRefresh: true});

    if (response.status === 200 || response.status === 201) {

      const newToken = response.data?.data?.access_token;
      const newRefreshToken = response.data?.data?.refresh_token;

      if (!newToken) {
        throw new Error("Refresh response did not include an access token.");
      }


      const updatedUserData = {
        ...userData,
        access_token: newToken,
        refresh_token: newRefreshToken || storedRefreshToken,
      };

      if (isBrowser()) {
        localStorage.setItem("userData", JSON.stringify(updatedUserData));
      }
      // store.dispatch(setUser(freshUser.data));

      notifyRefreshSubscribers(newToken);
      return newToken;
    }
  } catch (error) {
    console.error("Error refreshing token:", error);

    if (error.response?.status === 401 || error.response?.status === 500) {
      console.error("Refresh token expired. Logging out.");
      clearStoredAuth();
      if (isBrowser()) {
        window.location.href = getLoginPath();
      }
    }

    notifyRefreshSubscribers(null);
  } finally {
    isRefreshing = false;
  }
  return null;
};

api.interceptors.request.use(
    (config) => {
      config.headers = config.headers || {};

      // If data is FormData, remove any default application/json Content-Type so browser sets multipart/form-data with boundary
      if (typeof FormData !== "undefined" && config.data instanceof FormData) {
        if (config.headers?.delete) {
          config.headers.delete("Content-Type");
          config.headers.delete("content-type");
        }
        delete config.headers["Content-Type"];
        delete config.headers["content-type"];
      }

      if (config._skipAuth) {
        delete config.headers.Authorization;
        return config;
      }

      const userData = getStoredUserData();
      const token = getAccessToken(userData);
      if (token && !config.headers.Authorization) {
        config.headers["Authorization"] = `Bearer ${token}`;
      }
      return config;
    },
    (error) => Promise.reject(error)
);


api.interceptors.response.use(
    (response) => response,
    async (error) => {
      const originalRequest = error.config;

      if (
          error.response?.status === 401 &&
          originalRequest &&
          !originalRequest._retry &&
          !originalRequest._skipAuth &&
          !originalRequest._skipAuthRefresh
      ) {
        originalRequest._retry = true;

        const newToken = await refreshToken();
        if (newToken) {
          originalRequest.headers["Authorization"] = `Bearer ${newToken}`;
          return api(originalRequest);
        }
      }

      return Promise.reject(error);
    }
);

const normalizeApiError = (error) => {
  const response = error?.response;
  const message = error?.code === "ERR_NETWORK"
    ? "Unable to reach the storefront API."
    : error?.message;

  return {
    status: response?.status ?? null,
    message: response?.data?.message || message || "The storefront request failed.",
    details: response?.data ?? null,
  };
};

export const post = async ({ path, requestBody = {}, header = {}, isFormData = false, auth = true, authToken = null }) => {
  try {
    const userData = getStoredUserData();
    const token = getAccessToken(userData);
    const data = isFormData ? convertToFormData(requestBody) : requestBody;
    const headers = {
      "Content-Type": isFormData ? "multipart/form-data" : "application/json",
      ...header,
    };

    // When sending a native FormData instance in browser, let Axios set Content-Type with multipart boundary
    if (isFormData && typeof FormData !== "undefined" && data instanceof FormData) {
      delete headers["Content-Type"];
      delete headers["content-type"];
    }

    if (auth && (authToken || token)) {
      headers.Authorization = `Bearer ${authToken || token}`;
    }

    const response = await api.post(path, data, {
      headers,
      _skipAuth: !auth,
      _skipAuthRefresh: !auth || Boolean(authToken),
    });

    return response;
  } catch (error) {
    throw normalizeApiError(error);
  }
};

export const get = async ({ path, header = {}, auth = true }) => {
  try {
    const userData = getStoredUserData();
    const token = getAccessToken(userData);
    const headers = {
      "Content-Type": "application/json",
      ...header,
    };

    if (auth && token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const response = await api.get(path, {
      headers,
      _skipAuth: !auth,
      _skipAuthRefresh: !auth,
    });

    return response;
  } catch (error) {
    throw normalizeApiError(error);
  }
};

const convertToFormData = (data) => {
  if (typeof FormData !== "undefined" && data instanceof FormData) {
    return data;
  }
  const formData = new FormData();
  if (data && typeof data === "object") {
    Object.keys(data).forEach((key) => {
      if (data[key] !== undefined && data[key] !== null) {
        formData.append(key, data[key]);
      }
    });
  }
  return formData;
};

