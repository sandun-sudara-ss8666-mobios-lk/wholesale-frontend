"use client";

import { ProtectedRoute } from "@/Routes/components/ProtectedRoute.jsx";
import Quotation from "@/pages/Qutation/Quotation.jsx";

export default function AccountLayout({ children }) {
  return (
    <ProtectedRoute>
      <Quotation>{children}</Quotation>
    </ProtectedRoute>
  );
}
