// import {Avatar, AvatarGroup, Box, Button, Card, Grid, Typography} from '@mui/material';
// import {useTheme} from '@emotion/react';
// import {useThemeConfig} from "../../context/themeHooks.js";
// import DeleteIcon from "../../assets/icons/Primary.png"
// import {Link} from "@/lib/router";
// // eslint-disable-next-line react/prop-types
// const QuotationCard = ({itemImage, item, description1, description2, sellerName, sellerProfilePic}) => {
//     const theme = useTheme()
//     const {themeConfig} = useThemeConfig()
//     return (
//         <Card sx={{ border: `1px solid ${themeConfig.colors.border}`, width:{ xs: "100%", lg: "100%" } ,marginY:2, borderRadius: "1rem"}}>

//             <Grid container spacing={2} sx={{padding:"0rem",height: 'auto'}}>
//                 {/* Product Image */}
//                 <Grid item xs={2}>
//                     <img
//                         //variant="square"
//                         src= {itemImage}
//                         alt="Product"
//                         width={"100%"}
//                         height={"120px"}
//                     />
//                 </Grid>

//                 {/* Product Details */}
//                 <Grid item xs={8} sx={{ display: "flex", flexDirection: "column" ,justifyContent:'start',alignItems:'flex-start'}} >
//                     <Typography variant="h6" fontWeight="bold" mt={1}>
//                         {item}
//                     </Typography>
//                     <Box sx={{display:'flex',gap:1,alignItems:'center'}}>
//                     <AvatarGroup max={4}>
//                         <Avatar alt="Remy Sharp" src="/static/images/avatar/1.jpg" />
//                         <Avatar alt="Travis Howard" src="/static/images/avatar/2.jpg" />
//                         <Avatar alt="Cindy Baker" src="/static/images/avatar/3.jpg" />
//                         <Avatar alt="Agnes Walker" src="/static/images/avatar/4.jpg" />
//                         <Avatar alt="Trevor Henderson" src="/static/images/avatar/5.jpg" />
//                     </AvatarGroup>
//                     <Typography variant="subtitle1">Sellers</Typography>


//                     </Box>
//                         <Typography variant="h5" mt={2} color={theme.palette.primary.main}>LKR 40,000</Typography>
//                 </Grid>

//                 {/* Quantity and Delete */}
//                 <Grid
//                     item
//                     xs={2}
//                     sx={{
//                         display: "flex",
//                         flexDirection: "column",
//                         justifyContent: "flex-start",
//                         alignItems: "flex-end"
//                     }}

//                 >
//                     <Box mt={2} px={1} sx={{
//                         display: "flex",
//                         flexDirection: "column",
//                         justifyContent: "flex-start",
//                         alignItems: "flex-end"
//                     }}>
//                         <Button width="30px" height="30px" variant={"outlined"}>
//                             <img src={DeleteIcon} width="20px" height="20px"/>
//                         </Button>                        <Box sx={{
//                             width:'100%',
//                             mt:2,
//                             justifyContent:'center',
//                             display:'flex',
//                             gap:1
//                         }}>
//                         <Link to="/qutation/view-quotation">
//                           <Button variant="contained">View Quotation</Button>
//                     </Link>
//                         </Box>
//                     </Box>
//                 </Grid>
//             </Grid>

//             {/* <Divider sx={{ my: 2, width:'100%' }} /> */}

//             {/* Seller and Share */}

//         </Card>
//     );
// };

// export default QuotationCard;

