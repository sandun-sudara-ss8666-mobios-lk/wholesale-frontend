import { formatPrice as formatCurrencyPrice } from "./formatePrice.js";

const escapeHtml = (str) => {
  if (str == null) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
};

const formatPaymentMethod = (method) => {
  if (!method) return "Paid";
  const str = String(method).trim();
  const upper = str.toUpperCase();
  if (upper === "CASH" || upper === "COD") return "Cash on Delivery";
  if (upper === "BANK_TRANSFER" || upper === "BANK") return "Bank Transfer";
  if (upper === "CARD" || upper === "CREDIT_CARD") return "Credit / Debit Card";
  return str;
};

/**
 * Normalizes purchased order items from cart or buy-now structures.
 */
export const normalizeOrderItems = ({
  productDetails,
  reduxSelectedItems,
  reduxOrderData,
  orderfulldataR,
  fallbackQuantity = 1,
  fallbackPrice = 0,
}) => {
  const mapItemArray = (arr) => {
    if (!Array.isArray(arr) || arr.length === 0) return null;
    return arr.map((item, idx) => {
      const name =
        item?.product?.name ||
        item?.name ||
        item?.product_name ||
        `Item ${idx + 1}`;
      const variation =
        item?.product?.productAttributeCombination?.variation ||
        item?.productAttributeCombination?.variation ||
        item?.variation ||
        "";
      const quantity = Number(item?.quantity ?? item?.qty ?? 1);
      const unitPrice = Number(
        item?.product?.productAttributeCombination?.price ??
        item?.product?.unit_price ??
        item?.price ??
        item?.unitPrice ??
        0
      );
      return {
        id: item?.id || item?.product_id || idx + 1,
        name,
        variation,
        quantity,
        unitPrice,
        total: quantity * unitPrice,
      };
    });
  };

  // 1. Array from productDetails
  const fromProductDetails = mapItemArray(productDetails);
  if (fromProductDetails) return fromProductDetails;

  // 2. Array from reduxSelectedItems
  const fromSelectedItems = mapItemArray(reduxSelectedItems);
  if (fromSelectedItems) return fromSelectedItems;

  // 3. Array from orderfulldataR?.product
  const fromOrderFullData = mapItemArray(orderfulldataR?.product);
  if (fromOrderFullData) return fromOrderFullData;

  // 4. Single item object (Buy Now)
  const single =
    (!Array.isArray(productDetails) && productDetails) ||
    reduxOrderData ||
    (typeof orderfulldataR?.product === "object" && !Array.isArray(orderfulldataR?.product)
      ? orderfulldataR.product
      : null);

  if (single && (single.name || single.price != null || single.unitPrice != null || single.unit_price != null)) {
    const name = single?.name || single?.product?.name || "Ordered Product";
    const variation =
      single?.variation ||
      single?.product?.productAttributeCombination?.variation ||
      "";
    const quantity = Number(single?.quantity ?? single?.qty ?? fallbackQuantity ?? 1);
    const unitPrice = Number(
      single?.price ??
      single?.unitPrice ??
      single?.unit_price ??
      single?.product?.productAttributeCombination?.price ??
      (quantity > 0 && fallbackPrice ? fallbackPrice / quantity : fallbackPrice) ??
      0
    );
    return [
      {
        id: single?.id || single?.product_id || 1,
        name,
        variation,
        quantity,
        unitPrice,
        total: quantity * unitPrice,
      },
    ];
  }

  // 5. Fallback if quantity and price are provided
  if (fallbackQuantity && fallbackPrice) {
    const qty = Number(fallbackQuantity) || 1;
    const price = Number(fallbackPrice) || 0;
    return [
      {
        id: 1,
        name: "Purchased Items",
        variation: "",
        quantity: qty,
        unitPrice: qty > 0 ? price / qty : price,
        total: price,
      },
    ];
  }

  return [];
};

/**
 * Generates clean, professional, print-optimized HTML for the order receipt.
 */
