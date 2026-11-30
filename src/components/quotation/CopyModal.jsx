// import React, { useState, useEffect } from "react";
// import {
//   Dialog,
//   DialogTitle,
//   DialogContent,
//   DialogActions,
//   Button,
//   Checkbox,
//   Typography,
//   Box,
// } from "@mui/material";

// export default function CopyModal({
//   open,
//   onClose,
//   onCopy,
//   cartProducts,
//   currentProductId,
// }) {
//   const [selectedProductIds, setSelectedProductIds] = useState([]);

//   useEffect(() => {
//     setSelectedProductIds([]);
//   }, [open]);

//   const handleToggle = (id) => {
//     setSelectedProductIds((prev) =>
//       prev.includes(id) ? prev.filter((pid) => pid !== id) : [...prev, id]
//     );
//   };

//   return (
//     <Dialog open={open} onClose={onClose} fullWidth>
//       <DialogTitle>Copy message and files to other products</DialogTitle>
//       <DialogContent>
//         {cartProducts?.map((vendorGroup) =>
//           vendorGroup.items
//             .filter((item) => item.product.id !== currentProductId)
//             .map((item) => (
//               <Box key={item.product.id} display="flex" alignItems="center">
//                 <Checkbox
//                   checked={selectedProductIds.includes(item.product.id)}
//                   onChange={() => handleToggle(item.product.id)}
//                 />
//                 <Typography>
//                   {vendorGroup.vendor.name} - {item.product.product_name}
//                 </Typography>
//               </Box>
//             ))
//         )}
//       </DialogContent>
//       <DialogActions>
//         <Button onClick={onClose}>Cancel</Button>
//         <Button
//           variant="contained"
//           onClick={() => {
//             onCopy(currentProductId, selectedProductIds);
//             onClose();
//           }}
//         >
//           Copy
//         </Button>
//       </DialogActions>
//     </Dialog>
//   );
// }
