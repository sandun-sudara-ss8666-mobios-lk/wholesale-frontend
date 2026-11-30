"use client";

import { useCallback } from 'react';
import { useSelector } from 'react-redux';
import { selectShopCurrency } from '../utils/displayCurrency.js';
import { formatPrice } from '../utils/formatePrice.js';

export const useShopCurrency = () => useSelector(selectShopCurrency);

export default function useFormatPrice(overrideCurrency) {
  const shopCurrency = useShopCurrency();
  const currency = overrideCurrency || shopCurrency;
  return useCallback((value, showCurrency = true) => formatPrice(value, showCurrency, currency), [currency]);
}
