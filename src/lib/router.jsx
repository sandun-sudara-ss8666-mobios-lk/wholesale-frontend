"use client";

import NextLink from "next/link";
import { forwardRef, useCallback, useEffect, useMemo, useState } from "react";
import {
  useParams as useNextParams,
  usePathname,
  useRouter as useNextRouter,
  useSearchParams,
} from "next/navigation";
import { useStorefrontData } from "@/context/StorefrontDataContext.jsx";

const STATE_PREFIX = "next-router-state:";

const canUseStorage = () => typeof window !== "undefined" && window.sessionStorage;

const normalizeTarget = (target, currentPath = "/") => {
  if (typeof target !== "string") {
    return "/";
  }

  if (!target) {
    return currentPath || "/";
  }

  if (/^[a-z][a-z0-9+.-]*:/i.test(target) || target.startsWith("//") || target.startsWith("#")) {
    return target;
  }

  if (target.startsWith("/")) {
    return target;
  }

  if (typeof window === "undefined") {
    return target;
  }

  if (target.startsWith("?")) {
    return `${currentPath || "/"}${target}`;
  }

  const [shopSegment] = (currentPath || "/").split("/").filter(Boolean);
  const basePath = shopSegment ? `/${shopSegment}/` : "/";
  const url = new URL(target, `${window.location.origin}${basePath}`);
  return `${url.pathname}${url.search}${url.hash}`;
};

const stateKey = (target) => `${STATE_PREFIX}${target}`;

const writeNavigationState = (target, state) => {
  if (!canUseStorage()) {
    return;
  }

  try {
    if (state === undefined || state === null) {
      window.sessionStorage.removeItem(stateKey(target));
      return;
    }

    window.sessionStorage.setItem(stateKey(target), JSON.stringify(state));
  } catch {
    // Ignore non-critical state persistence failures.
  }
};

const readNavigationState = (target) => {
  if (!canUseStorage()) {
    return null;
  }

  try {
    const raw = window.sessionStorage.getItem(stateKey(target));
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export function useRouter() {
  return useNextRouter();
}

export function useNavigate() {
  const router = useNextRouter();
  const pathname = usePathname() || "/";

  return useCallback(
    (target, options = {}) => {
      if (typeof target === "number") {
        if (target < 0) {
          router.back();
        }
        return;
      }

      const nextTarget = normalizeTarget(target, pathname);
      writeNavigationState(nextTarget, options?.state);

      if (options?.replace) {
        router.replace(nextTarget);
      } else {
        router.push(nextTarget);
      }
    },
    [pathname, router]
  );
}

export function useLocation() {
  const pathname = usePathname() || "/";
  const searchParams = useSearchParams();
  const search = searchParams?.toString() ? `?${searchParams.toString()}` : "";
  const [state, setState] = useState(() => readNavigationState(`${pathname}${search}`));

  useEffect(() => {
    setState(readNavigationState(`${pathname}${search}`));
  }, [pathname, search]);

  return useMemo(
    () => ({
      pathname,
      search,
      hash: typeof window !== "undefined" ? window.location.hash : "",
      state,
      key: `${pathname}${search}`,
    }),
    [pathname, search, state]
  );
}

export function useParams() {
  return useNextParams();
}

export function useOutletContext() {
  return useStorefrontData();
}

export function Navigate({ to, replace = false, state }) {
  const navigate = useNavigate();

  useEffect(() => {
    navigate(to, { replace, state });
  }, [navigate, replace, state, to]);

  return null;
}

export function Outlet() {
  return null;
}

const Link = forwardRef(function Link(
  { to, href, state, replace, onClick, children, ...props },
  ref
) {
  const location = useLocation();
  const target = href || to || "#";
  const normalizedTarget = normalizeTarget(target, location.pathname);

  const handleClick = (event) => {
    writeNavigationState(normalizedTarget, state);
    onClick?.(event);
  };

  return (
    <NextLink
      ref={ref}
      href={normalizedTarget}
      replace={replace}
      onClick={handleClick}
      {...props}
    >
      {children}
    </NextLink>
  );
});

export { Link };
