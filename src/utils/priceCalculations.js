// // utils/priceCalculations.js
//
// /**
//  * Calculates the tax amount based on the tax type and model.
//  * @param {number} price - The base price of the product.
//  * @param {number} tax - The tax value.
//  * @param {string} taxType - The type of tax ("PERCENT" or "FLAT").
//  * @param {string} taxModel - The tax model ("INCLUDE" or "EXCLUDE").
//  * @returns {number} - The calculated tax amount.
//  */
// export const calculateTax = (price, tax, taxType, taxModel) => {
//     if (taxModel === "INCLUDE") return 0; // Tax is already included
//
//     if (taxType === "PERCENT") {
//         return price * (tax / 100);
//     } else if (taxType === "FLAT") {
//         return tax;
//     }
//     return 0;
// };
//
// /**
//  * Calculates the discounted price after applying discount and tax (if applicable).
//  * @param {number} price - The base price of the product.
//  * @param {string} discountType - The type of discount ("PERCENT" or "FLAT").
//  * @param {number} discount - The discount value.
//  * @param {number} tax - The tax value.
//  * @param {string} taxType - The type of tax ("PERCENT" or "FLAT").
//  * @param {string} taxModel - The tax model ("INCLUDE" or "EXCLUDE").
//  * @returns {number} - The final discounted price after tax.
//  */
// export const calculateDiscountedPrice = (
//     price,
//     discountType,
//     discount,
//     tax,
//     taxType,
//     taxModel
// ) => {
//     const taxAmount = calculateTax(price, tax, taxType, taxModel);
//     let discountedPrice = price;
//
//     if (discountType === "PERCENT") {
//         discountedPrice -= price * (discount / 100);
//     } else if (discountType === "FLAT") {
//         discountedPrice -= discount;
//     }
//
//     if (taxModel === "EXCLUDE") {
//         discountedPrice += taxAmount; // Add tax if not included in the base price
//     }
//
//     return discountedPrice;
// };
//
// /**
//  * Calculates the strike-through price, including tax if applicable.
//  * @param {number} price - The base price of the product.
//  * @param {number} tax - The tax value.
//  * @param {string} taxType - The type of tax ("PERCENT" or "FLAT").
//  * @param {string} taxModel - The tax model ("INCLUDE" or "EXCLUDE").
//  * @returns {number} - The strike-through price with tax if applicable.
//  */
// export const calculateStrikePrice = (price, tax, taxType, taxModel) => {
//     const taxAmount = calculateTax(price, tax, taxType, taxModel);
//     return taxModel === "INCLUDE" ? price : price + taxAmount; // Include tax only if the model is EXCLUDE
// };


/**
 * Calculates the discounted price after applying discount.
 * @param {number} price - The base price of the product.
 * @param {string} discountType - The type of discount ("PERCENT" or "FLAT").
 * @param {number} discount - The discount value.
 * @returns {number} - The final discounted price.
 */
export const calculateDiscountedPrice = (price, discountType, discount) => {
    let discountedPrice = price;

    if (discountType === "PERCENT") {
        discountedPrice -= price * (discount / 100);
    } else if (discountType === "FLAT") {
        discountedPrice -= discount;
    }

    return discountedPrice;
};

/**
 * Calculates the strike-through price (base price without discount).
 * @param {number} price - The base price of the product.
 * @returns {number} - The strike-through price.
 */
export const calculateStrikePrice = (price) => {
    return price; // Strike-through price is just the base price
};
