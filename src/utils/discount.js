// /**
//  * Calculates the discounted price based on the discount value.
//  *
//  * @param {number|string} price - The original price of the product.
//  * @param {string|number} discount - The discount value, e.g., "500" or "5%".
//  * @returns {number} - The discounted price, ensuring it is not negative.
//  */
// export const calculateDiscountedPrice = (price, discount) => {
//     const parsedPrice = parseFloat(price);
//     if (isNaN(parsedPrice) || parsedPrice <= 0) {
//         return 0; // Invalid or zero price
//     }

//     if (!discount || discount === "0" || discount === 0) {
//         return parsedPrice; // No discount applied
//     }

//     // Check if the discount is a percentage (contains '%')
//     if (typeof discount === "string" && discount.includes('%')) {
//         const parsedDiscount = parseFloat(discount.replace('%', ''));
//         if (isNaN(parsedDiscount) || parsedDiscount <= 0 || parsedDiscount > 100) {
//             return parsedPrice; // Invalid percentage discount
//         }
//         const discountAmount = (parsedPrice * parsedDiscount) / 100;
//         return Math.max(0, parsedPrice - discountAmount); // Ensure price doesn't go below 0
//     }

//     // Treat as a fixed discount
//     const parsedDiscount = parseFloat(discount);
//     if (isNaN(parsedDiscount) || parsedDiscount <= 0) {
//         return parsedPrice; // Invalid fixed discount
//     }

//     return Math.max(0, parsedPrice - parsedDiscount); // Ensure price doesn't go below 0
// };

// const calculateDiscountedPrice = (price, discountType, discount) => {
//     if (!price || !discount || discount <= 0) return price;
    
//     if (discountType === "PERCENT") {
//         return price - ((price * discount) / 100);
//     } else if (discountType === "FLAT") {
//         return price - discount;
//     }
//     return price;
// };

// export default calculateDiscountedPrice;


/**
 * Calculates the discounted price based on the discount type and value.
 *
 * @param {number|string} price - The original price of the product.
 * @param {string} discountType - The type of discount ("PERCENT" or "FLAT").
 * @param {number|string} discount - The discount value.
 * @returns {number} - The discounted price, ensuring it is not negative.
 */
const calculateDiscountedPrice = (price, discountType, discount) => {
    const parsedPrice = parseFloat(price);
    const parsedDiscount = parseFloat(discount);

    // Validate price and discount
    if (isNaN(parsedPrice) || parsedPrice <= 0) {
        return ''; // Invalid or zero price
    }
    if (isNaN(parsedDiscount) || parsedDiscount <= 0) {
        return parsedPrice; // No valid discount
    }

    let discountedPrice = parsedPrice;

    if (discountType === "PERCENT") {
        if (parsedDiscount > 100) {
            return parsedPrice; // Invalid percentage
        }
        discountedPrice = parsedPrice - (parsedPrice * parsedDiscount) / 100;
    } else if (discountType === "FLAT") {
        discountedPrice = parsedPrice - parsedDiscount;
    }

    // Ensure price doesn't go below 0
    return Math.max(0, discountedPrice);
};

export default calculateDiscountedPrice

