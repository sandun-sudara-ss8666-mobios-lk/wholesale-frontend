"use client";

import { ProductProvider } from "@/utils/ProductProvider.jsx";
import ViewCart from "@/pages/Cart/ViewCart";

export default function Page() {
  return (
    <ProductProvider>
      <ViewCart />
    </ProductProvider>
  );
}
