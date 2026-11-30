"use client";

import Specifications from "@/components/product-description/Specifications.jsx";
import { useProductDetail } from "@/context/ProductDetailContext.jsx";

export default function Page() {
  const { product } = useProductDetail();
  return <Specifications product={product} />;
}
