"use client";

import { ProtectedRoute } from "@/Routes/components/ProtectedRoute.jsx";
import Address from "@/pages/Qutation/Address.jsx";

export default function Page() {
  return (
    <ProtectedRoute>
      <Address />
    </ProtectedRoute>
  );
}
