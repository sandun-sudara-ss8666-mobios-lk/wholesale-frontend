import React, { useState } from 'react';
import { Box, Grid, TextField, Typography, Select, MenuItem, InputLabel, FormControl } from "@mui/material";
import {useTheme} from "@mui/material/styles";
import {useThemeConfig} from "../../context/themeHooks.js";
import useFormatPrice from "@/hooks/useShopCurrency.js";
import Fab from "@mui/material/Fab";
import {Send, X} from "lucide-react";

function ProductInquireCard({image,itemName,price,orderStatus,quantity,orderID}) {
  const formatPrice = useFormatPrice();
    const {themeConfig} = useThemeConfig();
    const theme =useTheme();
    const [inquiryMessage, setInquiryMessage] = useState('');

    const handleChange = (event) => {
        setInquiryMessage(event.target.value);
    };

    return (
        <Box sx={{ border: `1px solid ${themeConfig.colors.border}`, p: 1, borderRadius: "1rem", zIndex: 1, bgcolor: themeConfig.colors.background.neutral }}>
            <Grid container spacing={1}>
                <Grid item xs={12}><Typography variant="subtitle1" fontWeight={500}>Order Summary</Typography></Grid>
                <Grid item xs={3}>
                    <img
                        src={image}
                        width="80px"
                        height="100px"
                        style={{ objectFit: "cover",borderRadius:'10px' }}
                        alt="Product"
                    />
                </Grid>
                <Grid item xs={9}>
                    <Typography variant="body2" color="textSecondary" display={orderID ? "block" : "none"}>
                        Order Number: <span style={{ fontWeight: 500 }}>{orderID}</span>
                    </Typography>
                    {/*<Typography variant="body2" color="textSecondary">*/}
                    {/*    Product ID: <span style={{ fontWeight: 500 }}>{productID}</span>*/}
                    {/*</Typography>*/}

                    <Typography variant="body2" color="textSecondary" display={orderStatus ? "block" : "none"}>
                        Status: <span style={{ fontWeight: 500 }}>{orderStatus}</span>
                    </Typography>
                    <Typography variant="body2" color="textSecondary">
                        Quantity: <span style={{ fontWeight: 500 }}>{quantity}</span>
                    </Typography>
                    <Typography fontWeight="500" color={theme.palette.primary.main} sx={{ fontSize: "16px",whiteSpace:'nowrap', display:price ? "block" : "none" }}>
                        {formatPrice(price * quantity)}/=
                    </Typography>


                </Grid>
                {/* <Grid item xs={1}>
                    <Box>
                        <X size={20} style={{cursor:"pointer"}} />
                        <Send
                            size={20}
                            style={{marginTop:"2px",cursor:"pointer"}}
                            onClick={() => onSendInquiryMessage({ itemName, price, orderStatus, quantity, orderID })}

                        />

                    </Box>
                </Grid> */}

                </Grid>
        </Box>
    );
}

export default ProductInquireCard;
