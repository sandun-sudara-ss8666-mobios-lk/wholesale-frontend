"use client";

import Home from "@/pages/Customer/Home";

/**
 * Root route "/" — serves the shop home page.
 * CustomerLayout is provided by (storefront)/layout.jsx which wraps this route.
 * The shop slug is extracted from the subdomain by AppInitializer inside CustomerLayout.
 */
export default function Page() {
  return <Home />;
}
