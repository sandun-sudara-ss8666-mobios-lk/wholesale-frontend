// import { createContext, useContext, useState } from 'react';

// const SubtotalContext = createContext();

// export const useSubtotal = () => {
//     return useContext(SubtotalContext);
// };

// export const SubtotalProvider = ({ children }) => {
//     const [selectedItems, setSelectedItems] = useState({});
//     const [subtotal, setSubtotal] = useState(0);

//     const addItem = (id, price, shippingFee, savings, tax) => {
//         setSelectedItems(prev => ({
//             ...prev,
//             [id]: { price, shippingFee, savings, tax, quantity: 1 }
//         }));
//         updateSubtotal();
//     };

//     const removeItem = (id) => {
//         const updatedItems = { ...selectedItems };
//         delete updatedItems[id];
//         setSelectedItems(updatedItems);
//         updateSubtotal();
//     };

//     const updateSubtotal = () => {
//         let total = 0;
//         for (const key in selectedItems) {
//             if (selectedItems.hasOwnProperty(key)) {
//                 const item = selectedItems[key];
//                 total += (item.price + item.shippingFee - item.savings + item.tax) * item.quantity;
//             }
//         }
//         setSubtotal(total);
//     };

//     return (
//         <SubtotalContext.Provider value={{ selectedItems, addItem, removeItem, subtotal }}>
//             {children}
//         </SubtotalContext.Provider>
//     );
// };
