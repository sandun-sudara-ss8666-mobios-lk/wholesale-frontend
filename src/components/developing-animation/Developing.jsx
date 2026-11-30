
import {Box, Typography} from "@mui/material";
import DevelopingIcon from "../../assets/developing.png"
function Developing() {
    return (
<Box sx={{display:'flex',justifyContent:'center',flexDirection:'column'}} >
    <Box sx={{display:'flex',justifyContent:'center',alignItems:'center',flexDirection:'column'}}>
       <img src={DevelopingIcon} width="80px"/>
        <Typography variant="subtitel1">
            Currently Under Developing
        </Typography>
    </Box>

</Box>
)}

export default Developing
