import { post } from "@/lib/api/apiManager.js";
import axios from "axios";
import { getCurrentVendorId } from "../../utils/shopUtils.js";
const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_BASE_URL, // Uses VITE_BASE_URL from the .env file
  headers: {
    "Content-Type": "application/json", // Optional: Set default headers
  },
});

class AuthService {

  static async getVendorIdBySlug(slug) {
    const requestBody = {
      slug: slug,
    };

    try {
      const response = await post({
        path: "/vendor/view-by-slug",
        requestBody: requestBody,
        auth: false,
      });
      console.log("Vendor by slug response:", response);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  static async getUserLogin({ email, password }) {
    const response = await post({
      path: "/Auth/user/login",
      requestBody: {
        email: email,
        password: password,
      },
      auth: false,
    });
    return response;
  }

  static async getVendorBanner(params = {}) {
    const targetVendorId = params?.vendor_id || params?.vendorId || getCurrentVendorId();

    if (!targetVendorId) {
      console.log("No vendor ID available for banner fetch");
      return { data: { data: [] } }; // Return empty data structure
    }

    const requestBody = {
      is_active: params?.is_active ?? true,
      vendor_id: parseInt(targetVendorId),
      page: params?.page || 1,
      limit: params?.limit || 10
    };

    // eslint-disable-next-line no-useless-catch
    try {
      const response = await post({
        path: "/shop-banner/list",
        requestBody: requestBody,
        auth: false,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  }
}
export default AuthService;

//   import { post } from "@/lib/api/apiManager.js";

// class CouponService {
//   static async getCoupons({ instituteBranchId }) {
//     const response = await post({
//       path: "/coupons/get",
//       requestBody: {
//         InstituteBranchId: instituteBranchId,
//       },
//     });
//     return response;
//   }

//   static async validateCoupon({ couponCode, patientId }) {
//     const response = await post({
//       path: "/coupons/check-validity",
//       requestBody: {
//         PatientId: patientId,
//         CouponCode: couponCode,
//       },
//     });
//     return response;
//   }

//   static async saveCoupon({
//     id = 0,
//     code,
//     name,
//     companyId,
//     patientId,
//     validFrom,
//     validTo,
//     value,
//     type,
//     count,
//     instituteBranchId,
//     userId,
//     beneficiaryType,
//     usage,
//   }) {
//     const response = await post({
//       path: "/coupons/save",
//       requestBody: {
//         Id: id,
//         Code: code,
//         Name: name,
//         CompanyId: companyId,
//         PatientId: patientId,
//         ValidFrom: validFrom,
//         ValidTo: validTo,
//         Value: value,
//         Type: type,
//         Count: count === "" ? null : count,
//         InstituteBranchId: instituteBranchId,
//         UserSaved: userId,
//         BeneficiaryType: beneficiaryType,
//         Usage: usage,
//       },
//     });
//     return response;
//   }
// }
// export default CouponService;
