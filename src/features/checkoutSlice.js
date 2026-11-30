// features/checkout/checkoutSlice.js
import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    selectedItems: [],
    subtotal: 0,
    savings: 0,
    tax: 0,
    shippingCost: 0,
    processingFee: 0,
    isProcessingFee: false,
    total: 0,
    checkoutSource: null,
    checkout_source: null,
};

const checkoutSlice = createSlice({
    name: "checkout",
    initialState,
    reducers: {
        setCheckoutData: (state, action) => {
            return { ...state, ...action.payload };
        },
        clearCheckoutData: () => ({ ...initialState, selectedItems: [] }),
    },
});

export const { setCheckoutData, clearCheckoutData } = checkoutSlice.actions;
export default checkoutSlice.reducer;
