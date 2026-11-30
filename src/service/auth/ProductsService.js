import { listProducts, readProduct } from "../product/storefrontCatalog.js";
import {post, get} from "@/lib/api/apiManager.js";

class ProductsService {
    static async getProductsList(options) { return { data: await listProducts(options) }; }
    static async getProduct(options) { return { data: await readProduct(options) }; }

    static async getProductImage({imageName, type = "profile"}) {
        try {
            const response = await get({
                path: `/media/${imageName}?type=${type}`,
            });

            return response.url || response;
        } catch (error) {
            console.error("Error fetching image:", error);
            throw error;
        }
    }

}

export default ProductsService;