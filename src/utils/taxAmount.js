// {(() => {
//     let taxAmount = 0;
//     if (orderData.tax_type === 'PERCENT') {
//       // Calculate tax as a percentage
//       taxAmount = (orderData.price * orderData.tax) / 100;
//     } else if (orderData.tax_type === 'FLAT') {
//       // Use tax as a flat value
//       taxAmount = Number(orderData.tax);
//     }
//     // If tax_type is 'NONE', taxAmount will remain 0

//     return (
//       <Typography fontWeight="500">
//         {taxAmount > 0 ? `${currency}.${new Intl.NumberFormat("en-US", {
//           style: "decimal",
//           maximumFractionDigits: 2,
//           minimumFractionDigits: 2,
//         }).format(taxAmount)}` : 0}
//       </Typography>
//     );
//   })()}

const calculateTaxAmount = (price, taxType, tax, taxModel) => {
    const parsedPrice = parseFloat(price);
    const parsedTax = parseFloat(tax);

    // Validate price and discount
    if (isNaN(parsedPrice) || parsedPrice <= 0) {
        return ''; // Invalid or zero price
    }
    if (isNaN(parsedTax) || parsedTax <= 0) {
        return 0; // No valid discount
    }

    let taxAmount = 0;

    if (taxModel === "INCLUDE") {
         taxAmount = 0;
    }
    else if (taxModel === "EXCLUDE"){
        if (taxType === "PERCENT") {
            if (parsedTax > 100) {
                return parsedPrice; // Invalid percentage
            }
            taxAmount =  (parsedPrice * parsedTax) / 100;
        } 
        else if (taxType === "FLAT") {
            taxAmount = parsedTax;
        }
    }
    

    // Ensure price doesn't go below 0
    return Math.max(0, taxAmount);
};

export default calculateTaxAmount;
