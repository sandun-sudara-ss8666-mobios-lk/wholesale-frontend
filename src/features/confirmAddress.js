import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  orderData: null,
  shippingData: null,
  confimationShippingData: null,
  //   shippingFormData: null,
};

const confirmAddress = createSlice({
  name: "confirmAddress",
  initialState,
  reducers: {
    setShippingData(state, action) {
      state.shippingData = action.payload;
      state.confimationShippingData = action.payload;
    },
    clearBuyNowData(state) {
      state.orderData = null;
      state.shippingData = null;
    },
  },
});

export const { setOrderData, setShippingData,setShippingFormData, clearBuyNowData } = confirmAddress.actions;
export default confirmAddress.reducer;
