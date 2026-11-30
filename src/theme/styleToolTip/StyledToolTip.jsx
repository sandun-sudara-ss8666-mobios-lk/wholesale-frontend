// src/components/StyledTooltip.jsx
import React from "react";
import { Tooltip } from "@mui/material";
import { styled } from "@mui/material/styles";

const StyledTooltip = styled(({ className, ...props }) => (
  <Tooltip arrow classes={{ popper: className }} {...props} />
))(({ theme }) => ({
  [`& .MuiTooltip-tooltip`]: {
    backgroundColor: theme.palette.primary.main,
    color: theme.palette.common.white,
    fontSize: "0.6rem",
    fontWeight: 450,
    borderRadius: theme.shape.borderRadius * 2,
    boxShadow: theme.shadows[4],
    padding: theme.spacing(0.5, 1),
    textTransform: "uppercase",
  },
  [`& .MuiTooltip-arrow`]: {
    color: theme.palette.primary.main,
  },
}));

export default StyledTooltip;
