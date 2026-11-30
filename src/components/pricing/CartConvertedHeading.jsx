import { useShopCurrency } from '@/hooks/useShopCurrency.js';

export default function CartConvertedHeading() {
  const currency = useShopCurrency();
  return <>Converted subtotal ({currency})</>;
}
