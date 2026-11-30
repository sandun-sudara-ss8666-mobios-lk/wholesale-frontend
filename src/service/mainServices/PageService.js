import { getCurrentVendorId } from "../../utils/shopUtils.js";
import { post } from "@/lib/api/apiManager.js";

class PageService {
    static async getPageContent({ slug, vendorId }) {
        const targetVendorId = vendorId || getCurrentVendorId();

        try {
            const response = await post({
                path: "/template-page/view",
                requestBody: {
                    path: slug,
                    vendor_id: targetVendorId,
                },
                auth: false,
            });

            // Normalize response payload: could be response.data.data, response.data, or response
            const data = response?.data?.data !== undefined ? response?.data?.data : response?.data;
            return data;
        } catch (error) {
            const errorMessage =
                error?.response?.data?.message ||
                error?.message ||
                "Failed to fetch template page";

            if (
                error?.status === 404 ||
                error?.response?.status === 404 ||
                errorMessage?.toLowerCase().includes("vendor")
            ) {
                return {
                    components: null,
                    message: "Template page not found, using default",
                };
            }

            console.error(`PageService fetch error for path '${slug}':`, errorMessage);
            return null;
        }
    }
}

export default PageService;
