// import React, { useEffect, useState } from 'react';
// import { useParams, Navigate } from '@/lib/router';
// import { CircularProgress, Box, Typography } from '@mui/material';
// import VendorService from '../../service/vendor/VendorService';
// import Landing from './Landing'; // Adjust the import path as needed

// const VendorPreviewLanding = () => {
//     const { vendorPrevId } = useParams();
//     const [isValidToken, setIsValidToken] = useState(null);
//     const [vendorData, setVendorData] = useState(null);
//     const [loading, setLoading] = useState(true);
//     const [error, setError] = useState(null);

//     useEffect(() => {
//         const validateToken = async () => {
//             try {
//                 setLoading(true);
//                 const response = await VendorService.createVendorPreviewToken(vendorId);
                
//                 if (response.status === 200) {
//                     setIsValidToken(true);
//                     setVendorData(response.data);
//                     console.log('vendorToken:', response.data);
//                 } else {
//                     setIsValidToken(false);
//                 }
//             } catch (error) {
//                 console.error('Token validation failed:', error);
//                 setIsValidToken(false);
//                 setError('Invalid or expired preview token');
//             } finally {
//                 setLoading(false);
//             }
//         };

//         if (vendorPrevId) {
//             validateToken();
//         }
//     }, [vendorPrevId]);

//     if (loading) {
//         return (
//             <Box 
//                 display="flex" 
//                 justifyContent="center" 
//                 alignItems="center" 
//                 minHeight="50vh"
//             >
//                 <CircularProgress />
//                 <Typography variant="body1" sx={{ ml: 2 }}>
//                     Validating preview token...
//                 </Typography>
//             </Box>
//         );
//     }

//     if (!isValidToken) {
//         return (
//             <Box 
//                 display="flex" 
//                 flexDirection="column"
//                 justifyContent="center" 
//                 alignItems="center" 
//                 minHeight="50vh"
//             >
//                 <Typography variant="h5" color="error" gutterBottom>
//                     Access Denied
//                 </Typography>
//                 <Typography variant="body1" color="textSecondary">
//                     {error || 'Invalid or expired preview token'}
//                 </Typography>
//             </Box>
//         );
//     }

//     // Pass the vendor data to the Landing component if needed
//     return <Landing vendorData={vendorData} isPreview={true} />;
// };

// export default VendorPreviewLanding;