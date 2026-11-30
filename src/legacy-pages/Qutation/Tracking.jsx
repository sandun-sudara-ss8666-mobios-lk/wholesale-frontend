import {Box, Typography} from "@mui/material";
import TruckImg from "../../assets/truckImg.png"
import TrackingPath from "../../assets/trackingPath.png"

import { Calendar } from "lucide-react";
import { useLocation } from "@/lib/router";
import {useThemeConfig} from "../../context/themeHooks.js";

function Tracking() {
    const {themeConfig}=useThemeConfig();
    const location = useLocation();
    const {tracking_id, status} = location.state;
    console.log(tracking_id)

    const formatStatus = (status) => {
        return status
            .toLowerCase()
            .split("_")
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
            .join(" ");
    };



    return (
       <>
           <Typography variant="h5">Track my order</Typography>
           <Box sx={{width:"100%",background:themeConfig.colors.background.neutral,p:2,borderRadius:'10px',height:'92%'}}>
               <Box sx={{display:'flex',gap:2,alignItems:'center'}}>
                   <Typography variant="h5">Delivery information</Typography>
                    <img src={TruckImg} style={{width:'40px'}}/>
               </Box>
               <Box sx={{display:'flex',justifyContent:"space-between",alignItems:'center'}} color={themeConfig.colors.text.secondary} mt={2} px={3}>
                   <Typography variant="subtitle2" pr={2}>Delivery Service : Kubiyo</Typography>
                   <Typography variant="subtitle2">Status : {formatStatus(status)}</Typography>
                   <Box sx={{display: 'flex', alignItems:'center'}} >
                      <Calendar /> <Typography variant="subtitle2" sx={{textDecoration:'underline'}} color={theme.palette.primary.main}> Estimated Delivery Date : June 18</Typography>

                   </Box>

               </Box>

               <Box px={10} mt={4}>
                   <img src={TrackingPath} />

               </Box>
               <Box px={10} mt={3} sx={{display:'flex',gap:2,alignItems:'center',justifyContent:'end'}}>
                   <Typography variant="subtitle1" fontWeight={600} sx={{textDecoration:'underline'}} color={theme.palette.primary.main}>Notify me to know tracking update</Typography>

               </Box>

               <Box  mt={2} >
                   <Typography variant="h5" fontWeight={600}  >Tracking details</Typography>
                   <Typography variant="subtitle1"  color={themeConfig.colors.text.secondary} mt={1} >{tracking_id || "Tracking ID not found"}</Typography>

               </Box>

           </Box>
       </>
    )
}

export default Tracking
