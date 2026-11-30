import { Typography } from "@mui/material";
import PropTypes from "prop-types";
import { useShopCurrency } from "../../hooks/useShopCurrency.js";
import { formatPrice } from "../../utils/formatePrice.js";

export default function SourcePrice({ pricing }) {
  const shopCurrency = useShopCurrency();
  if (!pricing || pricing.currency === shopCurrency) return null;
  return (
    <Typography variant="caption" component="div" color="text.secondary">
      Original: {formatPrice(pricing.amount, true, pricing.currency)}
    </Typography>
  );
}
SourcePrice.propTypes = {
  pricing: PropTypes.shape({
    amount: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    currency: PropTypes.string,
  }),
};
