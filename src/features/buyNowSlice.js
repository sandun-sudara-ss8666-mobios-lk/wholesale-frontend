import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  orderData: null,
  shippingData: null,
  shippingFormData: null,
  confimationShippingData : null
};

const buyNowSlice = createSlice({
  name: 'buyNow',
  initialState,
  reducers: {
    setOrderData(state, action) {
      state.orderData = action.payload;
    },
    setShippingData(state, action) {
      state.shippingData = action.payload;
      state.confimationShippingData = action.payload;
    },
    setShippingFormData(state, action){
      state.shippingFormData = action.payload;
    },
    clearBuyNowData(state) {
      state.orderData = null;
      state.shippingData = null;
    },
  },
});

export const { setOrderData, setShippingData,setShippingFormData, clearBuyNowData } = buyNowSlice.actions;
export default buyNowSlice.reducer;
