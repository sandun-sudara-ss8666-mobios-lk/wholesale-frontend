import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    shopSlug: "tech-mart", // Default value, will be updated based on URL
    shopData: null,
    vendorId: null,
    shopThemeId: 1,
    themeLoadedForVendorId: null,
    cachedThemeConfig: null,
    homeLoadedForVendorId: null,
    cachedHomeData: null,
    promotionSettings: null,
    isPromotionActive: false,
    whatsAppFloatingSettings: null,
    isWhatsAppActive: false,
};

const shopSlice = createSlice({
    name: "shop",
    initialState,
    reducers: {
        setShopSlug: (state, action) => {
            if (state.shopSlug !== action.payload) {
                state.shopData = null;
                state.vendorId = null;
                state.shopThemeId = 1;
                state.themeLoadedForVendorId = null;
                state.cachedThemeConfig = null;
                state.homeLoadedForVendorId = null;
                state.cachedHomeData = null;
                state.promotionSettings = null;
                state.isPromotionActive = false;
                state.whatsAppFloatingSettings = null;
                state.isWhatsAppActive = false;
            }
            state.shopSlug = action.payload;
        },
        setShopData: (state, action) => {
            state.shopData = action.payload;
        },
        setVendorId: (state, action) => {
            state.vendorId = action.payload;
        },
        setShopThemeId: (state, action) => {
            state.shopThemeId = action.payload;
        },
        setShopThemeCache: (state, action) => {
            state.themeLoadedForVendorId = action.payload.vendorId;
            state.shopThemeId = action.payload.themeId;
            state.cachedThemeConfig = action.payload.themeConfig;
            if (action.payload.promotionSettings !== undefined) {
                state.promotionSettings = action.payload.promotionSettings;
                state.isPromotionActive = Boolean(
                    action.payload.promotionSettings?.is_active === true ||
                    action.payload.promotionSettings?.is_active === "true" ||
                    action.payload.promotionSettings?.is_active === "Y" ||
                    action.payload.promotionSettings?.is_active === 1
                );
            }
            if (action.payload.whatsAppFloatingSettings !== undefined) {
                state.whatsAppFloatingSettings = action.payload.whatsAppFloatingSettings;
                state.isWhatsAppActive = Boolean(
                    action.payload.whatsAppFloatingSettings?.is_active === true ||
                    action.payload.whatsAppFloatingSettings?.is_active === "true" ||
                    action.payload.whatsAppFloatingSettings?.is_active === "Y" ||
                    action.payload.whatsAppFloatingSettings?.is_active === 1
                );
            }
        },
        setPromotionSettings: (state, action) => {
            state.promotionSettings = action.payload;
            state.isPromotionActive = Boolean(
                action.payload?.is_active === true ||
                action.payload?.is_active === "true" ||
                action.payload?.is_active === "Y" ||
                action.payload?.is_active === 1
            );
        },
        setWhatsAppFloatingSettings: (state, action) => {
            state.whatsAppFloatingSettings = action.payload;
            state.isWhatsAppActive = Boolean(
                action.payload?.is_active === true ||
                action.payload?.is_active === "true" ||
                action.payload?.is_active === "Y" ||
                action.payload?.is_active === 1
            );
        },
        setShopHomeCache: (state, action) => {
            state.homeLoadedForVendorId = action.payload.vendorId;
            state.cachedHomeData = action.payload.homeData;
        },
        clearShopData: (state) => {
            state.shopSlug = "tech-mart";
            state.shopData = null;
            state.vendorId = null;
            state.shopThemeId = 1;
            state.themeLoadedForVendorId = null;
            state.cachedThemeConfig = null;
            state.homeLoadedForVendorId = null;
            state.cachedHomeData = null;
            state.promotionSettings = null;
            state.isPromotionActive = false;
            state.whatsAppFloatingSettings = null;
            state.isWhatsAppActive = false;
        },
    },
});

export const {
    setShopSlug,
    setShopData,
    setVendorId,
    setShopThemeId,
    setShopThemeCache,
    setPromotionSettings,
    setWhatsAppFloatingSettings,
    setShopHomeCache,
    clearShopData,
} = shopSlice.actions;
export default shopSlice.reducer;