export const generateReceiptHtml = (data = {}) => {
  const formatPrice = (value) => formatCurrencyPrice(value, true, data.displayCurrency);
  const {
    storeName = "Marketplace Store",
    storeLogo = "",
    storeLogoRadius = "",
    orderNumber = "ORD-000000",
    orderDate = new Date().toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "2-digit",
    }),
    orderTime = new Date().toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    }),
    fulfillmentMethod = "Delivery",
    paymentMethod = "Paid",
    customer = {},
    items = [],
    pricing = {},
  } = data;

  const safeStoreName = escapeHtml(storeName);
  const safeStoreLogo = storeLogo ? escapeHtml(storeLogo) : "";
  const safeStoreLogoRadius = storeLogoRadius ? escapeHtml(storeLogoRadius) : "";
  const safeOrderNumber = escapeHtml(orderNumber);
  const safeOrderDate = escapeHtml(orderDate);
  const safeOrderTime = escapeHtml(orderTime);
  const safeFulfillmentMethod = escapeHtml(fulfillmentMethod);
  const formattedPaymentMethod = escapeHtml(formatPaymentMethod(paymentMethod));

  const safeCustomerName = escapeHtml(customer.name || "Valued Customer");
  const safeCustomerPhone = escapeHtml(customer.phone || "-");
  const safeCustomerEmail = escapeHtml(customer.email || "");
  const safeCustomerAddress = escapeHtml(customer.address || "-");

  const itemsQuantity = pricing.itemsQuantity ?? items.reduce((acc, it) => acc + (it.quantity || 1), 0);
  const itemsPriceFormatted = formatPrice(pricing.itemsPrice ?? 0);
  const taxFormatted = formatPrice(pricing.tax ?? 0);

  const shippingVal = Number(pricing.shippingCost || 0);
  const shippingFormatted =
    safeFulfillmentMethod === "Store Pickup"
      ? "Free (Pickup)"
      : shippingVal === 0
        ? "Free"
        : formatPrice(shippingVal);

  const discountVal = Number(pricing.discount || 0);
  const discountFormatted = formatPrice(discountVal);
  const totalFormatted = formatPrice(pricing.orderTotal ?? 0);

  const itemRowsHtml =
    items.length > 0
      ? items
        .map((item, index) => {
          const itemNumber = index + 1;
          const itemName = escapeHtml(item.name || `Item ${itemNumber}`);
          const itemVariation = item.variation
            ? `<div class="item-variant">${escapeHtml(item.variation)}</div>`
            : "";
          const itemQty = Number(item.quantity || 1);
          const itemUnitPrice = formatPrice(item.unitPrice || 0);
          const itemLineTotal = formatPrice(
            item.total != null ? item.total : itemQty * (item.unitPrice || 0)
          );

          return `
              <tr>
                <td class="col-num">${itemNumber}</td>
                <td class="col-desc">
                  <div class="item-name">${itemName}</div>
                  ${itemVariation}
                </td>
                <td class="col-qty">${itemQty}</td>
                <td class="col-price">${itemUnitPrice}</td>
                <td class="col-total">${itemLineTotal}</td>
              </tr>
            `;
        })
        .join("")
      : `
          <tr>
            <td colspan="5" class="empty-items">No individual item details recorded.</td>
          </tr>
        `;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Receipt - Order #${safeOrderNumber}</title>
  <style>
    *, *::before, *::after {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      color: #1e293b;
      background-color: #ffffff;
      line-height: 1.5;
      font-size: 13px;
      padding: 24px;
      -webkit-font-smoothing: antialiased;
    }
    .receipt-container {
      max-width: 720px;
      margin: 0 auto;
      background: #ffffff;
    }
    /* Header */
    .receipt-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      border-bottom: 2px solid #e2e8f0;
      padding-bottom: 18px;
      margin-bottom: 20px;
    }
    .brand-section {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .brand-logo {
      max-height: 44px;
      max-width: 140px;
      object-fit: contain;
    }
    .brand-title {
      font-size: 22px;
      font-weight: 800;
      color: #0f172a;
      letter-spacing: -0.02em;
      margin-bottom: 3px;
    }
    .brand-sub {
      font-size: 12px;
      color: #64748b;
    }
    .receipt-badge-container {
      text-align: right;
    }
    .receipt-badge {
      display: inline-block;
      background: #10b981;
      color: #ffffff;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      padding: 4px 10px;
      border-radius: 4px;
      margin-bottom: 6px;
    }
    .receipt-doc-title {
      font-size: 16px;
      font-weight: 700;
      color: #0f172a;
    }

    /* Meta Details 2-Column */
    .meta-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      padding: 16px 20px;
      margin-bottom: 24px;
    }
    .meta-block h4 {
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: #64748b;
      margin-bottom: 8px;
      border-bottom: 1px solid #e2e8f0;
      padding-bottom: 4px;
    }
    .meta-row {
      display: flex;
      justify-content: space-between;
      margin-bottom: 4px;
      font-size: 12.5px;
    }
    .meta-label {
      color: #64748b;
      font-weight: 500;
      flex-shrink: 0;
      margin-right: 8px;
    }
    .meta-val {
      color: #0f172a;
      font-weight: 600;
      text-align: right;
      word-break: break-word;
    }

    /* Items Table */
    .table-container {
      margin-bottom: 24px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      text-align: left;
    }
    thead th {
      background: #f1f5f9;
      color: #475569;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      padding: 10px 12px;
      border-top: 1px solid #e2e8f0;
      border-bottom: 1px solid #e2e8f0;
    }
    tbody td {
      padding: 12px;
      border-bottom: 1px solid #f1f5f9;
      vertical-align: middle;
      font-size: 12.5px;
    }
    .col-num {
      width: 32px;
      text-align: center;
      color: #94a3b8;
    }
    .col-desc {
      width: 50%;
    }
    .item-name {
      font-weight: 600;
      color: #0f172a;
    }
    .item-variant {
      font-size: 11.5px;
      color: #64748b;
      margin-top: 2px;
    }
    .col-qty {
      width: 10%;
      text-align: center;
      font-weight: 600;
    }
    .col-price {
      width: 18%;
      text-align: right;
      color: #475569;
    }
    .col-total {
      width: 18%;
      text-align: right;
      font-weight: 700;
      color: #0f172a;
    }
    .empty-items {
      text-align: center;
      color: #94a3b8;
      padding: 24px !important;
      font-style: italic;
    }

    /* Summary Section */
    .summary-wrapper {
      display: flex;
      justify-content: flex-end;
      margin-bottom: 28px;
    }
    .summary-card {
      width: 320px;
    }
    .summary-row {
      display: flex;
      justify-content: space-between;
      margin-bottom: 6px;
      font-size: 13px;
    }
    .summary-row.discount {
      color: #16a34a;
      font-weight: 600;
    }
    .summary-total {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 10px;
      padding: 10px 14px;
      background: #f8fafc;
      border: 1.5px solid #cbd5e1;
      border-radius: 6px;
      font-size: 15px;
      font-weight: 800;
      color: #0f172a;
    }

    /* Footer */
    .receipt-footer {
      border-top: 1px dashed #cbd5e1;
      padding-top: 16px;
      text-align: center;
      font-size: 11.5px;
      color: #64748b;
    }
    .receipt-footer p {
      margin-bottom: 3px;
    }
    .receipt-footer .thank-you {
      font-size: 13px;
      font-weight: 700;
      color: #0f172a;
      margin-bottom: 6px;
    }

    /* Print Specific Styles */
    @media print {
      body {
        padding: 0;
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }
      .receipt-container {
        max-width: 100%;
      }
      @page {
        margin: 12mm 15mm;
        size: auto;
      }
    }
  </style>
