"use client";

import { useEffect } from "react";
import { installImageFallback } from "@/utils/installImageFallback";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v14-appRouter";
import { Provider } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";
import { I18nextProvider } from "react-i18next";

import store, { persistor } from "@/store/store";
import i18n from "@/i18n";

import { CartProvider } from "@/utils/CartProvider";
import { ThemeConfigProvider } from "@/context/ThemeContext";
import { LoadingProvider } from "@/context/LoadingContext";
import CookieConsent from "@/components/cookie";
import AppInitializer from "@/components/AppInitializer/AppInitializer";

export default function Providers({ children }) {
  useEffect(installImageFallback, []);

  return (
    <AppRouterCacheProvider>
      <Provider store={store}>
        <PersistGate loading={null} persistor={persistor}>
          <ThemeConfigProvider>
            <LoadingProvider>
              <CartProvider>
                <I18nextProvider i18n={i18n}>
                  <AppInitializer>{children}</AppInitializer>

                  <CookieConsent />
                </I18nextProvider>
              </CartProvider>
            </LoadingProvider>
          </ThemeConfigProvider>
        </PersistGate>
      </Provider>
    </AppRouterCacheProvider>
  );
}
