"use client";

import ProductDescription from "@/components/product-description/ProductDescription.jsx";
import { useProductDetail } from "@/context/ProductDetailContext.jsx";

export default function Page() {
  const { product } = useProductDetail();
  return <ProductDescription product={product} />;
}
