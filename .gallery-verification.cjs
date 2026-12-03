const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const http = require("node:http");
const { execFile } = require("node:child_process");
const { promisify } = require("node:util");
const { transformSync } = require("next/dist/build/swc");
const modules = {
  mediaUtils: "src/utils/mediaUtils.js",
  installImageFallback: "src/utils/installImageFallback.js",
  discount: "src/utils/discount.js",
  productDetailPricing: "src/utils/productDetailPricing.js",
  getTemplateName: "src/utils/getTemplateName.js",
  ImageZoom: "src/components/image-zoom/ImageZoom.jsx",
  ProductImages: "src/components/product_images/ProductImages.jsx",
  ProductContainer: "src/components/container/ProductContainer/index.jsx",
  "ViewProduct.black": "src/legacy-pages/Product/ViewProduct/template/ViewProduct.black.jsx",
  ViewProduct: "src/legacy-pages/Product/ViewProduct/index.jsx",
};
const compiled = Object.fromEntries(Object.entries(modules).map(([key, filename]) => [
  key, transformSync(fs.readFileSync(filename, "utf8"), {
    filename, jsc: { parser: { syntax: "ecmascript", jsx: filename.endsWith(".jsx") } }, module: { type: "commonjs" },
  }).code,
]));
const react = fs.readFileSync(path.join(path.dirname(require.resolve("react/package.json")), "umd/react.development.js"));
const reactDom = fs.readFileSync(path.join(path.dirname(require.resolve("react-dom/package.json")), "umd/react-dom.development.js"));
const defaultImage = fs.readFileSync("public/default-product.png");
function fixture() {
  const scenario = new URLSearchParams(location.search).get("scenario");
  const calls = [];
  const pause = (ms) => new Promise((done) => setTimeout(done, ms));
  const api = async (endpoint, payload) => {
    calls.push({ endpoint, payload });
    const response = await fetch("/api/" + endpoint, { method: "POST", body: JSON.stringify(payload) });
    return response.json();
  };
  const customer = { id: 1, access_token: "fixture" };
  const state = { user: { user: customer }, buyNow: { orderData: {} } };
  const theme = { breakpoints: { up: () => "(min-width: 900px)", down: () => "(max-width: 899px)" }, palette: { primary: { main: "#bba400" } } };
  const themeConfig = { colors: { primary: { main: "#bba400" }, text: {}, background: {}, border: "#bbb" } };
  const hidden = () => null;
  const mui = Object.fromEntries(["Box", "Breadcrumbs", "Button", "CardMedia", "Chip", "Container", "Grid", "IconButton", "Modal", "Stack", "Typography"].map((name) => [
    name, ({ children, component, onClick, onError, onMouseMove, onMouseEnter, onMouseLeave, alt, src, image, to, width, height, ref: unused, ...props }) => {
      if (name === "Modal") return null;
      const tag = typeof component === "string" ? component : name === "Button" || name === "IconButton" ? "button" : "div";
      return React.createElement(tag, { onClick, onError, onMouseMove, onMouseEnter, onMouseLeave, alt, src: src || image, role: props.role }, children);
    },
  ]));
  mui.Box = React.forwardRef(({ children, component, onClick, onError, onMouseMove, onMouseEnter, onMouseLeave, alt, src }, ref) =>
    React.createElement(component || "div", { ref, onClick, onError, onMouseMove, onMouseEnter, onMouseLeave, alt, src }, children));
  mui.useMediaQuery = (query) => matchMedia(query).matches;
  mui.useTheme = () => theme;
  const service = {
    getProduct: async (params) => {
      const result = await api("product", { ...params, scenario });
      await pause(300);
      return result;
    },
    getReviews: (params) => api("reviews", params),
    getProductsList: (params) => api("recommendations", params),
  };
  const mocks = {
    react: React,
    "@mui/material": mui,
    "@mui/material/styles": mui,
    "lucide-react": { ChevronDown: hidden, ChevronUp: hidden, Heart: hidden, PlayCircle: hidden, CalendarClock: hidden, MapPin: hidden, Truck: hidden },
    "@mui/icons-material": { Add: hidden, Close: hidden, Remove: hidden, Star: hidden, StarBorder: hidden },
    "react-redux": { useSelector: (select) => select(state), useDispatch: () => () => {} },
    "@/lib/router": { useNavigate: () => () => {}, useLocation: () => ({ pathname: "/products/fixture/42" }), useParams: () => ({ productId: "42" }), Link: ({ children }) => React.createElement("a", null, children) },
    "prop-types": new Proxy({}, { get: () => Object.assign(() => null, { isRequired: () => null }) }),
    "themeHooks": { useThemeConfig: () => ({ themeConfig }) },
    "shopUtils": { useCurrentShopThemeId: () => 2, useCurrentShopSlug: () => "fixture", useCurrentVendorId: () => 7 },
    "useShopCurrency": () => (price) => String(price),
    "ProductShopCard": { ProductShopCard: hidden },
    "ProductDetailContext": { ProductDetailProvider: ({ children }) => children },
    "ProductContainer.type": { ProductContainerTemplateProps: {} },
    "ViewProduct.type": { ViewProductTemplateProps: {} },
    "ProductsService": service,
    "CategoryService": { getCategories: (params) => api("categories", params) },
    "PageService": { getPageContent: (params) => api("page", params) },
    "buyNowSlice": { setOrderData: (order) => order },
    "CartProvider": { useCart: () => ({}) },
    "store": { getState: () => state },
    "typographySettings": { buildTypographySxFromSettings: () => ({}) },
    "constants": { SELLER_CARD: [] },
    "LoadingSpinner": () => React.createElement("div", { id: "loading" }),
  };
  const cache = {};
  function load(key) {
    if (Object.prototype.hasOwnProperty.call(cache, key)) return cache[key];
    const module = { exports: {} };
    new Function("module", "exports", "require", "React", "process", compiled[key])(
      module, module.exports, (id) => {
        const basename = id.replace(/\.(jsx|js)$/, "").split("/").pop();
        if (compiled[basename]) return load(basename);
        if (id.includes("/ProductContainer/index")) return load("ProductContainer");
        return mocks[id] || mocks[basename] || hidden;
      }, React, { env: { NEXT_PUBLIC_BASE_URL: location.origin } },
    );
    cache[key] = module.exports;
    return module.exports;
  }
  const check = (condition, label) => { if (!condition) throw new Error(label); };
  const waitFor = async (predicate) => {
    for (let attempt = 0; attempt < 100; attempt++) {
      const result = predicate();
      if (result) return result;
      await pause(25);
    }
    throw new Error("Timed out waiting for rendered state");
  };
  window.addEventListener("error", (event) => { if (event.error) document.body.dataset.error = event.error.stack; });
  const root = ReactDOM.createRoot(document.getElementById("root"));
  const view = () => React.createElement(React.Suspense, { fallback: null }, React.createElement(load("ViewProduct").default));
  load("installImageFallback").installImageFallback();
  root.render(view());
  (async () => {
    await waitFor(() => calls.some(({ endpoint }) => endpoint === "product"));
    await pause(100);
    check(document.getElementById("loading") && !document.querySelector("img"), "Gallery appeared before product data");
    check(calls.every(({ endpoint }) => endpoint !== "recommendations"), "Recommendations ran before product data");
    const main = await waitFor(() => document.querySelector('img[alt="Fixture Product"]'));
    const expected = scenario === "valid" || scenario === "mobile" ? "/media/cover.png?type=brand" : "/default-product.png";
    await waitFor(() => main.src.endsWith(expected) && main.complete);
    check(main.naturalWidth > 0 || scenario === "fallback-fails", "Main image did not load");
    await waitFor(() => calls.filter(({ endpoint }) => endpoint === "recommendations").length === 2);
    check(calls.filter(({ endpoint }) => endpoint === "recommendations").every(({ payload }) => payload.vendor_id === 11 && payload.category_id === 5 && payload.product_id === "42"), "Recommendation parameters did not use the loaded product");
    if (scenario === "valid") {
      const variant = document.querySelector('img[alt="Product view 2"]');
      variant.parentElement.parentElement.click();
      await waitFor(() => main.src.endsWith("/media/variant.png?type=brand"));
      const base = document.querySelector('img[alt="Product view 1"]');
      base.parentElement.parentElement.click();
      await waitFor(() => main.src.endsWith(expected));
    }
    await pause(350);
    check(calls.filter(({ endpoint }) => endpoint === "product").length === 1, "Repeated product request");
    check(calls.filter(({ endpoint }) => endpoint === "recommendations").length === 2, "Repeated recommendation request");
    document.body.dataset.result = "passed";
  })().catch((error) => { document.body.dataset.error = error.stack; });
}
const counts = new Map();
const product = {
  id: 42, name: "Fixture Product", unit_price: 12, category: { id: 5, name: "Fixture Category" }, shop: { vendor: { id: 11 } },
  current_stock: 10, combination: [{ id: 8, image: "variant.png", variation: "Blue", price: 15, stock: 5 }],
  attributeValue: [{ id: 9, value: "Blue", attribute: { name: "Color" } }], product_type: { name: "Physical" },
};
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  if (url.pathname === "/") {
    res.setHeader("content-type", "text/html");
    res.end('<!doctype html><html><head><script src="/react.js"></script><script src="/dom.js"></script></head><body><div id="root"></div><script src="/run.js"></script></body></html>');
  } else if (url.pathname === "/react.js" || url.pathname === "/dom.js" || url.pathname === "/run.js") {
    res.setHeader("content-type", "application/javascript");
    res.end(url.pathname === "/react.js" ? react : url.pathname === "/dom.js" ? reactDom : "const compiled = " + JSON.stringify(compiled) + ";\n(" + fixture.toString() + ")();");
  } else if (url.pathname.startsWith("/api/")) {
    let body = "";
    for await (const part of req) body += part;
    const payload = JSON.parse(body);
    const thumbnail = payload.scenario === "valid" || payload.scenario === "mobile" ? "cover.png" : payload.scenario === "missing" ? null : "broken.png";
    const result = url.pathname === "/api/product" ? { data: { ...product, thumbnail } } : url.pathname === "/api/page" ? {} : url.pathname === "/api/recommendations" ? { data: { data: [] } } : { data: [] };
    res.setHeader("content-type", "application/json");
    res.end(JSON.stringify(result));
  } else {
    counts.set(url.pathname, 1 + (counts.get(url.pathname) || 0));
    const isImage = url.pathname === "/media/cover.png" || url.pathname === "/media/variant.png" || (url.pathname === "/default-product.png" && !req.headers.referer?.includes("fallback-fails"));
    res.writeHead(isImage ? 200 : 404, { "content-type": isImage ? "image/png" : "text/plain", "cache-control": "no-store" });
    res.end(isImage ? defaultImage : "missing");
  }
});
server.listen(0, "127.0.0.1", async () => {
  try {
    const chrome = "C:/Program Files/Google/Chrome/Application/chrome.exe";
    for (const scenario of ["valid", "mobile", "missing", "broken", "fallback-fails"]) {
      counts.clear();
      const profile = fs.mkdtempSync(path.join(os.tmpdir(), "wholesale-gallery-"));
      const url = "http://127.0.0.1:" + server.address().port + "/?scenario=" + scenario;
      const { stdout } = await promisify(execFile)(chrome, [
        "--headless", "--disable-gpu", "--no-first-run", "--no-default-browser-check", "--disable-background-networking",
        "--user-data-dir=" + profile, "--window-size=" + (scenario === "mobile" ? "500,900" : "1350,900"),
        "--virtual-time-budget=7000", "--dump-dom", url,
      ], { windowsHide: true, timeout: 25000 });
      assert.match(stdout, /data-result="passed"/, scenario + " " + (stdout.match(/data-error="[^"]+/)?.[0] || stdout.slice(0, 650)));
      assert.ok((counts.get("/media/broken.png") || 0) <= 2, "Repeated failed thumbnail network requests");
      assert.ok((counts.get("/default-product.png") || 0) <= 2, "Repeated fallback network requests");
      assert.ok(![...counts.keys()].some((key) => key.includes("object%20Object")), "Invalid object requested as image");
      console.log(scenario + ": passed");
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  } finally {
    server.close();
  }
});
