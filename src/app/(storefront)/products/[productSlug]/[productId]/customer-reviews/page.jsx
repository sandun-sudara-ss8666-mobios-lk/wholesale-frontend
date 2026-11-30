"use client";

import CustomerReview from "@/components/product-description/CustomerReview.jsx";
import { useProductDetail } from "@/context/ProductDetailContext.jsx";

export default function Page() {
  const { reviews } = useProductDetail();
  return <CustomerReview reviews={reviews} />;
}
