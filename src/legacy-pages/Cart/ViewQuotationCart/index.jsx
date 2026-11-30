import {lazy, useContext, useEffect, useMemo, useState} from "react";
import {useMediaQuery, useTheme} from "@mui/material";
import {useTranslation} from "react-i18next";
import {useNavigate} from "@/lib/router";
import {useSelector} from "react-redux";
import Swal from "sweetalert2";
import dayjs from "dayjs";
import getTemplateName from "../../../utils/getTemplateName.js";
import {useCurrentShopThemeId} from "../../../utils/shopUtils.js";
import {QuotationProductContext} from "../../../utils/QuotationProductProvider.jsx";
import QuotationService from "../../../service/quotation/QuotationService.js";
import {useCart} from "../../../utils/CartProvider.jsx";
import store from "@/store/store.js";
import {useThemeConfig} from "../../../context/themeHooks.js";
import ProductContainer from "../../../components/container/ProductContainer/index.jsx";

const components = {
    default: lazy(() => import("./template/ViewQuotationCart.default.jsx")),
    black: lazy(() => import("./template/ViewQuotationCart.black.jsx")),
};

const useBlackQuotationController = (enabled) => {
    const {selectedProducts, setIsAllSelected} = useContext(QuotationProductContext);
    const navigate = useNavigate();
    const {t} = useTranslation();
    const {user: userAllDetails} = useSelector((state) => state.user);
    const [selectedItems, setSelectedItems] = useState({});
    const [cartProducts, setCartProducts] = useState([]);
    const [productData, setProductData] = useState({});
    const [endDate, setEndDate] = useState(null);
    const [cartQAllProducts, setCartQAllProducts] = useState([]);
    const [fileUploadLoading, setFileUploadLoading] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const {themeConfig} = useThemeConfig();
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down("md"));
    const isSmall = useMediaQuery("(max-width: 375px)");
    const isMedium = useMediaQuery("(min-width: 376px) and (max-width: 1199px)");
    const isLarge = useMediaQuery("(min-width: 1200px) and (max-width: 1999px)");
    const isExtraLarge = useMediaQuery("(min-width: 2000px)");
    const token = store.getState()?.user?.user?.access_token;
    const {fetchQuotationCartDetails} = useCart();

    const getPageLimit = () => {
        if (isSmall || isMedium) return 4;
        if (isLarge || isExtraLarge) return 6;
        return 1;
    };

    const fetchCartDetails = async (isInitialFetch = false) => {
        if (!enabled || !userAllDetails?.id) return;
        try {
            setLoading(true);
            setError(null);
            const response = await QuotationService.getCartList({user_id: userAllDetails.id});
            const vendorGroups = response?.data?.[0]?.vendorGroups || [];
            const quotationUserProductsGroups = response?.data?.[0]?.items || [];
            setCartProducts(vendorGroups);
            setCartQAllProducts(quotationUserProductsGroups);
            if (isInitialFetch) {
                const initialSelectedItems = {};
                vendorGroups.forEach((group) => {
                    group.items.forEach((item) => {
                        if (!item.product.is_deleted) initialSelectedItems[item.id] = true;
                    });
                });
                setSelectedItems(initialSelectedItems);
                setIsAllSelected(true);
            }
        } catch (err) {
            console.error("Error fetching cart details:", err.message);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleSelectProduct = (productId) => {
        setSelectedItems((prev) => ({...prev, [productId]: !prev[productId]}));
    };

    const handleRemoveProduct = async (productId) => {
        try {
            await QuotationService.removeProductFromCart({user_id: userAllDetails?.id, product_id: productId});
            await fetchCartDetails();
        } catch (err) {
            console.error("Error removing product from cart:", err.message);
        }
    };

    const handleVendorSelect = (vendorId, products) => {
        const activeProducts = products.filter((item) => !item.product.is_deleted);
        const isAllSelectedForVendor = activeProducts.every((item) => selectedItems[item.id]);
        const updatedSelectedItems = {...selectedItems};
        activeProducts.forEach((item) => {
            if (isAllSelectedForVendor) delete updatedSelectedItems[item.id];
            else updatedSelectedItems[item.id] = true;
        });
        setSelectedItems(updatedSelectedItems);
    };

    const handleSelectAll = () => {
        const allActiveProducts = cartProducts.flatMap((group) => group.items).filter((item) => !item.product.is_deleted);
        const allSelected = allActiveProducts.every((item) => selectedItems[item.id]);
        const updatedSelectedItems = {};
        cartProducts.forEach((group) => {
            group.items.forEach((item) => {
                if (!allSelected && !item.product.is_deleted) updatedSelectedItems[item.id] = true;
            });
        });
        setSelectedItems(allSelected ? {} : updatedSelectedItems);
    };

    const handleCommentChange = (productId, comment) => {
        setProductData((prev) => ({...prev, [productId]: {...prev[productId], comments: comment}}));
    };

    const copyReplyData = (fromProductId, toProductIds) => {
        const sourceData = productData[fromProductId];
        if (!sourceData) return;
        setProductData((prev) => {
            const updated = {...prev};
            toProductIds.forEach((id) => {
                updated[id] = {...updated[id], comments: sourceData.comments, files: [...(sourceData.files || [])]};
            });
            return updated;
        });
    };

    const uploadFileToServer = async (file) => {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("type", "quatation-document");
        try {
            return await QuotationService.uploadDocument(formData, userAllDetails?.id);
        } catch (err) {
            console.error("Error uploading file:", err.message);
            return null;
        }
    };

    const handleFileUpload = async (productId, files = []) => {
        try {
            setFileUploadLoading(true);
            if (!Array.isArray(files)) return;
            const uploadedFilenames = [];
            for (const file of files) {
                const filename = await uploadFileToServer(file);
                if (filename) uploadedFilenames.push(filename);
            }
            setProductData((prev) => ({
                ...prev,
                [productId]: {...prev[productId], files: [...(prev[productId]?.files || []), ...uploadedFilenames]},
            }));
        } finally {
            setFileUploadLoading(false);
        }
    };

    const handleFileRemove = (productId, fileIndex) => {
        setProductData((prev) => {
            const updatedFiles = [...(prev[productId]?.files || [])];
            updatedFiles.splice(fileIndex, 1);
            return {...prev, [productId]: {...prev[productId], files: updatedFiles}};
        });
    };

    const handleCheckout = async () => {
        const allProductsDeleted = cartProducts.length > 0 && cartProducts.every((group) => group.items.every((item) => item.product.is_deleted));
        const Toast = Swal.mixin({
            toast: true,
            position: "top-end",
            showConfirmButton: false,
            timer: 3000,
            timerProgressBar: true,
            didOpen: (toast) => {
                toast.onmouseenter = Swal.stopTimer;
                toast.onmouseleave = Swal.resumeTimer;
            },
        });

        if (!endDate) {
            Toast.fire({icon: "warning", title: "End date is required", text: "Please select an end date before submitting your quotation."});
            return;
        }
        if (allProductsDeleted) {
            Toast.fire({icon: "error", title: "Cannot Submit Quotation", text: "Requested products are deleted by Vendor"});
            return;
        }

        const checkoutData = cartProducts
            .map((vendorGroup) => {
                const selectedVendorProducts = vendorGroup.items
                    .filter((item) => selectedItems[item.id])
                    .map((item) => ({
                        product_id: item.product.id,
                        ...(item?.productAttributeCombination ? {variation_id: item.productAttributeCombination.id} : {}),
                        qty: item.quantity,
                        comment: productData[item.product.id]?.comments || "",
                        documents: productData[item.product.id]?.files || [],
                    }));
                if (selectedVendorProducts.length === 0) return null;
                return {vendor_id: vendorGroup.vendor.id, product: selectedVendorProducts};
            })
            .filter(Boolean);

        if (checkoutData.length === 0) {
            Toast.fire({icon: "warning", title: "No products selected", text: "Please select at least one product before proceeding to checkout."});
            return;
        }

        try {
            const response = await QuotationService.requestQuotation({
                user_id: userAllDetails?.id,
                vendorList: checkoutData,
                end_date: dayjs(endDate).format("YYYY-MM-DD"),
            });
            if (response?.status === 201) {
                Toast.fire({icon: "success", title: "Request Quotation sent successfully!"});
                navigate("/");
                fetchQuotationCartDetails(userAllDetails?.id);
            } else {
                Toast.fire({icon: "error", title: "Request Quotation failed!"});
            }
        } catch (err) {
            console.error("Error during checkout:", err);
            Toast.fire({icon: "error", title: "An error occurred while processing your request."});
        }
    };

    useEffect(() => {
        if (userAllDetails?.id) fetchCartDetails(true);
    }, [enabled, userAllDetails?.id]);

    useEffect(() => {
        if (!enabled) return undefined;
        const handler = () => fetchCartDetails(true);
        window.addEventListener("quotation-updated", handler);
        return () => window.removeEventListener("quotation-updated", handler);
    }, [enabled, userAllDetails?.id]);

    useEffect(() => {
        if (!enabled) return;
        setIsAllSelected(selectedProducts.length > 0 && selectedProducts.length === cartProducts.length);
    }, [enabled, selectedProducts, cartProducts]);

    const renderRecommendedProducts = () =>
        token && token !== "undefined" ? (
            <ProductContainer
                title="RECOMMENDED PRODUCTS"
                type="NEW_ARRIVALS"
                limit={getPageLimit()}
                smallMedium={6}
                medium={3}
                large={2}
                extraLarge={2}
                viewAllLink={`/view-all/${"NEW_ARRIVALS"}`}
            />
        ) : null;

    return useMemo(() => ({
        cartProducts,
        cartQAllProducts,
        selectedItems,
        selectedProducts,
        productData,
        endDate,
        fileUploadLoading,
        loading,
        error,
        token,
        themeConfig,
        userAllDetails,
        isMobile,
        t,
        onSelectAll: handleSelectAll,
        onSelectProduct: handleSelectProduct,
        onRemoveProduct: handleRemoveProduct,
        onVendorSelect: handleVendorSelect,
        onCommentChange: handleCommentChange,
        onFileUpload: handleFileUpload,
        onFileRemove: handleFileRemove,
        onCopyReplyData: copyReplyData,
        onCheckout: handleCheckout,
        setEndDate,
        setCartProducts,
        setCartQAllProducts,
        renderRecommendedProducts,
    }), [cartProducts, cartQAllProducts, selectedItems, selectedProducts, productData, endDate, fileUploadLoading, loading, error, token, themeConfig, userAllDetails, isMobile, t]);
};

const ViewQuotationCart = (props) => {
    const templateId = useCurrentShopThemeId();
    const templateName = getTemplateName(templateId);
    const SelectedComponent = components[templateName] || components.default;
    const blackControllerProps = useBlackQuotationController(templateName === "black");

    return SelectedComponent ? <SelectedComponent {...props} {...blackControllerProps}/> : null;
};

export default ViewQuotationCart;
