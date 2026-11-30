"use client";

import PropTypes from "prop-types";
import { useEffect } from "react";
import { useSelector } from "react-redux";
import { useParams, usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCurrentShopSlug } from "@/utils/shopUtils";

function ProtectedRoute({ children, allowGuest = false }) {
  const router = useRouter();
  const params = useParams();
  const pathname = usePathname() || "/";
  const searchParams = useSearchParams();
  const user = useSelector((state) => state.user.user);
  const rehydrated = useSelector((state) => state._persist?.rehydrated);
  const storedShopSlug = useCurrentShopSlug();
  const shopSlug = params?.shopSlug || storedShopSlug;

  useEffect(() => {
    if (allowGuest || !rehydrated || user || !shopSlug || pathname.endsWith("/login")) {
      return;
    }

    const query = searchParams?.toString();
    const redirectPath = `${pathname}${query ? `?${query}` : ""}`;
    const loginPath = `/login?redirect=${encodeURIComponent(redirectPath)}`;
    router.replace(loginPath);
  }, [allowGuest, pathname, rehydrated, router, searchParams, shopSlug, user]);

  if (!rehydrated) {
    return null;
  }

  if (!allowGuest && !user) {
    return null;
  }

  return children;
}

ProtectedRoute.propTypes = {
  children: PropTypes.node.isRequired,
  allowGuest: PropTypes.bool,
};

export { ProtectedRoute };
