"use client";

import { ProtectedRoute } from "@/Routes/components/ProtectedRoute.jsx";
import Checkout from "@/pages/Customer/ItemPurchase.jsx/Checkout.jsx";

export default function Page() {
  return (
    <ProtectedRoute allowGuest>
      <Checkout />
    </ProtectedRoute>
  );
}
