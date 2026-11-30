import React from 'react'
import {Box, Rating, Typography} from "@mui/material";
import {useThemeConfig} from "../../context/themeHooks.js";

function ReviewCard({reviewDescription,rating,userName}) {
    const { themeConfig } = useThemeConfig();
    return (
        <Box sx={{display:'flex',flexDirection:'column',p:2,borderRadius:'15px', border: `1px solid ${themeConfig.colors.border}`}}>
           <Box sx={{display:'flex',justifyContent:'space-between'}}>
            <Rating name="half-rating" defaultValue={rating} precision={0.5} sx={{color: themeConfig.colors.text.primary}}/>
            <Typography variant="subtitle1" fontWeight={600}>{userName}</Typography>
        </Box>
            <Typography variant="body2"mt={1} textAlign="justify" color={themeConfig.colors.text.secondary} >{reviewDescription}</Typography>

            {/*<Box sx={{display: 'flex', gap: 2, mt: 1}}>*/}
            {/*    <img src={ProductImg} width="80px" height="80px" style={{borderRadius: '10px'}}/>*/}

            {/*</Box>*/}

        </Box>
    )
}

export default ReviewCard
