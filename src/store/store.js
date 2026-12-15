import { combineReducers, configureStore } from "@reduxjs/toolkit";
import { createTransform, persistReducer, persistStore } from "redux-persist";
import createWebStorage from "redux-persist/lib/storage/createWebStorage";

const createNoopStorage = () => ({
  getItem(_key) {
    return Promise.resolve(null);
  },
  setItem(_key, value) {
    return Promise.resolve(value);
  },
  removeItem(_key) {
    return Promise.resolve();
  },
});

const storage =
  typeof window !== "undefined"
    ? createWebStorage("local")
    : createNoopStorage();

// import authReducer from 'src/reducers/Auth.reducer';
import userReducer from "../features/userSlice";
import vendorReducer from "../features/vendorSlice";
import buyNowReducer from "../features/buyNowSlice";
import checkoutReducer from "../features/checkoutSlice";
import searchReducer from "../features/searchSlice";
import confimAddress from "../features/confirmAddress";
import shopReducer from "../features/shopSlice";

const shopRuntimeCacheTransform = createTransform(
  (inboundState) => ({
    ...inboundState,
    themeLoadedForVendorId: null,
    cachedThemeConfig: null,
    homeLoadedForVendorId: null,
    cachedHomeData: null,
  }),
  (outboundState) => outboundState,
  { whitelist: ["shop"] }
);

const vendorCleanTransform = createTransform(
  (inboundState) => {
    if (!inboundState) return inboundState;
    const { bankDetails, ...rest } = inboundState;
    return rest;
  },
  (outboundState) => {
    if (!outboundState) return outboundState;
    const { bankDetails, ...rest } = outboundState;
    return rest;
  },
  { whitelist: ["vendor"] }
);

// Keep a guest receipt available after refresh without retaining its addresses or authorization.
function stripGuestCheckoutDetails(state) {
  if (!state) return state;
  const next = { ...state };
  for (const key of ["shippingData", "confimationShippingData"]) {
    const order = state[key];
    if (!order?.is_guest_account && !order?.guest_token) continue;
    const { guest_token, billing, shipping, ...receipt } = order;
    next[key] = { ...receipt, shipping: {
      contact_name: shipping?.contact_name, email: shipping?.email, contact_phone: shipping?.contact_phone,
    } };
  }
  return next;
}

const guestReceiptTransform = createTransform(stripGuestCheckoutDetails, stripGuestCheckoutDetails, {
  whitelist: ["buyNow", "confirmAddress"],
});

const persistConfig = {
  key: "root",
  storage,
  blacklist: ["search"],
  transforms: [guestReceiptTransform, shopRuntimeCacheTransform, vendorCleanTransform],
};


const rootReducer = combineReducers({
  user: userReducer,
  vendor: vendorReducer,
  buyNow: buyNowReducer,
  checkout: checkoutReducer,
  search: searchReducer,
  confirmAddress: confimAddress,
  shop: shopReducer,
});

const persistedReducer = persistReducer(persistConfig, rootReducer);

const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

export const persistor = persistStore(store);

export default store;
