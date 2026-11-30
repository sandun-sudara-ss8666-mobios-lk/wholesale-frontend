import { extractShopSlugFromSubdomain } from "@/utils/storefrontLocation.js";
import { post } from '@/lib/api/apiManager.js';
import React, { createContext, useState, useEffect } from "react";
import calculateTaxAmount from "./taxAmount";

export const ProductContext = createContext();

export const ProductProvider = ({ children }) => {
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [isAllSelected, setIsAllSelected] = useState(true);
  const [deliveryType, setDeliveryType] = useState(null);
  const [minOrderItems, setMinOrderItems] = useState([]);
  const [summary, setSummary] = useState({
    subtotal: 0,
    tax: 0,
    shippingCost: 0,
    processingFee: 0,
    isProcessingFee: false,
    discount: 0,
    total: 0,
  });

  const toggleProduct = (product, forceSelect = null) => {
    setSelectedProducts((prev) => {
      const existingProduct = prev.find(
        (item) => item.cart_product_id === product.cart_product_id
      );
      const shouldSelect =
        forceSelect !== null ? forceSelect : !existingProduct;

      if (shouldSelect) {
        return existingProduct
          ? [...prev]
          : [...prev, { ...product, quantity: product.quantity || 1 }];
      } else {
        return prev.filter(
          (item) => item.cart_product_id !== product.cart_product_id
        );
      }
    });
  };

  const removeProduct = (cart_product_id) => {
    setSelectedProducts((prev) =>
      prev.filter((item) => item?.cart_product_id !== cart_product_id)
    );
  };

  const calculateSummary = () => {
    let subtotal = 0;
    let tax = 0;
    let shippingCost = 0;
    let processingFee = 0;
    let isProcessingFee = false;
    let discount = 0;
    let total = 0;
    selectedProducts.forEach((cartProduct) => {
      const product = cartProduct?.product;
      const basePrice =
        product?.productAttributeCombination &&
          Object.keys(product.productAttributeCombination).length > 0
          ? product.productAttributeCombination.price
          : product?.unit_price;

      const quantity = cartProduct.quantity || 1; // ✅ Ensure quantity is fetched from cartProduct

      const itemSubtotal = basePrice * quantity;
      subtotal += itemSubtotal;

      const itemTax = calculateTaxAmount(
        itemSubtotal,
        product?.tax_type,
        product?.tax,
        product?.tax_model
      );
      tax += itemTax;

      let itemDiscount = 0;
      if (product?.discount_type === "PERCENT") {
        itemDiscount = (itemSubtotal * Number(product?.discount)) / 100;
      } else if (product?.discount_type === "FLAT") {
        itemDiscount = Number(product?.discount) * quantity;
      }
      discount += itemDiscount;

      if (
        product?.shipping_cost &&
        deliveryType === "delivery" &&
        !product?.free_shipping
      ) {
        shippingCost += product?.is_multiply_qty
          ? Number(product?.shipping_cost) * quantity
          : Number(product?.shipping_cost);
      }

      const hasFee = Boolean(
        product?.is_processing_fee ?? cartProduct?.is_processing_fee
      );
      const feeVal = Number(
        product?.processing_fee ?? cartProduct?.processing_fee ?? 0
      );
      if (hasFee && feeVal > 0) {
        isProcessingFee = true;
        processingFee += feeVal;
      }
    });

    total = subtotal + tax + shippingCost + processingFee - discount;
    return {
      subtotal,
      tax,
      shippingCost,
      processingFee,
      isProcessingFee,
      discount,
      total,
    };
  };

  const quoteKey = JSON.stringify({ shop_slug: extractShopSlugFromSubdomain(),
    product: selectedProducts.map(item => ({ product_id: item.product?.id || item.product_id, qty: Number(item.quantity || 1), variation_id: item.productAttributeCombination?.id || item.product?.productAttributeCombination?.id || 0 })),
    shipping_method: deliveryType === 'delivery' ? 'DELIVERY' : 'PICK_UP',
  });
  useEffect(() => {
    let active = true;
    const requestBody = JSON.parse(quoteKey);
    if (!requestBody.product.length) {
      setSummary({ subtotal: 0, tax: 0, shippingCost: 0, processingFee: 0, isProcessingFee: false, discount: 0, total: 0 });
      return;
    }
    setSummary(current => ({ ...current, loading: true, error: null }));
    post({ path: '/orders/quote', requestBody, auth: false }).then(({ data }) => {
      if (!active) return;
      setSummary({ subtotal: Number(data.subtotal), tax: Number(data.tax), shippingCost: Number(data.shipping), processingFee: Number(data.processing_fee), isProcessingFee: Number(data.processing_fee) > 0, discount: Number(data.discount), total: Number(data.total), groups: data.groups, lines: data.lines || [], currency: data.currency, quote_token: data.quote_token, loading: false, error: null });
    }).catch(error => {
      if (active) setSummary({ subtotal: 0, tax: 0, shippingCost: 0, processingFee: 0, isProcessingFee: false, discount: 0, total: 0, error: error.message || 'Unable to calculate cart prices.', loading: false });
    });
    return () => { active = false; };
  }, [quoteKey]);

  const setNewQuantity = (cart_product_id, newQuantity) => {
    setSelectedProducts((prevProducts) => {
      return prevProducts.map((cartItem) =>
        cartItem.cart_product_id === cart_product_id
          ? {
            ...cartItem,
            quantity: newQuantity,
            product: {
              ...cartItem.product,
              quantity: newQuantity,
            },
          }
          : cartItem
      );
    });
  };

  return (
    <ProductContext.Provider
      value={{
        selectedProducts,
        toggleProduct,
        removeProduct,
        summary, // ✅ Updated summary state
        setIsAllSelected,
        isAllSelected,
        setNewQuantity,
        setSelectedProducts,
        calculateSummary,
        deliveryType,
        setDeliveryType,
        minOrderItems,
        setMinOrderItems,
      }}
    >
      {children}
    </ProductContext.Provider>
  );
};
