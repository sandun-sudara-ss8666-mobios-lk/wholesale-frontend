"use client";

import { createContext, useContext } from "react";
import PropTypes from "prop-types";

const StorefrontDataContext = createContext({
  templateComponents: null,
  headerProps: null,
  footerProps: null,
  bannerProps: null,
  sectionsProps: null,
  deliveryFeaturesProps: null,
  loading: false,
});

export function StorefrontDataProvider({ value, children }) {
  return (
    <StorefrontDataContext.Provider value={value}>
      {children}
    </StorefrontDataContext.Provider>
  );
}

StorefrontDataProvider.propTypes = {
  value: PropTypes.shape({
    templateComponents: PropTypes.oneOfType([PropTypes.array, PropTypes.object]),
    headerProps: PropTypes.object,
    footerProps: PropTypes.object,
    bannerProps: PropTypes.object,
    sectionsProps: PropTypes.object,
    deliveryFeaturesProps: PropTypes.object,
    loading: PropTypes.bool,
  }).isRequired,
  children: PropTypes.node.isRequired,
};

export function useStorefrontData() {
  return useContext(StorefrontDataContext);
}
