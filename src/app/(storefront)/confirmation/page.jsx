"use client";

import { ProtectedRoute } from "@/Routes/components/ProtectedRoute.jsx";
import Confirmation from "@/pages/Customer/ItemPurchase.jsx/Confirmation.jsx";

export default function Page() {
  return (
    <ProtectedRoute allowGuest>
      <Confirmation />
    </ProtectedRoute>
  );
}
