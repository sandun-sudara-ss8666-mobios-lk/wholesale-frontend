"use client";

import { ProtectedRoute } from "@/Routes/components/ProtectedRoute.jsx";
import { QuotationProductProvider } from "@/utils/QuotationProductProvider.jsx";
import ViewQuotationCart from "@/pages/Cart/ViewQuotationCart";

export default function Page() {
  return (
    <ProtectedRoute>
      <QuotationProductProvider>
        <ViewQuotationCart />
      </QuotationProductProvider>
    </ProtectedRoute>
  );
}
