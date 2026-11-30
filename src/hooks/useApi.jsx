// import {useCallback, useState} from "react";
// import axios from "axios";
// import store from "@/store/store.js";
// import {useCurrentShopSlug} from "../utils/shopUtils.js";

// const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;

// const api = axios.create({
//   baseURL: baseUrl,
// });
// console.log(baseUrl);

// const refreshToken = async () => {
//   try {
//     const userData = JSON.parse(localStorage.getItem("userData"));
//     const response = await api.post("/RefreshToken", {
//       Token: userData?.refreshToken,
//     });

//     if (response.status === 200) {
//       const newToken = response.data.data.token;
//       const newRefreshToken = response.data.data.refreshToken;

//       // Update tokens in localStorage
//       userData.token = newToken;
//       userData.refreshToken = newRefreshToken;
//       localStorage.setItem("userData", JSON.stringify(userData));

//       return newToken;
//     }
//   } catch (error) {
//     console.error("Error refreshing token:", error);
//     return null;
//   }
// };

// api.interceptors.request.use(
//   (config) => {
//     const userData = JSON.parse(localStorage.getItem("userData"));
//     const token = userData?.token;

//     if (token) {
//       config.headers["Authorization"] = `Bearer ${token}`;
//     }
//     return config;
//   },
//   (error) => Promise.reject(error)
// );

// api.interceptors.response.use(
//   (response) => response,
//   async (error) => {
//     const originalRequest = error.config;
//       const shopSlug = useCurrentShopSlug();
//     if (error.response?.status === 401 && !originalRequest._retry) {
//       originalRequest._retry = true;

//       const newToken = await refreshToken();
//       if (newToken) {
//         originalRequest.headers["Authorization"] = `Bearer ${newToken}`;
//         return api(originalRequest);
//       } else {
//         localStorage.removeItem("userData");
//           window.location.href = `/login`;
//       }
//     }

//     return Promise.reject(error);
//   }
// );

// const useApi = () => {
//   const [loading, setLoading] = useState(false);
//   const [data, setData] = useState(null);
//   const [error, setError] = useState(null);

//   const callApi = useCallback(
//     async ({
//       method = "GET",
//       endpoint = "",
//       data = null,
//       headers = {},
//       params = null,
//       hideUserId = false,
//       isFormData = false,
//       onSuccess = () => {},
//       onError = () => {},
//     }) => {
//       setLoading(true);
//       setError(null);

//       try {
//         let requestBody = data;
//         const userId = store.getState().gasAuth?.userId;

//         if (userId && !hideUserId) {
//           if (isFormData) {
//             requestBody = data instanceof FormData ? data : new FormData();
//             requestBody.append("UserId", userId);
//           } else {
//             requestBody = { UserId: userId, ...data };
//           }
//         }

//         const response = await api.request({
//           method,
//           url: endpoint,
//           data: requestBody,
//           headers: {
//             "Content-Type": isFormData
//               ? "multipart/form-data"
//               : "application/json",
//             ...headers,
//           },
//           params,
//         });

//         setData(response.data);
//         onSuccess(response.data);
//       } catch (err) {
//         const errorMessage =
//           err.response?.data?.message ||
//           err.response?.data?.error ||
//           "An unknown error occurred";

//         setError(err);
//         onError(err);
//       } finally {
//         setLoading(false);
//       }
//     },
//     []
//   );

//   return { callApi, loading, data, error };
// };

// export default useApi;
