# Next.js App Router Migration Checklist

## Status

- Migration target: `next-app`
- Framework: Next.js `14.2.35` with App Router
- Original React + Vite app: left in place at the repository root
- React Router dependency: not used by the migrated Next app
- Vite env usage: converted from `import.meta.env.VITE_*` to `process.env.NEXT_PUBLIC_*`

## Key Compatibility Work

- Preserved the existing provider stack through `src/app/providers.jsx`:
  Redux `Provider`, `PersistGate`, theme provider, loading provider, cart provider, i18n provider, `AppInitializer`, and cookie consent.
- Moved reserved Next paths out of conflict:
  legacy React pages live in `src/legacy-pages`, with `@/pages/*` aliased to that folder for compatibility.
- Replaced React Router imports with `src/lib/router.jsx`, a Next-backed compatibility layer for `Link`, `useNavigate`, `useLocation`, `useParams`, `Navigate`, and related usage.
- Moved runtime infrastructure into Next-friendly locations:
  `src/store/store.js` and `src/lib/api/apiManager.js`.
- Converted Vite public env keys into:
  `NEXT_PUBLIC_BASE_URL`, `NEXT_PUBLIC_VENDOR_URL`, and `NEXT_PUBLIC_CURRENCY`.
- Guarded browser-only access where it affected SSR/build safety.
- Preserved shop slug initialization, theme/vendor loading, protected-route redirects, token refresh behavior, cart/quotation providers, product detail tabs, and dynamic page fallback.

## Route Checklist

All original route surfaces have App Router equivalents under `src/app`.

| Status | Route |
| --- | --- |
| Done | `/` |
| Done | `/error` |
| Done | `/[shopSlug]` |
| Done | `/[shopSlug]/home` |
| Done | `/[shopSlug]/login` |
| Done | `/[shopSlug]/signup` |
| Done | `/[shopSlug]/otp-verification` |
| Done | `/[shopSlug]/email-verification` |
| Done | `/[shopSlug]/forgot-password` |
| Done | `/[shopSlug]/reset-password` |
| Done | `/[shopSlug]/view-all/[type]` |
| Done | `/[shopSlug]/view-services/[product_type]` |
| Done | `/[shopSlug]/compaire-products` |
| Done | `/[shopSlug]/search-products/[categoryId]/[categorySlug]` |
| Done | `/[shopSlug]/categories/[categorySlug]/[categoryId]` |
| Done | `/[shopSlug]/categories/[categorySlug]/[categoryId]/[subSlug]/[subId]` |
| Done | `/[shopSlug]/categories/[categorySlug]/[categoryId]/[subSlug]/[subId]/[subSubSlug]/[subSubId]` |
| Done | `/[shopSlug]/categories/[categorySlug]/[categoryId]/[subSlug]/[subId]/[subSubSlug]/[subSubId]/[subSubSubSlug]/[subSubSubId]` |
| Done | `/[shopSlug]/all-vendors` |
| Done | `/[shopSlug]/new-arrival` |
| Done | `/[shopSlug]/about-us` |
| Done | `/[shopSlug]/contact` |
| Done | `/[shopSlug]/faq` |
| Done | `/[shopSlug]/privacy-and-cookie-policy` |
| Done | `/[shopSlug]/terms-and-conditions` |
| Done | `/[shopSlug]/news` |
| Done | `/[shopSlug]/announcements` |
| Done | `/[shopSlug]/products/[productSlug]/[productId]` |
| Done | `/[shopSlug]/products/[productSlug]/[productId]/customer-reviews` |
| Done | `/[shopSlug]/products/[productSlug]/[productId]/specifications` |
| Done | `/[shopSlug]/vendors/[vendorId]` |
| Done | `/[shopSlug]/vendor/preview/[vendorId]` |
| Done | `/[shopSlug]/vendors/[vendorId]/search-products/[categoryId]/[categorySlug]` |
| Done | `/[shopSlug]/vendors/about-us/[vendorId]` |
| Done | `/[shopSlug]/vendors/contact-us/[vendorId]` |
| Done | `/[shopSlug]/vendors/branch-networks/[vendorId]` |
| Done | `/[shopSlug]/view-cart` |
| Done | `/[shopSlug]/view-quotation-cart` |
| Done | `/[shopSlug]/checkout` |
| Done | `/[shopSlug]/confirmation` |
| Done | `/[shopSlug]/address` |
| Done | `/[shopSlug]/account` |
| Done | `/[shopSlug]/account/view-order/[order_id]` |
| Done | `/[shopSlug]/account/track-order` |
| Done | `/[shopSlug]/account/my-orders` |
| Done | `/[shopSlug]/account/messaging-center` |
| Done | `/[shopSlug]/account/my-quotation` |
| Done | `/[shopSlug]/account/view-quotation/[quotation_id]` |
| Done | `/[shopSlug]/account/favourite` |
| Done | `/[shopSlug]/account/help-center` |
| Done | `/[shopSlug]/account/address` |
| Done | `/[shopSlug]/account/payments` |
| Done | `/[shopSlug]/[...dynamicPage]` |

## Validation

- `npm install`: passed.
- `npm run lint`: passed with warnings only.
- `npm run build`: passed with warnings only.
- `npm run dev -- --hostname 127.0.0.1 --port 3100`: passed; root route returned HTTP `200`.
- `npm start -- --hostname 127.0.0.1 --port 3101`: passed after a fresh production build; root route returned HTTP `200`.
- `rg "react-router-dom|import\.meta\.env" src package.json`: no matches in the Next app.

## Remaining Warnings

The migrated app still reports warnings inherited from the legacy codebase:

- `react-hooks/exhaustive-deps` dependency warnings.
- `@next/next/no-img-element` warnings for existing `<img>` usage.
- A few `jsx-a11y/alt-text` warnings on existing image markup.

These do not block lint or production build. They were intentionally left as follow-up cleanup so the migration stayed behavior-preserving instead of becoming a broad refactor.

## Operational Notes

- Running `next dev` writes development artifacts into `.next`. Run `npm run build` again before `npm start`.
- Backend-dependent pages still require a valid shop slug, API availability, and user credentials for full manual QA.
- The current live local dev URL is `http://127.0.0.1:3100`.
