import { Box, Divider, Typography } from "@mui/material";
import PropTypes from "prop-types";
import { formatPrice } from "../../utils/formatePrice.js";

export default function CurrencyBreakdown({ quote }) {
  if (!quote?.groups?.length || !quote.currency) return null;
  return (
    <Box
      component="section"
      aria-label="Currency totals"
      sx={{ mb: 2, p: 2, border: 1, borderColor: "divider", borderRadius: 1 }}
    >
      <Typography component="h2" variant="subtitle2" sx={{ mb: 1 }}>
        Item subtotals by currency
      </Typography>
      {quote.groups.map((group) => (
        <Box
          key={group.currency}
          sx={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            gap: 1,
            mb: 1,
          }}
        >
          <Typography variant="body2">
            {formatPrice(group.amount, true, group.currency)}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {formatPrice(group.converted, true, quote.currency)}
          </Typography>
        </Box>
      ))}
      <Typography variant="caption" color="text.secondary">
        Item subtotals before discounts, tax and fees. Conversion uses the saved
        admin rates.
      </Typography>
      <Divider sx={{ my: 1 }} />
      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          gap: 1,
        }}
      >
        <Typography variant="subtitle2">
          Payable total ({quote.currency})
        </Typography>
        <Typography variant="subtitle2">
          {formatPrice(quote.total, true, quote.currency)}
        </Typography>
      </Box>
    </Box>
  );
}
CurrencyBreakdown.propTypes = { quote: PropTypes.object };
