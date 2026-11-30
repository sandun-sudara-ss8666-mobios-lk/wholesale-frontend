import React, { createContext, useState } from "react";
import calculateDiscount from "./discount";
import calculateTaxAmount from "./taxAmount";

export const QuotationProductContext = createContext();

export const QuotationProductProvider = ({ children }) => {
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [isAllSelected, setIsAllSelected] = useState(true);
  // const [price, setPrice] = useState(0); // Add a new state for price

  const toggleProduct = (vendorGroup, forceSelect = null) => {
    const vendorId = vendorGroup.vendor.id;

    setSelectedProducts((prev) => {
      // Flatten current selection into a map
      const selectedMap = prev.reduce((map, item) => {
        map[item.id] = item;
        return map;
      }, {});

      // Toggle logic for the vendor's items
      const shouldSelect =
        forceSelect !== null
          ? forceSelect
          : !vendorGroup.items.every((item) => selectedMap[item.id]);

      const updatedProducts = vendorGroup.items
        .map((item) => {
          if (shouldSelect) {
            return { ...item, vendor: vendorGroup.vendor };
          }
          return null; // Mark for deselection
        })
        .filter(Boolean);

      // Return the updated selection
      return shouldSelect
        ? [...prev, ...updatedProducts]
        : prev.filter(
            (item) => !vendorGroup.items.some((i) => i.id === item.id)
          );
    });
  };

  const removeProduct = (productId) => {
    setSelectedProducts(
      (prev) => prev.filter((item) => item.id !== productId) // Remove the specific item
    );
  };

  const calculateSummary = () => {
    let subtotal = 0;
    let tax = 0;
    let shippingCost = 0;
    let discount = 0;
    let total = 0;
    selectedProducts.forEach((cartProduct) => {
      const product = cartProduct?.product;
      const basePrice =
        product?.productAttributeCombination &&
        Object.keys(product.productAttributeCombination).length > 0
          ? product.productAttributeCombination.price
          : product?.unit_price;
      // const basePrice =
      //   product?.productAttributeCombination?.price || product?.unit_price || 0;

      const quantity = product?.quantity || 1;

      // Calculate subtotal for this specific product
      const itemSubtotal = basePrice * quantity;
      subtotal += itemSubtotal;

      // Calculate tax using the proper tax calculation function
      const itemTax = calculateTaxAmount(
        itemSubtotal,
        product?.tax_type,
        product?.tax,
        product?.tax_model
      );
      tax += itemTax;

      // Calculate the actual discount amount
      let itemDiscount = 0;
      if (product?.discount_type === "PERCENT") {
        itemDiscount = (itemSubtotal * Number(product?.discount)) / 100;
      } else if (product?.discount_type === "FLAT") {
        itemDiscount = Number(product?.discount) * quantity;
      }
      discount += itemDiscount;

      // Add shipping cost for this specific product
      if (product?.shipping_cost) {
        const productShipping = product?.isMultiplyQty
          ? // ? Number(product.shipping_cost) * quantity
            Number(product?.shipping_cost)
          : Number(product?.shipping_cost);
        shippingCost += productShipping;
      }
    });

    // Calculate final total (subtotal + tax + shippingCost - discount)
    total = subtotal + tax + shippingCost - discount;

    return {
      subtotal,
      tax,
      shippingCost,
      discount,
      total,
    };
  };
  // const updatePrice = (newPrice) => {
  //   setPrice(newPrice);
  // };

  const setNewQuantity = (productId, newQuantity) => {
    console.log("productId", productId);

    setSelectedProducts((prev) =>
      prev.map((cartItem) =>
        cartItem.product.id === productId
          ? {
              ...cartItem,
              quantity: newQuantity, // Update the quantity of the cart product
              product: {
                ...cartItem.product,
                quantity: newQuantity, // Update the quantity inside the product object as well
              },
            }
          : cartItem
      )
    );
  };

  return (
    <QuotationProductContext.Provider
      value={{
        selectedProducts,
        toggleProduct,
        removeProduct,
        calculateSummary,
        setIsAllSelected,
        isAllSelected,
        setNewQuantity,
      }}
    >
      {children}
    </QuotationProductContext.Provider>
  );
};