</head>
<body>
  <div class="receipt-container">
    <!-- Header -->
    <header class="receipt-header">
      <div class="brand-section">
        ${safeStoreLogo ? `<img src="${safeStoreLogo}" alt="${safeStoreName}" class="brand-logo"${safeStoreLogoRadius ? ` style="border-radius: ${safeStoreLogoRadius};"` : ""} onerror="this.style.display='none'" />` : ""}
        <div>
          <div class="brand-title">${safeStoreName}</div>
          <div class="brand-sub">Official Customer Purchase Receipt</div>
        </div>
      </div>
      <div class="receipt-badge-container">
        <span class="receipt-badge">PAID &amp; CONFIRMED</span>
        <div class="receipt-doc-title">Receipt #${safeOrderNumber}</div>
      </div>
    </header>

    <!-- Metadata Section -->
    <section class="meta-grid">
      <!-- Customer / Fulfillment -->
      <div class="meta-block">
        <h4>${safeFulfillmentMethod === "Store Pickup" ? "Pickup Information" : "Customer &amp; Shipping"}</h4>
        <div class="meta-row">
          <span class="meta-label">Customer:</span>
          <span class="meta-val">${safeCustomerName}</span>
        </div>
        <div class="meta-row">
          <span class="meta-label">Phone:</span>
          <span class="meta-val">${safeCustomerPhone}</span>
        </div>
        ${safeCustomerEmail ? `
        <div class="meta-row">
          <span class="meta-label">Email:</span>
          <span class="meta-val">${safeCustomerEmail}</span>
        </div>` : ""}
        <div class="meta-row">
          <span class="meta-label">${safeFulfillmentMethod === "Store Pickup" ? "Pickup Type:" : "Address:"}</span>
          <span class="meta-val">${safeFulfillmentMethod === "Store Pickup" ? "In-Store Counter Collection" : safeCustomerAddress}</span>
        </div>
      </div>

      <!-- Order Details -->
      <div class="meta-block">
        <h4>Order Summary</h4>
        <div class="meta-row">
          <span class="meta-label">Order Number:</span>
          <span class="meta-val">${safeOrderNumber}</span>
        </div>
        <div class="meta-row">
          <span class="meta-label">Date Placed:</span>
          <span class="meta-val">${safeOrderDate}</span>
        </div>
        <div class="meta-row">
          <span class="meta-label">Time:</span>
          <span class="meta-val">${safeOrderTime}</span>
        </div>
        <div class="meta-row">
          <span class="meta-label">Fulfillment:</span>
          <span class="meta-val">${safeFulfillmentMethod}</span>
        </div>
        <div class="meta-row">
          <span class="meta-label">Payment:</span>
          <span class="meta-val">${formattedPaymentMethod}</span>
        </div>
      </div>
    </section>

    <!-- Table of Purchased Items -->
    <section class="table-container">
      <table>
        <thead>
          <tr>
            <th class="col-num">#</th>
            <th class="col-desc">Item Description</th>
            <th class="col-qty">Qty</th>
            <th class="col-price">Unit Price</th>
            <th class="col-total">Total</th>
          </tr>
        </thead>
        <tbody>
          ${itemRowsHtml}
        </tbody>
      </table>
    </section>

    <!-- Pricing Summary -->
    <section class="summary-wrapper">
      <div class="summary-card">
        <div class="summary-row">
          <span>Subtotal (${itemsQuantity} ${itemsQuantity === 1 ? "item" : "items"}):</span>
          <span>${itemsPriceFormatted}</span>
        </div>
        <div class="summary-row">
          <span>Tax:</span>
          <span>${taxFormatted}</span>
        </div>
        <div class="summary-row">
          <span>Shipping / Delivery:</span>
          <span>${shippingFormatted}</span>
        </div>
        ${discountVal > 0 ? `
        <div class="summary-row discount">
          <span>Total Savings / Discount:</span>
          <span>-${discountFormatted}</span>
        </div>` : ""}
        <div class="summary-total">
          <span>Total Amount Paid:</span>
          <span>${totalFormatted}</span>
        </div>
      </div>
    </section>

    <!-- Footer -->
    <footer class="receipt-footer">
      <p class="thank-you">Thank you for your order!</p>
      <p>This is a computer-generated proof of purchase. No signature is required.</p>
      <p>For inquiries or support regarding this order, please contact customer support with your Order Number (#${safeOrderNumber}).</p>
    </footer>
  </div>
</body>
</html>`;
};

/**
 * Triggers the browser native print / save as PDF dialog with an isolated receipt layout.
 */
export const printReceipt = (data = {}) => {
  if (typeof window === "undefined") return;

  try {
    // Remove any leftover print iframes
    const existingIframe = document.getElementById("print-receipt-iframe");
    if (existingIframe && existingIframe.parentNode) {
      existingIframe.parentNode.removeChild(existingIframe);
    }

    const html = generateReceiptHtml(data);

    // Create an invisible iframe using opacity: 0 and fixed coordinates to ensure print() executes reliably
    const iframe = document.createElement("iframe");
    iframe.setAttribute(
      "style",
      "position:fixed;right:0;bottom:0;width:0;height:0;border:0;opacity:0;pointer-events:none;"
    );
    iframe.setAttribute("id", "print-receipt-iframe");
    document.body.appendChild(iframe);

    const frameDoc = iframe.contentWindow || iframe.contentDocument;
    const doc = frameDoc.document || frameDoc;

    doc.open();
    doc.write(html);
    doc.close();

    const doPrint = () => {
      try {
        iframe.contentWindow.focus();
        iframe.contentWindow.print();
      } catch (err) {
        console.error("[printReceipt] Failed to trigger print window:", err);
      } finally {
        setTimeout(() => {
          if (iframe.parentNode) {
            iframe.parentNode.removeChild(iframe);
          }
        }, 2000);
      }
    };

    if (iframe.contentWindow.document.readyState === "complete") {
      setTimeout(doPrint, 250);
    } else {
      iframe.onload = () => setTimeout(doPrint, 250);
    }
  } catch (error) {
    console.error("[printReceipt] Error initializing receipt print:", error);
  }
};

export default printReceipt;
