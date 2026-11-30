import React from "react";
import { Grid } from "@mui/material";
import { useTheme } from "@emotion/react";

const TopBar = ({ height = "40px" }) => {
    const theme = useTheme();
    return(
    
  <Grid
    container
    sx={{
      backgroundColor: theme.palette.primary.darker,
      color: "white",
      alignItems: "center",
      height: height,
    }}
  />
);
}


export default TopBar;
