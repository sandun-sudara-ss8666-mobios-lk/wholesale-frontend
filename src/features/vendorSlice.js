import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    vendorData: null,
};

const vendorSlice = createSlice({
    name: "vendor",
    initialState,
    reducers: {
        setVendorData: (state, action) => {
            return {
                vendorData: action.payload,
            };
        },
        clearVendorData: () => ({
            vendorData: null,
        }),
    },
    extraReducers: (builder) => {
        builder.addCase("persist/REHYDRATE", (state, action) => {
            if (action.payload?.vendor) {
                const { bankDetails, ...cleanVendor } = action.payload.vendor;
                return cleanVendor;
            }
            return state;
        });
    },
});

export const { setVendorData, clearVendorData } = vendorSlice.actions;
export default vendorSlice.reducer;



