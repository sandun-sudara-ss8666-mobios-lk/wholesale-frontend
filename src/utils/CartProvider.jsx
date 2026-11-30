import React, { createContext, useState, useContext, useEffect } from "react";
import ProductsService from "../service/product/ProductsService";
import debounce from "lodash.debounce";
import { useDispatch, useSelector } from "react-redux";
import QuotationService from "../service/quotation/QuotationService";
import { listenForLogout } from "./broadcast";
import { hasStoredAccessToken } from "@/lib/api/apiManager.js";

const CartContext = createContext();

export const CartProvider = ({ children }) => {
    const dispatch = useDispatch();
    const { user: userAllDetails } = useSelector((state) => state.user);
    const [cartProducts, setCartProducts] = useState([]);
    const [badgeCount, setBadgeCount] = useState(0);
    const [quotationBadgeCount, setQuotationBadgeCount] = useState(0);
    const [subtotal, setSubtotal] = useState(0);
    const [quotationSubtotal, setQuotationSubtotal] = useState(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const clearCartState = () => {
        setCartProducts([]);
        setBadgeCount(0);
        setSubtotal(0);
    };

    useEffect(() => {
        const previousPage = document.referrer;

        listenForLogout(() => {
            console.log("Received logout broadcast. Logging out...");

            const isCookieAccepted = localStorage.getItem("isCookieAccepted");
            localStorage.clear();

            if (isCookieAccepted) {
                localStorage.setItem("isCookieAccepted", "true");
            }
            dispatch({ type: "LOGOUT" });

            if (location.pathname.startsWith("/account")) {
                window.location.href = "/";
            } else if (location.pathname.startsWith("/checkout")) {
                if (previousPage) {
                    window.location.href = previousPage;
                } else {
                    window.location.href = "/";
                }
            } else {
                window.location.reload();
            }
        });
        return () => {};
    }, [dispatch]);

    const fetchCartDetailsImmediate = async (userId = null) => {
        const resolvedUserId = (userId !== null && userId !== undefined) ? userId : userAllDetails?.id || null;
        const useUserCart = Boolean(resolvedUserId && hasStoredAccessToken());

        try {
            setLoading(true);
            setError(null);

            const response = await ProductsService.getCartList({
                user_id: useUserCart ? resolvedUserId : null,
            });
            const cartData = response?.data;

            if (!cartData) {
                throw new Error("Invalid response format from API");
            }

            const nextCartProducts = Array.isArray(cartData)
                ? cartData[0]?.cart_product || []
                : cartData?.cart_product || [];

            setCartProducts(nextCartProducts);
            setBadgeCount(nextCartProducts.length);
            setSubtotal(
                nextCartProducts.reduce((total, item) => {
                    const price = item.productAttributeCombination?.price ?? item.product?.unit_price ?? 0;
                    return total + Number(price) * Number(item.quantity || 1);
                }, 0)
            );
        } catch (err) {
            console.error("Error fetching cart details:", err.message);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const handleCartUpdated = () => {
            fetchCartDetailsImmediate(userAllDetails?.id || null);
        };
        window.addEventListener("cart-updated", handleCartUpdated);
        return () => window.removeEventListener("cart-updated", handleCartUpdated);
    }, [userAllDetails?.id]);

    const fetchCartDetailsDebounced = debounce(fetchCartDetailsImmediate, 300);
    const fetchCartDetails = (userId = null, options = {}) => {
        if (options?.immediate) {
            fetchCartDetailsDebounced.cancel?.();
            return fetchCartDetailsImmediate(userId);
        }
        return fetchCartDetailsDebounced(userId);
    };

    const fetchQuotationCartDetails = debounce(async (userId) => {
        if (!userId || !hasStoredAccessToken()) {
            setQuotationBadgeCount(0);
            setQuotationSubtotal(0);
            return;
        }

        try {
            setLoading(true);
            setError(null);

            const response = await QuotationService.getCartList({
                user_id: userId,
            });
            const cartData = response?.data;

            if (!cartData) {
                throw new Error("Invalid response format from API");
            }

            setQuotationBadgeCount(cartData[0]?.items.length || 0);

            const nextQuotationSubtotal = (cartData[0]?.items || []).reduce((sum, product) => {
                return sum + Number(product.price || 0) * Number(product.quantity || 1);
            }, 0);
            setQuotationSubtotal(nextQuotationSubtotal);
        } catch (err) {
            console.error("Error fetching quotation cart details:", err.message);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, 300);

    useEffect(() => {
        if (userAllDetails?.id && hasStoredAccessToken()) {
            fetchCartDetails(userAllDetails.id);
            fetchQuotationCartDetails(userAllDetails.id);
            return;
        }

        fetchCartDetails(null);
        setQuotationBadgeCount(0);
        setQuotationSubtotal(0);
    }, [userAllDetails?.id]);

    const value = {
        badgeCount,
        cartProducts,
        setBadgeCount,
        quotationBadgeCount,
        setQuotationBadgeCount,
        subtotal,
        quotationSubtotal,
        loading,
        error,
        fetchCartDetails,
        clearCartState,
        fetchQuotationCartDetails,
    };

    return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => {
    return useContext(CartContext);
};