import { shopStorageKey } from "../utils/storefrontLocation.js";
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

const persistConfig = {
  key: shopStorageKey("root"),
  storage,
  blacklist: ["search"],
  transforms: [shopRuntimeCacheTransform, vendorCleanTransform],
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
