"use client";

import { createContext, useContext } from "react";
import PropTypes from "prop-types";

const ProductDetailContext = createContext(null);

export function ProductDetailProvider({ value, children }) {
  return (
    <ProductDetailContext.Provider value={value}>
      {children}
    </ProductDetailContext.Provider>
  );
}

ProductDetailProvider.propTypes = {
  value: PropTypes.object.isRequired,
  children: PropTypes.node.isRequired,
};

export function useProductDetail() {
  const context = useContext(ProductDetailContext);

  if (!context) {
    throw new Error("useProductDetail must be used inside ProductDetailProvider");
  }

  return context;
}
