"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import ErrorPage from "@/components/error";

function ErrorContent() {
  const searchParams = useSearchParams();
  const unavailable = searchParams.get("reason") === "shop-unavailable";
  return <ErrorPage message={unavailable ? "This shop is currently unavailable." : undefined} useDefaultImage={unavailable} />;
}

export default function Page() {
  return <Suspense fallback={null}><ErrorContent /></Suspense>;
}
