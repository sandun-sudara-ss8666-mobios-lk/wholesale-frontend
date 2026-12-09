import { Stack, Typography } from "@mui/material";
import { useLocation } from "@/lib/router";

export default function Tracking() {
  const { state } = useLocation();
  const status = state?.status?.toLowerCase().replaceAll("_", " ");
  return (
    <Stack spacing={2}>
      <Typography variant="h5">Track my order</Typography>
      {status && <Typography>Order status: {status}</Typography>}
      <Typography>{state?.tracking_id ? `Tracking number: ${state.tracking_id}` : "Tracking is available when the order is processed."}</Typography>
    </Stack>
  );
}
